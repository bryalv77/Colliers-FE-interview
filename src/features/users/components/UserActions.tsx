import { useState } from 'react'
import { ConfirmDialog } from '../../../shared/ui/ConfirmDialog'
import { Icon } from '../../../shared/ui/Icon'

interface UserActionsProps {
  fullName: string
  email: string
  onEdit: () => void
  onDelete: () => void
}

export function UserActions({ fullName, email, onEdit, onDelete }: UserActionsProps) {
  const [isConfirming, setIsConfirming] = useState(false)
  const mailAddress = encodeURIComponent(email).replace('%40', '@')

  return (
    <div className="user-actions">
      <h3>Actions</h3>
      <div className="user-actions-buttons">
        <a
          className="button button-icon"
          href={`mailto:${mailAddress}`}
          aria-label="Email"
          title="Email"
        >
          <Icon name="mail" size={20} />
        </a>
        <button
          type="button"
          className="button button-icon"
          aria-label="Edit"
          title="Edit"
          onClick={onEdit}
        >
          <Icon name="pencil" size={20} />
        </button>
        <button
          type="button"
          className="button button-icon button-danger"
          aria-label="Delete"
          title="Delete"
          onClick={() => setIsConfirming(true)}
        >
          <Icon name="x" size={20} />
        </button>
      </div>
      {isConfirming && (
        <ConfirmDialog
          title={`Delete ${fullName}?`}
          confirmLabel="Delete"
          onConfirm={onDelete}
          onCancel={() => setIsConfirming(false)}
        />
      )}
    </div>
  )
}
