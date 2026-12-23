import type { ReactNode } from 'react'

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="text-center text-muted py-5 border rounded empty-state">
      <p className="fw-semibold mb-1">{title}</p>
      {children}
    </div>
  )
}
