import type { ReactNode } from 'react'

export const PAGE_SIZES = [10, 20, 50, 100] as const
export const DEFAULT_PAGE_SIZE = 20

export type PageSize = (typeof PAGE_SIZES)[number]

export interface TableView<Key extends string> {
  readonly sort: Key
  readonly dir: 'asc' | 'desc'
  readonly page: number
  readonly size: PageSize
}

export interface Column<Row, Key extends string> {
  readonly key: Key
  readonly header: string
  readonly value: (row: Row) => string | number
  // Must return inline content: the column width is measured from it.
  readonly render?: (row: Row) => ReactNode
}
