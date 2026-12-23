import type { OrderStatus } from '../../types'
import { statusLabel } from '../../utils/format'

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`pill pill-${status.toLowerCase()}`}>{statusLabel(status)}</span>
}

export function ActiveBadge({ active }: { active: boolean }) {
  return <span className={`pill ${active ? 'pill-active' : 'pill-inactive'}`}>{active ? 'Active' : 'Inactive'}</span>
}
