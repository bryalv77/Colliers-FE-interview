import { useMemo, type ReactNode } from 'react'
import { useColumnWidths } from '../hooks/useColumnWidths'
import './DataTable.css'
import { Icon } from './Icon'
import { Pagination } from './Pagination'
import { ResizeHandle } from './ResizeHandle'
import type { Column, TableView } from './tableView'

const SORT_DISPLAY = {
  asc: { aria: 'ascending', icon: 'chevron-up' },
  desc: { aria: 'descending', icon: 'chevron-down' },
} as const

const ROW_HEIGHT_WITH_BORDER = 45
const CONTAINER_BORDERS = 1

interface DataTableProps<Row, Key extends string> {
  label: string
  columns: readonly Column<Row, Key>[]
  rows: readonly Row[]
  unfilteredCount: number
  emptyMessage: ReactNode
  rowKey: (row: Row) => string | number
  view: TableView<Key>
  onViewChange: (view: TableView<Key>) => void
  onRowClick?: (row: Row) => void
}

function compare(a: string | number, b: string | number): number {
  return typeof a === 'number' && typeof b === 'number'
    ? a - b
    : String(a).localeCompare(String(b))
}

export function DataTable<Row, Key extends string>({
  label,
  columns,
  rows,
  unfilteredCount,
  emptyMessage,
  rowKey,
  view,
  onViewChange,
  onRowClick,
}: DataTableProps<Row, Key>) {
  const { sort, dir, size } = view
  const pageCount = Math.max(1, Math.ceil(rows.length / size))
  const page = Math.min(view.page, pageCount)

  const sorted = useMemo(() => {
    const column = columns.find(({ key }) => key === sort)
    if (!column) return rows
    const sign = dir === 'asc' ? 1 : -1
    return rows.toSorted((a, b) => sign * compare(column.value(a), column.value(b)))
  }, [columns, rows, sort, dir])
  const visible = useMemo(
    () => sorted.slice((page - 1) * size, page * size),
    [sorted, page, size],
  )

  const keys = useMemo(() => columns.map(({ key }) => key), [columns])
  const { containerRef, tableRef, widths, resize } = useColumnWidths(keys, visible)
  const tableStyle = widths
    ? { tableLayout: 'fixed' as const, width: widths.reduce((sum, { width }) => sum + width, 0) }
    : undefined

  const reservedRows = Math.min(size, unfilteredCount)
  const minHeight = (reservedRows + 1) * ROW_HEIGHT_WITH_BORDER + CONTAINER_BORDERS

  function toggleSort(key: Key) {
    const nextDir = key === sort && dir === 'asc' ? 'desc' : 'asc'
    onViewChange({ ...view, sort: key, dir: nextDir, page: 1 })
  }

  return (
    <>
      <div
        ref={containerRef}
        className="data-table"
        style={{ minHeight }}
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        <table ref={tableRef} aria-label={label} style={tableStyle}>
          {widths && (
            <colgroup>
              {columns.map(({ key }, index) => (
                <col key={key} style={{ width: widths[index].width }} />
              ))}
            </colgroup>
          )}
          <thead>
            <tr>
              {columns.map(({ key, header }, index) => {
                const sortDisplay = key === sort ? SORT_DISPLAY[dir] : undefined
                const size = widths?.[index]
                return (
                  <th key={key} scope="col" aria-label={header} aria-sort={sortDisplay?.aria}>
                    <button
                      type="button"
                      className="data-table-sort"
                      data-measure
                      onClick={() => toggleSort(key)}
                    >
                      {header}
                      <Icon name={sortDisplay?.icon ?? 'chevrons-up-down'} />
                    </button>
                    <ResizeHandle
                      label={`Resize ${header} column`}
                      min={size?.min ?? 0}
                      max={size?.max ?? 0}
                      width={size?.width ?? 0}
                      onResize={(width) => resize(key, width)}
                    />
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr
                key={rowKey(row)}
                className={onRowClick && 'data-table-clickable'}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map(({ key, value, render }, index) => (
                  <td key={key}>
                    <div
                      className="data-table-cell"
                      title={widths?.[index].isTruncated ? String(value(row)) : undefined}
                    >
                      <span className="data-table-content" data-measure>
                        {render ? render(row) : value(row)}
                      </span>
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="data-table-empty">{emptyMessage}</div>}
      </div>
      <Pagination
        page={page}
        pageCount={pageCount}
        size={size}
        total={rows.length}
        onPageChange={(next) => onViewChange({ ...view, page: next })}
        onSizeChange={(next) => onViewChange({ ...view, size: next, page: 1 })}
      />
    </>
  )
}
