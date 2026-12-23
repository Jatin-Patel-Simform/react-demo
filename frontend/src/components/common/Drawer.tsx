import type { ReactNode } from 'react'

interface DrawerProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}

// A slide-over panel. Props in: open, title, children. Event out: onClose.
// When `open` is false it renders nothing, so each time it opens the form inside starts fresh.
export function Drawer({ open, title, onClose, children }: DrawerProps) {
  if (!open) return null
  return (
    <>
      <div className="drawer-scrim" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title}>
        <header className="drawer-header">
          <h2 className="h5 mb-0">{title}</h2>
          <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
        </header>
        <div className="drawer-body">{children}</div>
      </aside>
    </>
  )
}
