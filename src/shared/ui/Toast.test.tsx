import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ToastProvider } from './Toast'
import { useToast } from './toastContext'

function Example() {
  const showToast = useToast()
  return (
    <>
      <button onClick={() => showToast('Saved.')}>Save</button>
      <button onClick={() => showToast('Could not save.', 'error')}>Fail</button>
    </>
  )
}

describe('Toast', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    render(
      <ToastProvider>
        <Example />
      </ToastProvider>,
    )
  })
  afterEach(() => vi.useRealTimers())

  it('UI-4: announces a result and removes it after 5 seconds', () => {
    fireEvent.click(screen.getByText('Save'))
    expect(within(screen.getByRole('status')).getByText('Saved.')).toBeVisible()
    act(() => vi.advanceTimersByTime(4900))
    expect(screen.getByText('Saved.')).toBeVisible()
    act(() => vi.advanceTimersByTime(200))
    expect(screen.queryByText('Saved.')).not.toBeInTheDocument()
  })

  it('UI-4: keeps a failure until it is dismissed with a text button', () => {
    fireEvent.click(screen.getByText('Fail'))
    act(() => vi.advanceTimersByTime(60_000))
    expect(within(screen.getByRole('alert')).getByText('Could not save.')).toBeVisible()
    fireEvent.click(screen.getByText('Dismiss'))
    expect(screen.queryByText('Could not save.')).not.toBeInTheDocument()
  })

  it('UI-4: shows a repeated message once', () => {
    fireEvent.click(screen.getByText('Save'))
    fireEvent.click(screen.getByText('Save'))
    expect(screen.getAllByText('Saved.')).toHaveLength(1)
  })
})
