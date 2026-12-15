import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import App from './App'
import { server } from './test/server'

function openApp(url = '/') {
  window.history.replaceState(null, '', url)
  render(<App />, { reactStrictMode: true })
}

const findDetail = (name = 'Alice Alvarez') => screen.findByRole('heading', { name })
const button = (name: string) => screen.getByRole('button', { name })

describe('User detail', () => {
  it('AC-5: opens the clicked row', async () => {
    const user = userEvent.setup()
    openApp()
    await user.click(await screen.findByRole('cell', { name: 'Delgado' }))
    expect(await findDetail('Bruno Delgado')).toBeVisible()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('AC-5: opens a user with the keyboard, adding a single history entry', async () => {
    const user = userEvent.setup()
    openApp('/?q=alice+alv')
    const link = await screen.findByRole('link', { name: 'Alice' })
    expect(link).toHaveAttribute('href', '?q=alice+alv&user=1')
    const entries = window.history.length
    link.focus()
    await user.keyboard('{Enter}')
    expect(await findDetail()).toBeVisible()
    expect(window.history.length).toBe(entries + 1)
  })

  it('AC-6: shows an avatar and every field from the backend', async () => {
    openApp('/?user=1')
    await findDetail()
    expect(screen.getByRole('img', { name: 'Avatar of Alice Alvarez' })).toHaveTextContent('AA')
    const terms = screen.getAllByRole('term').map((term) => term.textContent)
    const values = screen.getAllByRole('definition').map((value) => value.textContent)
    expect(terms.map((term, index) => [term, values[index]])).toEqual([
      ['ID', '1'],
      ['Name', 'Alice'],
      ['Surname', 'Alvarez'],
      ['Email', 'alice.alvarez@example.com'],
      ['Birthdate', 'January 1, 1965'],
      ['Role', 'Manager'],
    ])
  })

  it('AC-7, UI-5: has three icon-only actions with an accessible name and a title', async () => {
    openApp('/?user=1')
    await findDetail()
    const actions = [screen.getByRole('link', { name: 'Email' }), button('Edit'), button('Delete')]
    for (const action of actions) {
      expect(action).toHaveTextContent('')
      expect(action).toHaveAttribute('title', action.getAttribute('aria-label'))
      expect(action.querySelector('svg')).toHaveAttribute('width', '20')
    }
  })

  it('AC-8: links Email to the address of the user', async () => {
    openApp('/?user=1')
    await findDetail()
    expect(screen.getByRole('link', { name: 'Email' })).toHaveAttribute(
      'href',
      'mailto:alice.alvarez@example.com',
    )
  })

  it('AC-10, UI-4: deletes after confirming, returns to the list and shows a toast', async () => {
    const user = userEvent.setup()
    openApp('/?size=50&user=1')
    await findDetail()
    await user.click(button('Delete'))
    await user.click(
      within(screen.getByRole('dialog', { name: 'Delete Alice Alvarez?' })).getByRole('button', {
        name: 'Delete',
      }),
    )
    expect(await screen.findByText('1–50 of 99')).toBeVisible()
    expect(screen.queryByRole('cell', { name: '1' })).not.toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '2' })).toBeVisible()
    expect(screen.getByText('Alice Alvarez was deleted.')).toBeVisible()
  })

  it('AC-10, UI-3: starts on Cancel, changes nothing and returns focus to Delete', async () => {
    const user = userEvent.setup()
    openApp('/?user=1')
    await findDetail()
    await user.click(button('Delete'))
    expect(button('Cancel')).toHaveFocus()
    await user.click(button('Cancel'))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(button('Delete')).toHaveFocus()

    await user.click(screen.getByRole('link', { name: 'Back to users' }))
    expect(await screen.findByText('1–20 of 100')).toBeVisible()
  })

  it('UI-3: treats the dialog being closed by the browser (Escape) as Cancel', async () => {
    const user = userEvent.setup()
    openApp('/?user=1')
    await findDetail()
    await user.click(button('Delete'))
    act(() => screen.getByRole<HTMLDialogElement>('dialog').close())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await findDetail()).toBeVisible()
  })

  it('UI-7: restores the same list with Back', async () => {
    const user = userEvent.setup()
    openApp('/?q=a&page=2')
    await user.click((await screen.findAllByRole('cell'))[0])
    await screen.findByRole('img')
    act(() => window.history.back())
    expect(await screen.findByText(/^21–/)).toBeVisible()
    expect(screen.getByRole('searchbox')).toHaveValue('a')
  })

  it('moves focus to the new view', async () => {
    const user = userEvent.setup()
    openApp()
    await user.click(await screen.findByRole('link', { name: 'Bruno' }))
    await waitFor(() => expect(screen.getByRole('main').firstElementChild).toHaveFocus())
  })

  it.each(['999', 'abc', '-1'])('says when user "%s" does not exist', async (id) => {
    const user = userEvent.setup()
    openApp(`/?user=${id}`)
    expect(await screen.findByText('User not found.')).toBeVisible()
    await user.click(screen.getByRole('link', { name: 'Back to users' }))
    expect(await screen.findByRole('table')).toBeVisible()
  })

  it('does not find a deleted user with Back', async () => {
    const user = userEvent.setup()
    openApp('/?user=1')
    await findDetail()
    await user.click(button('Delete'))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }))
    await screen.findByRole('table')
    act(() => window.history.back())
    expect(await screen.findByText('User not found.')).toBeVisible()
  })

  it('shows a loading state, then an error, and loads again on Retry', async () => {
    const user = userEvent.setup()
    server.use(http.get('/users/:id', () => new HttpResponse(null, { status: 500 })))
    openApp('/?user=1')
    expect(screen.getByText('Loading user…')).toBeVisible()
    expect(await screen.findByText('We could not load this user.')).toBeVisible()
    server.resetHandlers()
    await user.click(button('Retry'))
    expect(await findDetail()).toBeVisible()
  })
})
