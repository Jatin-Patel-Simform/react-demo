import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert } from '../../components/common/Alert'
import { LoadingState } from '../../components/common/LoadingState'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useFetch } from '../../hooks/useFetch'
import { serviceOrderService } from '../../services/serviceOrderService'
import type { OrderStatus } from '../../types'
import { getErrorMessage } from '../../utils/errors'
import { formatDateTime, statusLabel } from '../../utils/format'

// Which buttons to show for each status. This only drives the UI; the API enforces the real rules.
const ACTIONS: Record<OrderStatus, { to: OrderStatus; label: string; className: string }[]> = {
  Pending: [{ to: 'InProgress', label: 'Start work', className: 'btn-primary' }],
  InProgress: [
    { to: 'Completed', label: 'Mark completed', className: 'btn-success' },
    { to: 'Pending', label: 'Move back to pending', className: 'btn-outline-secondary' },
  ],
  Completed: [],
}

export function OrderDetailPage() {
  const id = Number(useParams().id)
  const [updating, setUpdating] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const { data: order, loading, error, reload } = useFetch(() => serviceOrderService.get(id), [id])

  async function changeStatus(status: OrderStatus) {
    setUpdating(true)
    setMessage(null)
    setActionError(null)
    try {
      await serviceOrderService.updateStatus(id, status)
      setMessage(`Status changed to ${statusLabel(status)}.`)
      reload()
    } catch (err) {
      setActionError(getErrorMessage(err))
    } finally {
      setUpdating(false)
    }
  }

  if (loading && !order) return <LoadingState />
  if (error || !order) return <Alert variant="danger">{error ?? 'Order not found.'}</Alert>

  return (
    <>
      <nav aria-label="breadcrumb"><Link to="/orders">← Service orders</Link></nav>
      <h1 className="h3 my-3">{order.orderNumber} <StatusBadge status={order.status} /></h1>

      {message && <Alert variant="success" onClose={() => setMessage(null)}>{message}</Alert>}
      {actionError && <Alert variant="danger" onClose={() => setActionError(null)}>{actionError}</Alert>}

      <dl className="row">
        <dt className="col-sm-3">Title</dt><dd className="col-sm-9">{order.title}</dd>
        <dt className="col-sm-3">Description</dt><dd className="col-sm-9">{order.description ?? '—'}</dd>
        <dt className="col-sm-3">Customer</dt>
        <dd className="col-sm-9"><Link to={`/customers/${order.customerId}`}>{order.customerName}</Link> ({order.customerCode})</dd>
        <dt className="col-sm-3">Created</dt><dd className="col-sm-9">{formatDateTime(order.createdAt)}</dd>
        <dt className="col-sm-3">Last updated</dt><dd className="col-sm-9">{formatDateTime(order.updatedAt)}</dd>
      </dl>

      {ACTIONS[order.status].length > 0 ? (
        <div className="d-flex gap-2">
          {ACTIONS[order.status].map((a) => (
            <button key={a.to} className={`btn ${a.className}`} disabled={updating} onClick={() => changeStatus(a.to)}>
              {a.label}
            </button>
          ))}
        </div>
      ) : (
        <p className="text-muted">This order is completed and its status can no longer be changed.</p>
      )}
    </>
  )
}
