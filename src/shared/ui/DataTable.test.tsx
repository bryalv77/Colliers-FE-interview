import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DataTable } from './DataTable'
import type { Column, TableView } from './tableView'

interface City {
  id: number
  name: string
}

const columns: readonly Column<City, 'name'>[] = [
  { key: 'name', header: 'Name', value: (city) => city.name },
]

const oneCity: readonly City[] = [{ id: 1, name: 'Llanfairpwllgwyngyll' }]

function Example({ rows = oneCity }: { rows?: readonly City[] }) {
  const [view, setView] = useState<TableView<'name'>>({
    sort: 'name',
    dir: 'asc',
    page: 1,
    size: 20,
  })
  return (
    <DataTable
      label="Cities"
      columns={columns}
      rows={rows}
      unfilteredCount={100}
      emptyMessage="No cities"
      rowKey={(city) => city.id}
      view={view}
      onViewChange={setView}
    />
  )
}

describe('DataTable columns', () => {
  // jsdom has no layout: pretend headers are 80 px wide and cell contents 200 px.
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      return new DOMRect(0, 0, this.tagName === 'BUTTON' ? 80 : 200, 44)
    })
  })
  afterEach(() => vi.restoreAllMocks())

  const handle = () => screen.getByRole('separator', { name: 'Resize Name column' })
  const width = () => Number(handle().getAttribute('aria-valuenow'))
  const minimum = () => Number(handle().getAttribute('aria-valuemin'))

  it('UI-2: fits the widest value by default, with a minimum measured from the header', () => {
    render(<Example />)
    expect(width()).toBeGreaterThanOrEqual(200)
    expect(minimum()).toBeGreaterThanOrEqual(80)
    expect(minimum()).toBeLessThan(200)
  })

  it('UI-2: resizes with the arrow keys, never below the minimum', async () => {
    const user = userEvent.setup()
    render(<Example />)
    const initial = width()
    handle().focus()
    await user.keyboard('{ArrowRight}')
    expect(width()).toBeGreaterThan(initial)
    await user.keyboard('{ArrowLeft>40/}')
    expect(width()).toBe(minimum())
  })

  it('UI-2: resizes by dragging, never below the minimum, keeping the full text available', () => {
    render(<Example />)
    const initial = width()
    fireEvent.pointerDown(handle(), { clientX: 300, pointerId: 1 })
    fireEvent.pointerMove(handle(), { clientX: 350, pointerId: 1 })
    expect(width()).toBe(initial + 50)
    fireEvent.pointerMove(handle(), { clientX: 0, pointerId: 1 })
    expect(width()).toBe(minimum())
    fireEvent.pointerUp(handle(), { pointerId: 1 })
    fireEvent.pointerMove(handle(), { clientX: 400, pointerId: 1 })
    expect(width()).toBe(minimum())
    expect(screen.getByTitle('Llanfairpwllgwyngyll')).toBeInTheDocument()
  })
})

it('UI-2: keeps its height when a search leaves fewer rows, or none', () => {
  const { rerender } = render(<Example />)
  const height = () => screen.getByRole('region', { name: 'Cities' }).style.minHeight
  expect(height()).toBe('946px')
  rerender(<Example rows={[]} />)
  expect(height()).toBe('946px')
  expect(screen.getByText('No cities')).toBeInTheDocument()
})
