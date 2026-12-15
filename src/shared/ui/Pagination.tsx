import { useId } from 'react'
import { Icon } from './Icon'
import { PAGE_SIZES } from './tableView'
import type { PageSize } from './tableView'

interface PaginationProps {
  page: number
  pageCount: number
  size: PageSize
  total: number
  onPageChange: (page: number) => void
  onSizeChange: (size: PageSize) => void
}

export function Pagination({
  page,
  pageCount,
  size,
  total,
  onPageChange,
  onSizeChange,
}: PaginationProps) {
  const sizeId = useId()
  const first = total === 0 ? 0 : (page - 1) * size + 1
  const last = Math.min(page * size, total)

  function changeSize(value: string) {
    const next = PAGE_SIZES.find((option) => String(option) === value)
    if (next) onSizeChange(next)
  }

  return (
    <div className="pagination">
      <div className="pagination-group">
        <label htmlFor={sizeId}>Rows per page</label>
        <select id={sizeId} value={size} onChange={(event) => changeSize(event.target.value)}>
          {PAGE_SIZES.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
      <div className="pagination-group">
        <span aria-live="polite">{`${first}–${last} of ${total}`}</span>
        <button
          type="button"
          className="button button-icon"
          aria-label="Previous page"
          title="Previous page"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
        >
          <Icon name="chevron-left" size={20} />
        </button>
        <button
          type="button"
          className="button button-icon"
          aria-label="Next page"
          title="Next page"
          disabled={page === pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          <Icon name="chevron-right" size={20} />
        </button>
      </div>
    </div>
  )
}
