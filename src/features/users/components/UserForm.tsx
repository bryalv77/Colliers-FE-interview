import { useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import { flushSync } from 'react-dom'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { useToast } from '../../../shared/ui/toastContext'
import { updateUser } from '../api/usersApi'
import { USER_ROLES } from '../types'
import type { User } from '../types'

const NOT_BLANK = { type: 'text', pattern: '.*\\S.*', title: 'Cannot be blank' } as const

interface UserFormProps {
  user: User
  onSaved: (user: User) => void
  onClose: () => void
}

export function UserForm({ user, onSaved, onClose }: UserFormProps) {
  const [draft, setDraft] = useState(user)
  const [isSaving, setIsSaving] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const saveRef = useRef<HTMLButtonElement>(null)
  const showToast = useToast()

  const fullName = `${user.name} ${user.surname}`
  // Canadian English writes dates as YYYY-MM-DD; toISOString would give the UTC day, not the local one.
  const today = new Date().toLocaleDateString('en-CA')
  const inputs = [
    { key: 'name', label: 'Name', ...NOT_BLANK },
    { key: 'surname', label: 'Surname', ...NOT_BLANK },
    { key: 'email', label: 'Email', type: 'email' },
    { key: 'birthdate', label: 'Birthdate', type: 'date', max: today },
  ] as const
  const isDirty = draft.role !== user.role || inputs.some(({ key }) => draft[key] !== user[key])

  async function save(event: SubmitEvent) {
    event.preventDefault()
    setIsSaving(true)
    try {
      const saved = await updateUser({
        ...draft,
        name: draft.name.trim(),
        surname: draft.surname.trim(),
      })
      showToast(`${saved.name} ${saved.surname} was updated.`)
      onSaved(saved)
      const isStillOpen = saveRef.current !== null
      if (isStillOpen) onClose()
    } catch {
      showToast('We could not save the changes. Try again.', 'error')
      // Disabling the button dropped its focus, and it must be enabled again to take it back.
      flushSync(() => setIsSaving(false))
      saveRef.current?.focus()
    }
  }

  return (
    <form className="user-form" aria-label={`Edit ${fullName}`} autoComplete="off" onSubmit={save}>
      <dl>
        <div>
          <dt>ID</dt>
          <dd>{user.id}</dd>
        </div>
      </dl>
      <fieldset disabled={isSaving}>
        {inputs.map(({ key, label, ...attributes }) => (
          <label key={key}>
            {label}
            <input
              {...attributes}
              required
              value={draft[key]}
              onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
            />
          </label>
        ))}
        <label>
          Role
          <select
            value={draft.role}
            onChange={(event) => {
              const role = USER_ROLES.find((option) => option === event.target.value)
              if (role) setDraft({ ...draft, role })
            }}
          >
            {USER_ROLES.map((role) => (
              <option key={role}>{role}</option>
            ))}
          </select>
        </label>
        <div className="user-form-buttons">
          <button
            type="button"
            className="button"
            onClick={() => (isDirty ? setIsConfirming(true) : onClose())}
          >
            Cancel
          </button>
          <button ref={saveRef} type="submit" className="button">
            {isSaving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </fieldset>
      {isConfirming && (
        <ConfirmDialog
          title={`Discard changes to ${fullName}?`}
          confirmLabel="Discard"
          onConfirm={onClose}
          onCancel={() => setIsConfirming(false)}
        />
      )}
    </form>
  )
}
