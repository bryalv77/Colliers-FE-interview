import { formatBirthdate } from '../lib/formatBirthdate'
import type { User } from '../types'
import { UserActions } from './UserActions'
import { UserForm } from './UserForm'

interface UserCardProps {
  user: User
  isEditing: boolean
  onEdit: () => void
  onSaved: (user: User) => void
  onCloseForm: () => void
  onDelete: (user: User) => void
}

export function UserCard({
  user,
  isEditing,
  onEdit,
  onSaved,
  onCloseForm,
  onDelete,
}: UserCardProps) {
  const fullName = `${user.name} ${user.surname}`
  const fields = [
    ['ID', user.id],
    ['Name', user.name],
    ['Surname', user.surname],
    ['Email', user.email],
    ['Birthdate', formatBirthdate(user.birthdate)],
    ['Role', user.role],
  ] as const

  return (
    <article className="user-card">
      <h2>{fullName}</h2>
      <div className="user-card-info">
        <div className="user-avatar" role="img" aria-label={`Avatar of ${fullName}`}>
          {user.name.charAt(0)}
          {user.surname.charAt(0)}
        </div>
        {isEditing ? (
          <UserForm user={user} onSaved={onSaved} onClose={onCloseForm} />
        ) : (
          <dl>
            {fields.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {!isEditing && (
        <UserActions
          fullName={fullName}
          email={user.email}
          onEdit={onEdit}
          onDelete={() => onDelete(user)}
        />
      )}
    </article>
  )
}
