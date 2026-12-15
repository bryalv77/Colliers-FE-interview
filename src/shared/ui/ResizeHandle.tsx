import { useRef } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

const KEYBOARD_STEP = 16

interface ResizeHandleProps {
  label: string
  min: number
  max: number
  width: number
  onResize: (width: number) => void
}

export function ResizeHandle({ label, min, max, width, onResize }: ResizeHandleProps) {
  const drag = useRef<{ startX: number; startWidth: number } | null>(null)

  const resizeTo = (next: number) => onResize(Math.min(max, Math.max(min, next)))

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { startX: event.clientX, startWidth: width }
  }

  function continueDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current) resizeTo(drag.current.startWidth + event.clientX - drag.current.startX)
  }

  function endDrag() {
    drag.current = null
  }

  function resizeWithArrows(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    resizeTo(width + (event.key === 'ArrowRight' ? KEYBOARD_STEP : -KEYBOARD_STEP))
  }

  return (
    <div
      className="data-table-handle"
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={width}
      tabIndex={0}
      onPointerDown={startDrag}
      onPointerMove={continueDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={resizeWithArrows}
    />
  )
}
