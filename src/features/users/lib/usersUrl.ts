import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from '../../../shared/ui/tableView'
import type { TableView } from '../../../shared/ui/tableView'

const SORT_KEYS = ['id', 'name', 'surname', 'role'] as const

export type UserSortKey = (typeof SORT_KEYS)[number]

export interface UsersUrlState {
  readonly query: string
  readonly table: TableView<UserSortKey>
  readonly userId: number | 'invalid' | null
  readonly isEditing: boolean
}

function parsePositiveInteger(value: string | null): number | null {
  if (value === null || !/^[1-9]\d*$/.test(value)) return null
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) ? parsed : null
}

export function parseUsersUrl(search: string): UsersUrlState {
  const params = new URLSearchParams(search)
  const size = parsePositiveInteger(params.get('size'))
  return {
    query: params.get('q') ?? '',
    table: {
      sort: SORT_KEYS.find((key) => key === params.get('sort')) ?? 'id',
      dir: params.get('dir') === 'desc' ? 'desc' : 'asc',
      page: parsePositiveInteger(params.get('page')) ?? 1,
      size: PAGE_SIZES.find((option) => option === size) ?? DEFAULT_PAGE_SIZE,
    },
    userId: params.has('user') ? (parsePositiveInteger(params.get('user')) ?? 'invalid') : null,
    isEditing: params.has('user') && params.get('edit') === '1',
  }
}

export function toUsersUrl({ query, table, userId, isEditing }: UsersUrlState): string {
  const params = new URLSearchParams()
  if (query !== '') params.set('q', query)
  if (table.sort !== 'id') params.set('sort', table.sort)
  if (table.dir !== 'asc') params.set('dir', table.dir)
  if (table.page !== 1) params.set('page', String(table.page))
  if (table.size !== DEFAULT_PAGE_SIZE) params.set('size', String(table.size))
  if (userId !== null) params.set('user', String(userId))
  if (userId !== null && isEditing) params.set('edit', '1')
  return params.size === 0 ? '/' : `?${params.toString()}`
}
