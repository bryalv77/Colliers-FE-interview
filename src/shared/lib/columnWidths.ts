const MAX_WIDTH = 1200
const CELL_BORDER = 1

export interface Measurement {
  readonly min: readonly number[]
  readonly natural: readonly number[]
  readonly available: number
}

export interface ColumnWidth {
  readonly min: number
  readonly max: number
  readonly width: number
  readonly isTruncated: boolean
}

export function measureColumns(table: HTMLTableElement, container: HTMLElement): Measurement {
  const min: number[] = []
  const natural: number[] = []
  for (const row of table.rows) {
    Array.from(row.cells).forEach((cell, index) => {
      const content = cell.querySelector('[data-measure]')
      const handle = cell.querySelector<HTMLElement>('[role="separator"]')
      const contentWidth = Math.ceil(content?.getBoundingClientRect().width ?? 0)
      const width = contentWidth + (handle?.offsetWidth ?? 0) + CELL_BORDER
      if (row.parentElement === table.tHead) min[index] = width
      natural[index] = Math.max(natural[index] ?? 0, width)
    })
  }
  return { min, natural, available: container.clientWidth }
}

export function resolveColumnWidths(
  { min, natural, available }: Measurement,
  chosen: readonly (number | undefined)[],
): readonly ColumnWidth[] {
  const spare = Math.max(0, available - natural.reduce((sum, width) => sum + width, 0))
  const share = Math.floor(spare / natural.length)

  return natural.map((naturalWidth, index) => {
    const isLast = index === natural.length - 1
    const initial = naturalWidth + (isLast ? spare - share * index : share)
    const max = Math.max(MAX_WIDTH, initial)
    const width = Math.min(max, Math.max(min[index], chosen[index] ?? initial))
    return { min: min[index], max, width, isTruncated: width < naturalWidth }
  })
}
