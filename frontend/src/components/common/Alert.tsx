import type { ReactNode } from 'react'

interface AlertProps {
  variant: 'success' | 'danger' | 'warning'
  children: ReactNode
  onClose?: () => void
}

export function Alert({ variant, children, onClose }: AlertProps) {
  return (
    <div className={`alert alert-${variant} d-flex justify-content-between align-items-start`} role={variant === 'danger' ? 'alert' : 'status'}>
      <div>{children}</div>
      {onClose && <button type="button" className="btn-close" aria-label="Dismiss" onClick={onClose} />}
    </div>
  )
}
