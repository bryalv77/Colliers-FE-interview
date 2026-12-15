import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { server } from './test/server'

const FORM_URL = '/?user=1&edit=1'

function openApp(url: string) {
  window.history.replaceState(null, '', url)
  render(<App />, { reactStrictMode: true })
}

const button = (name: string) => screen.getByRole('button', { name })
const field = (name: string) => screen.getByLabelText(name)
const findForm = () => screen.findByRole('form', { name: 'Edit Alice Alvarez' })
const findDetail = (name = 'Alice Alvarez') => screen.findByRole('img', { name: `Avatar of ${name}` })

async function replaceText(user: ReturnType<typeof userEvent.setup>, name: string, text: string) {
  await user.clear(field(name))
  if (text !== '') await user.type(field(name), text)
}

function countSaves() {
  let count = 0
  server.use(
    http.put('/users/:id', () => {
      count++
      return new HttpResponse(null, { status: 500 })
    }),
  )
  return () => count
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe('Edit user', () => {
  it('AC-1: turns the card into a form with the current values and a fixed ID', async () => {
    const user = userEvent.setup()
    openApp('/?user=1')
    await findDetail()
    await user.click(button('Edit'))
    await findForm()
    expect(field('Name')).toHaveValue('Alice')
    expect(field('Surname')).toHaveValue('Alvarez')
    expect(field('Email')).toHaveValue('alice.alvarez@example.com')
    expect(field('Birthdate')).toHaveValue('1965-01-01')
    expect(field('Role')).toHaveValue('Manager')
    expect(screen.getByRole('definition')).toHaveTextContent('1')
    expect(screen.getByRole('main').firstElementChild).toHaveFocus()
  })

  it('AC-2, AC-3, UI-4: saves trimmed values and shows them in the detail and the list', async () => {
    const user = userEvent.setup()
    openApp('/?q=zoe&user=1&edit=1')
    await findForm()
    await replaceText(user, 'Name', '  Zoe ')
    await replaceText(user, 'Surname', 'Young')
    await replaceText(user, 'Email', 'zoe@example.com')
    await replaceText(user, 'Birthdate', '1990-05-20')
    await user.selectOptions(field('Role'), 'Viewer')
    await user.click(button('Save'))

    expect(await screen.findByText('Zoe Young was updated.')).toBeVisible()
    expect(screen.getAllByRole('definition').map((value) => value.textContent)).toEqual([
      '1',
      'Zoe',
      'Young',
      'zoe@example.com',
      'May 20, 1990',
      'Viewer',
    ])
    expect(window.location.search).toBe('?q=zoe&user=1')

    await user.click(screen.getByRole('link', { name: 'Back to users' }))
    const cells = await screen.findAllByRole('cell')
    expect(cells.map((cell) => cell.textContent)).toEqual(['1', 'Zoe', 'Young', 'Viewer'])
  })

  it.each([
    ['Name', ''],
    ['Name', '   '],
    ['Surname', '   '],
    ['Email', ''],
    ['Email', 'not-an-email'],
    ['Birthdate', ''],
    ['Birthdate', '2999-01-01'],
  ])('AC-4: does not send %s "%s"', async (name, text) => {
    const user = userEvent.setup()
    const saves = countSaves()
    openApp(FORM_URL)
    await findForm()
    await replaceText(user, name, text)
    await user.click(button('Save'))
    expect(field(name)).toBeInvalid()
    expect(button('Save')).toBeEnabled()
    expect(saves()).toBe(0)
  })

  it.each([
    ['America/Mexico_City', '2026-12-16T02:00:00Z', '2026-12-15'],
    ['Asia/Tokyo', '2026-12-15T20:00:00Z', '2026-12-16'],
  ])('AC-4: takes today from the time zone %s', async (timeZone, now, today) => {
    vi.stubEnv('TZ', timeZone)
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(now) })
    openApp(FORM_URL)
    await findForm()
    expect(field('Birthdate')).toHaveAttribute('max', today)
  })

  it('AC-3: sorts the list by the new values', async () => {
    const user = userEvent.setup()
    openApp('/?sort=name&dir=desc&user=1&edit=1')
    await findForm()
    await replaceText(user, 'Name', 'Zoe')
    await user.click(button('Save'))
    await user.click(await screen.findByRole('link', { name: 'Back to users' }))
    expect((await screen.findAllByRole('cell'))[1]).toHaveTextContent('Zoe')
  })

  it('AC-5: cancels without asking when nothing changed', async () => {
    const user = userEvent.setup()
    openApp(FORM_URL)
    await findForm()
    await user.click(button('Cancel'))
    expect(await findDetail()).toBeVisible()
    expect(screen.queryByRole('form')).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('AC-5, UI-3: asks before discarding changes', async () => {
    const user = userEvent.setup()
    openApp(FORM_URL)
    await findForm()
    expect(screen.queryByRole('link', { name: 'Back to users' })).not.toBeInTheDocument()
    await replaceText(user, 'Name', 'Zoe')
    await user.click(button('Cancel'))
    const dialog = () => within(screen.getByRole('dialog', { name: 'Discard changes to Alice Alvarez?' }))
    await user.click(dialog().getByRole('button', { name: 'Cancel' }))
    expect(field('Name')).toHaveValue('Zoe')

    await user.click(button('Cancel'))
    await user.click(dialog().getByRole('button', { name: 'Discard' }))
    expect(screen.queryByRole('form')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Alice Alvarez' })).toBeVisible()
  })

  it('AC-6: cannot be sent twice', async () => {
    const user = userEvent.setup()
    openApp(FORM_URL)
    await findForm()
    await user.click(button('Save'))
    expect(button('Saving…')).toBeDisabled()
    expect(await screen.findByText('Alice Alvarez was updated.')).toBeVisible()
  })

  it.each([
    ['a server error', () => new HttpResponse(null, { status: 500 })],
    ['an unexpected response', () => HttpResponse.json({ ok: true })],
  ])('AC-7, UI-4: keeps the typed values after %s, and can save again', async (_, respond) => {
    const user = userEvent.setup()
    server.use(http.put('/users/:id', respond, { once: true }))
    openApp(FORM_URL)
    await findForm()
    await replaceText(user, 'Name', 'Zoe')
    await user.click(button('Save'))
    expect(
      await within(screen.getByRole('alert')).findByText('We could not save the changes. Try again.'),
    ).toBeVisible()
    expect(field('Name')).toHaveValue('Zoe')
    expect(button('Save')).toHaveFocus()
    await user.click(button('Save'))
    expect(await screen.findByText('Zoe Alvarez was updated.')).toBeVisible()
  })

  it('UI-7: returns to the detail with Back', async () => {
    const user = userEvent.setup()
    openApp('/?user=1')
    await findDetail()
    await user.click(button('Edit'))
    await findForm()
    act(() => window.history.back())
    await waitFor(() => expect(screen.queryByRole('form')).not.toBeInTheDocument())
    expect(await findDetail()).toBeVisible()
  })

  it('does not pull the user back when a save ends after they left', async () => {
    const user = userEvent.setup()
    openApp('/')
    await user.click(await screen.findByRole('link', { name: 'Alice' }))
    await findDetail()
    await user.click(button('Edit'))
    await findForm()
    await user.click(button('Save'))
    act(() => window.history.go(-2))
    expect(await screen.findByText('Alice Alvarez was updated.')).toBeVisible()
    expect(window.location.search).toBe('')
    expect(await screen.findByRole('table')).toBeVisible()
  })

  it('keeps a reopened form when an earlier save ends', async () => {
    const user = userEvent.setup()
    openApp('/?user=1')
    await findDetail()
    await user.click(button('Edit'))
    await findForm()
    await user.click(button('Save'))
    act(() => window.history.back())
    await user.click(await screen.findByRole('button', { name: 'Edit' }))
    await replaceText(user, 'Name', 'Zoe')
    expect(await screen.findByText('Alice Alvarez was updated.')).toBeVisible()
    expect(field('Name')).toHaveValue('Zoe')
  })

  it('says when the user to edit does not exist', async () => {
    openApp('/?user=999&edit=1')
    expect(await screen.findByText('User not found.')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Back to users' })).toBeVisible()
  })
})
