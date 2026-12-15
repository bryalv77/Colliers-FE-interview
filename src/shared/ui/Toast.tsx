import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import './Toast.css'
import { ToastContext } from './toastContext'
import type { ShowToast, ToastKind } from './toastContext'

const VISIBLE_MS = 5000

interface ToastData {
  readonly id: number
  readonly message: string
  readonly kind: ToastKind
}

interface ToastProviderProps {
  children: ReactNode
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<readonly ToastData[]>([])
  const nextId = useRef(0)

  const showToast = useCallback<ShowToast>((message, kind = 'info') => {
    const id = nextId.current++
    setToasts((current) => [
      ...current.filter((toast) => toast.message !== message),
      { id, message, kind },
    ])
  }, [])

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const renderToasts = (kind: ToastKind) =>
    toasts
      .filter((toast) => toast.kind === kind)
      .map((toast) => <Toast key={toast.id} toast={toast} onDismiss={dismiss} />)

  return (
    <ToastContext value={showToast}>
      {children}
      <div className="toasts">
        <div role="alert">{renderToasts('error')}</div>
        <div role="status">{renderToasts('info')}</div>
      </div>
    </ToastContext>
  )
}

interface ToastProps {
  toast: ToastData
  onDismiss: (id: number) => void
}

function Toast({ toast: { id, kind, message }, onDismiss }: ToastProps) {
  useEffect(() => {
    if (kind === 'error') return
    const timer = setTimeout(() => onDismiss(id), VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [id, kind, onDismiss])

  return (
    <div className={`toast toast-${kind}`}>
      <span>{message}</span>
      <button type="button" className="button" onClick={() => onDismiss(id)}>
        Dismiss
      </button>
    </div>
  )
}
