import { useState } from 'react'
import type { ReactNode } from 'react'
import { LoadError } from '../../../shared/ui/LoadError'
import { useUser } from '../hooks/useUser'
import type { User } from '../types'
import { UserCard } from './UserCard'
import { UserNotFound } from './UserNotFound'

interface UserDetailProps {
  id: number
  backLink: ReactNode
  isEditing: boolean
  onEdit: () => void
  onCloseForm: () => void
  onDelete: (user: User) => void
}

export function UserDetail({
  id,
  backLink,
  isEditing,
  onEdit,
  onCloseForm,
  onDelete,
}: UserDetailProps) {
  const [savedUser, setSavedUser] = useState<User | null>(null)
  const { state, retry } = useUser(id)

  const user = savedUser ?? (state.status === 'success' ? state.data : null)

  function renderUser() {
    if (!user) return <UserNotFound />
    return (
      <UserCard
        user={user}
        isEditing={isEditing}
        onEdit={onEdit}
        onSaved={setSavedUser}
        onCloseForm={onCloseForm}
        onDelete={onDelete}
      />
    )
  }

  function renderResult() {
    switch (state.status) {
      case 'loading':
        return <p role="status">Loading user…</p>
      case 'error':
        return <LoadError message="We could not load this user." onRetry={retry} />
      case 'success':
        return renderUser()
      default:
        return state satisfies never
    }
  }

  return (
    <>
      {!(isEditing && user) && backLink}
      {renderResult()}
    </>
  )
}
