import type { MouseEvent, ReactNode } from 'react'

interface AppLinkProps {
  href: string
  onNavigate: (href: string) => void
  children: ReactNode
  className?: string
}

export function AppLink({ href, onNavigate, children, className }: AppLinkProps) {
  function handleClick(event: MouseEvent) {
    event.stopPropagation()
    const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    if (opensElsewhere) return
    event.preventDefault()
    onNavigate(href)
  }

  return (
    <a href={href} className={className} onClick={handleClick}>
      {children}
    </a>
  )
}
