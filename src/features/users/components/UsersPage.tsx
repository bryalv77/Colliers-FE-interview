import { useEffect, useRef, useState } from 'react'
import { AppLink } from '../../../shared/ui/AppLink'
import { Icon } from '../../../shared/ui/Icon'
import { useToast } from '../../../shared/ui/toastContext'
import { useUsersUrlState } from '../hooks/useUsersUrlState'
import type { User } from '../types'
import { UserDetail } from './UserDetail'
import { UserList } from './UserList'
import { UserNotFound } from './UserNotFound'
import './users.css'

export function UsersPage() {
  const { state, listHref, getUserHref, editHref, updateUrl, navigate } = useUsersUrlState()
  const { query, table, userId, isEditing } = state
  const [deletedIds, setDeletedIds] = useState<ReadonlySet<number>>(new Set())
  const showToast = useToast()

  const sectionRef = useRef<HTMLElement>(null)
  const view = `${userId}-${isEditing}`
  const focusedView = useRef(view)
  useEffect(() => {
    if (focusedView.current === view) return
    focusedView.current = view
    sectionRef.current?.focus()
  }, [view])

  function deleteUser({ id, name, surname }: User) {
    setDeletedIds((current) => new Set(current).add(id))
    navigate(listHref)
    showToast(`${name} ${surname} was deleted.`)
  }

  const backLink = (
    <AppLink href={listHref} onNavigate={navigate} className="users-back">
      <Icon name="chevron-left" />
      Back to users
    </AppLink>
  )

  function renderDetail(id: number | 'invalid') {
    if (id === 'invalid' || deletedIds.has(id)) {
      return (
        <>
          {backLink}
          <UserNotFound />
        </>
      )
    }
    return (
      <UserDetail
        key={id}
        id={id}
        backLink={backLink}
        isEditing={isEditing}
        onEdit={() => navigate(editHref)}
        onCloseForm={() => updateUrl({ isEditing: false })}
        onDelete={deleteUser}
      />
    )
  }

  return (
    <section ref={sectionRef} className="users" tabIndex={-1}>
      {userId === null ? (
        <UserList
          query={query}
          table={table}
          deletedIds={deletedIds}
          getUserHref={getUserHref}
          onChange={updateUrl}
          onNavigate={navigate}
        />
      ) : (
        renderDetail(userId)
      )}
    </section>
  )
}
