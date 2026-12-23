import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/common/Alert'
import { EmptyState } from '../../components/common/EmptyState'
import { LoadingState } from '../../components/common/LoadingState'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useFetch } from '../../hooks/useFetch'
import { serviceOrderService } from '../../services/serviceOrderService'
import { ORDER_STATUSES, type OrderStatus } from '../../types'
import { formatDateTime, statusLabel } from '../../utils/format'
import { OrderDrawer } from './OrderDrawer'

export function OrderListPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<OrderStatus | ''>('') // '' = all statuses
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  // Reloads from the API whenever the search text or the status filter changes.
  const { data: orders, loading, error, reload } = useFetch(
    () => serviceOrderService.list({ search, status }),
    [search, status],
  )

  const filtered = search !== '' || status !== ''

  return (
    <>
      <div className="page-header">
        <h1 className="h3">Service orders</h1>
        <button className="btn btn-primary" onClick={() => setDrawerOpen(true)}>+ New order</button>
      </div>

      {message && <Alert variant="success" onClose={() => setMessage(null)}>{message}</Alert>}

      <div className="row g-2 mb-3" style={{ maxWidth: 640 }}>
        <div className="col-sm-8">
          <label htmlFor="order-search" className="visually-hidden">Search orders</label>
          <input id="order-search" type="search" className="form-control" placeholder="Search by order number, title or customer"
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="col-sm-4">
          <label htmlFor="order-status" className="visually-hidden">Filter by status</label>
          <select id="order-status" className="form-select" value={status}
            onChange={(e) => setStatus(e.target.value as OrderStatus | '')}>
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </select>
        </div>
      </div>

      {loading && <LoadingState />}
      {error && <Alert variant="danger">{error}</Alert>}
      {!loading && !error && orders?.length === 0 && (
        <EmptyState title={filtered ? 'No orders match your filters.' : 'No service orders yet.'} />
      )}
      {!loading && !error && orders && orders.length > 0 && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead><tr><th>Order #</th><th>Title</th><th>Customer</th><th>Status</th><th>Created</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link to={`/orders/${o.id}`}>{o.orderNumber}</Link></td>
                  <td>{o.title}</td>
                  <td><Link to={`/customers/${o.customerId}`}>{o.customerName}</Link></td>
                  <td><StatusBadge status={o.status} /></td>
                  <td>{formatDateTime(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <OrderDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)}
        onSaved={(order) => { setMessage(`Order ${order.orderNumber} created.`); setDrawerOpen(false); reload() }} />
    </>
  )
}
