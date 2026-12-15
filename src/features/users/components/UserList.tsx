import { useId, useMemo, useRef } from 'react'
import { AppLink } from '../../../shared/ui/AppLink'
import { DataTable } from '../../../shared/ui/DataTable'
import { LoadError } from '../../../shared/ui/LoadError'
import type { Column, TableView } from '../../../shared/ui/tableView'
import { useUsers } from '../hooks/useUsers'
import { filterUsersByName } from '../lib/filterUsersByName'
import type { UserSortKey, UsersUrlState } from '../lib/usersUrl'
import type { User } from '../types'

interface UserListProps {
  query: string
  table: TableView<UserSortKey>
  deletedIds: ReadonlySet<number>
  getUserHref: (id: number) => string
  onChange: (change: Partial<UsersUrlState>) => void
  onNavigate: (href: string) => void
}

export function UserList({
  query,
  table,
  deletedIds,
  getUserHref,
  onChange,
  onNavigate,
}: UserListProps) {
  const { state, retry } = useUsers()
  const searchId = useId()
  const searchRef = useRef<HTMLInputElement>(null)

  const loaded = state.status === 'success' ? state.data : null
  const users = useMemo(
    () => (loaded ?? []).filter(({ id }) => !deletedIds.has(id)),
    [loaded, deletedIds],
  )
  const matches = useMemo(() => filterUsersByName(users, query), [users, query])

  const columns = useMemo<readonly Column<User, UserSortKey>[]>(
    () => [
      { key: 'id', header: 'ID', value: ({ id }) => id },
      {
        key: 'name',
        header: 'Name',
        value: ({ name }) => name,
        render: ({ id, name }) => (
          <AppLink href={getUserHref(id)} onNavigate={onNavigate}>
            {name}
          </AppLink>
        ),
      },
      { key: 'surname', header: 'Surname', value: ({ surname }) => surname },
      { key: 'role', header: 'Role', value: ({ role }) => role },
    ],
    [getUserHref, onNavigate],
  )

  function changeQuery(next: string) {
    onChange({ query: next, table: { ...table, page: 1 } })
  }

  function clearSearch() {
    changeQuery('')
    searchRef.current?.focus()
  }

  function renderUsers() {
    if (users.length === 0) return <p>No users yet.</p>
    return (
      <DataTable
        label="Users"
        columns={columns}
        rows={matches}
        unfilteredCount={users.length}
        emptyMessage={
          <>
            <p role="status">{`No users match “${query.trim()}”.`}</p>
            <button type="button" className="button" onClick={clearSearch}>
              Clear search
            </button>
          </>
        }
        rowKey={({ id }) => id}
        view={table}
        onViewChange={(next) => onChange({ table: next })}
        onRowClick={({ id }) => onNavigate(getUserHref(id))}
      />
    )
  }

  function renderResult() {
    switch (state.status) {
      case 'loading':
        return <p role="status">Loading users…</p>
      case 'error':
        return <LoadError message="We could not load the users." onRetry={retry} />
      case 'success':
        return renderUsers()
      default:
        return state satisfies never
    }
  }

  return (
    <>
      <h2>Users</h2>
      <div className="users-search">
        <label htmlFor={searchId}>Search by name</label>
        <input
          ref={searchRef}
          id={searchId}
          type="search"
          placeholder="Search…"
          autoComplete="off"
          value={query}
          onChange={(event) => changeQuery(event.target.value)}
        />
      </div>
      {renderResult()}
    </>
  )
}
