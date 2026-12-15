import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import App from './App'
import { server } from './test/server'

const alice = {
  id: 1,
  name: 'Alice',
  surname: 'Alvarez',
  email: 'alice@example.com',
  birthdate: '1965-01-01',
  role: 'Admin',
}

function openApp(url = '/') {
  window.history.replaceState(null, '', url)
  render(<App />)
}

/** The text of each body row, cell by cell. */
async function findRows(): Promise<string[][]> {
  const table = await screen.findByRole('table')
  return within(table)
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell').map((cell) => cell.textContent ?? ''))
}

const search = () => screen.getByRole('searchbox', { name: /search by name/i })
const button = (name: string) => screen.getByRole('button', { name })

describe('User list', () => {
  it('AC-1: shows the users from the backend, all reachable through pages', async () => {
    const user = userEvent.setup()
    openApp()
    const first = await findRows()
    expect(first).toHaveLength(20)
    expect(first[0]).toEqual(['1', 'Alice', 'Alvarez', 'Manager'])

    const ids = first.map((row) => row[0])
    for (let page = 2; page <= 5; page++) {
      await user.click(button('Next page'))
      ids.push(...(await findRows()).map((row) => row[0]))
    }
    expect(ids).toEqual(Array.from({ length: 100 }, (_, index) => String(index + 1)))
  })

  it('AC-2: has exactly the columns ID, Name, Surname and Role', async () => {
    openApp()
    await screen.findByRole('table')
    const headers = screen.getAllByRole('columnheader')
    expect(headers.map((header) => header.textContent)).toEqual(['ID', 'Name', 'Surname', 'Role'])
  })

  it('AC-3: filters by name, surname or both, ignoring case, accents and outer spaces', async () => {
    const user = userEvent.setup()
    openApp()
    await screen.findByRole('table')

    await user.type(search(), '  ÁLICE ')
    const matches = await findRows()
    expect(matches).toHaveLength(5)
    expect(matches.every((row) => row[1] === 'Alice')).toBe(true)

    await user.clear(search())
    await user.type(search(), 'zimmer')
    expect((await findRows()).every((row) => row[2] === 'Zimmerman')).toBe(true)

    await user.clear(search())
    await user.type(search(), 'alice alv')
    expect(await findRows()).toEqual([['1', 'Alice', 'Alvarez', 'Manager']])

    await user.clear(search())
    expect(await findRows()).toHaveLength(20)
    expect(screen.getByText('1–20 of 100')).toBeVisible()
  })

  it('AC-4: sorts by a column ascending, then descending, with ID as a number', async () => {
    const user = userEvent.setup()
    openApp()
    expect((await findRows())[1][0]).toBe('2')

    await user.click(button('ID'))
    expect((await findRows())[0][0]).toBe('100')

    await user.click(button('Name'))
    expect((await findRows())[0][1]).toBe('Alice')
    expect(screen.getByRole('columnheader', { name: /^Name/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    )
    await user.click(button('Name'))
    expect((await findRows())[0][1]).toBe('Tessa')
    expect(screen.getByRole('columnheader', { name: /^Name/ })).toHaveAttribute(
      'aria-sort',
      'descending',
    )
  })

  it('UI-1: pages by 10, 20, 50 or 100 and goes back to page 1 when the list changes', async () => {
    const user = userEvent.setup()
    openApp()
    await screen.findByText('1–20 of 100')
    const size = screen.getByRole('combobox', { name: 'Rows per page' })
    expect(within(size).getAllByRole('option').map((option) => option.textContent)).toEqual([
      '10',
      '20',
      '50',
      '100',
    ])
    expect(button('Previous page')).toBeDisabled()

    await user.click(button('Next page'))
    expect(screen.getByText('21–40 of 100')).toBeVisible()
    await user.click(button('Previous page'))
    expect(screen.getByText('1–20 of 100')).toBeVisible()

    await user.click(button('Next page'))
    await user.selectOptions(size, '50')
    expect(screen.getByText('1–50 of 100')).toBeVisible()

    await user.click(button('Next page'))
    expect(button('Next page')).toBeDisabled()
    await user.click(button('Surname'))
    expect(screen.getByText('1–50 of 100')).toBeVisible()

    await user.click(button('Next page'))
    await user.type(search(), 'a')
    expect(screen.getByText(/^1–50 of /)).toBeVisible()
  })

  it('UI-1: shows the last page when the requested one does not exist', async () => {
    const user = userEvent.setup()
    openApp('/?page=99')
    expect(await screen.findByText('81–100 of 100')).toBeVisible()
    await user.click(button('Previous page'))
    expect(screen.getByText('61–80 of 100')).toBeVisible()
  })

  it('UI-7: restores the list from the URL', async () => {
    openApp('/?q=a&sort=name&dir=desc&page=2&size=50')
    const rows = await findRows()
    expect(search()).toHaveValue('a')
    expect(screen.getByRole('combobox', { name: 'Rows per page' })).toHaveValue('50')
    expect(screen.getByText(/^51–/)).toBeVisible()
    const names = rows.map((row) => row[1])
    expect(names).toEqual([...names].sort().reverse())
  })

  it('UI-7: writes the list state to the URL', async () => {
    const user = userEvent.setup()
    openApp()
    await screen.findByRole('table')
    await user.type(search(), 'a')
    await user.click(button('Name'))
    await user.click(button('Name'))
    await user.selectOptions(screen.getByRole('combobox', { name: 'Rows per page' }), '50')
    await user.click(button('Next page'))
    expect(Object.fromEntries(new URLSearchParams(window.location.search))).toEqual({
      q: 'a',
      sort: 'name',
      dir: 'desc',
      page: '2',
      size: '50',
    })
  })

  it('UI-7: falls back to the defaults for invalid values', async () => {
    openApp('/?sort=password&dir=up&page=-3&size=7')
    expect((await findRows())[0][0]).toBe('1')
    expect(screen.getByText('1–20 of 100')).toBeVisible()
  })

  it('shows a loading state first', async () => {
    openApp()
    expect(screen.getByText('Loading users…')).toBeVisible()
    await screen.findByRole('table')
    expect(screen.queryByText('Loading users…')).not.toBeInTheDocument()
  })

  it('says when nobody matches, and clears the search', async () => {
    const user = userEvent.setup()
    openApp('/?q=zzz')
    expect(await screen.findByText('No users match “zzz”.')).toBeVisible()
    await user.click(button('Clear search'))
    expect(await findRows()).toHaveLength(20)
    expect(search()).toHaveFocus()
  })

  it('says when there are no users at all', async () => {
    server.use(http.get('/users', () => HttpResponse.json([])))
    openApp()
    expect(await screen.findByText('No users yet.')).toBeVisible()
  })

  it('shows an error and loads again on Retry', async () => {
    const user = userEvent.setup()
    server.use(
      http.get('/users', () => new HttpResponse(null, { status: 500 }), { once: true }),
    )
    openApp()
    expect(await screen.findByText('We could not load the users.')).toBeVisible()
    await user.click(button('Retry'))
    expect(await findRows()).toHaveLength(20)
  })

  it('treats a response with the wrong shape as an error', async () => {
    server.use(http.get('/users', () => HttpResponse.json([{ ...alice, id: 'one' }])))
    openApp()
    expect(await screen.findByText('We could not load the users.')).toBeVisible()
  })
})
