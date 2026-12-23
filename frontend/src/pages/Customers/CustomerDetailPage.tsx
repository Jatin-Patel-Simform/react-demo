import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert } from '../../components/common/Alert'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { LoadingState } from '../../components/common/LoadingState'
import { ActiveBadge, StatusBadge } from '../../components/common/StatusBadge'
import { useFetch } from '../../hooks/useFetch'
import { customerService } from '../../services/customerService'
import { serviceOrderService } from '../../services/serviceOrderService'
import { getErrorMessage } from '../../utils/errors'
import { formatDate, formatDateTime } from '../../utils/format'
import { OrderDrawer } from '../ServiceOrders/OrderDrawer'
import { CustomerDrawer } from './CustomerDrawer'

export function CustomerDetailPage() {
  const id = Number(useParams().id) // the :id from the URL /customers/:id
  const navigate = useNavigate()
  const [editOpen, setEditOpen] = useState(false)
  const [orderOpen, setOrderOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const { data: customer, loading, error, reload } = useFetch(() => customerService.get(id), [id])
  const { data: orders, reload: reloadOrders } = useFetch(() => serviceOrderService.list({ customerId: id }), [id])

  async function handleDelete() {
    setDeleting(true)
    try {
      await customerService.remove(id)
      navigate('/customers')
    } catch (err) {
      setActionError(getErrorMessage(err))
      setDeleting(false)
      setConfirming(false)
    }
  }

  if (loading && !customer) return <LoadingState />
  if (error || !customer) return <Alert variant="danger">{error ?? 'Customer not found.'}</Alert>

  return (
    <>
      <nav aria-label="breadcrumb"><Link to="/customers">← Customers</Link></nav>
      <div className="d-flex justify-content-between align-items-center my-3">
        <h1 className="h3 mb-0">{customer.name} <small className="text-muted">{customer.customerCode}</small></h1>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary" onClick={() => setEditOpen(true)}>Edit</button>
          <button className="btn btn-outline-danger" onClick={() => setConfirming(true)}>Delete</button>
        </div>
      </div>

      {message && <Alert variant="success" onClose={() => setMessage(null)}>{message}</Alert>}
      {actionError && <Alert variant="danger" onClose={() => setActionError(null)}>{actionError}</Alert>}

      <dl className="row">
        <dt className="col-sm-3">Email</dt><dd className="col-sm-9">{customer.email}</dd>
        <dt className="col-sm-3">Phone</dt><dd className="col-sm-9">{customer.phone ?? '—'}</dd>
        <dt className="col-sm-3">Address</dt><dd className="col-sm-9">{customer.address ?? '—'}</dd>
        <dt className="col-sm-3">Status</dt>
        <dd className="col-sm-9"><ActiveBadge active={customer.isActive} /></dd>
        <dt className="col-sm-3">Created</dt><dd className="col-sm-9">{formatDate(customer.createdAt)}</dd>
      </dl>

      <div className="d-flex justify-content-between align-items-center mt-4 mb-2">
        <h2 className="h5 mb-0">Service orders</h2>
        {customer.isActive && <button className="btn btn-sm btn-primary" onClick={() => setOrderOpen(true)}>+ New order</button>}
      </div>
      {orders && orders.length === 0 && <p className="text-muted">No service orders for this customer.</p>}
      {orders && orders.length > 0 && (
        <ul className="list-group">
          {orders.map((o) => (
            <li key={o.id} className="list-group-item d-flex justify-content-between align-items-center">
              <span><Link to={`/orders/${o.id}`}>{o.orderNumber}</Link> — {o.title}
                <small className="text-muted ms-2">{formatDateTime(o.createdAt)}</small></span>
              <StatusBadge status={o.status} />
            </li>
          ))}
        </ul>
      )}

      <CustomerDrawer open={editOpen} customer={customer} onClose={() => setEditOpen(false)}
        onSaved={() => { setMessage('Customer updated.'); setEditOpen(false); reload() }} />
      <OrderDrawer open={orderOpen} customerId={customer.id} onClose={() => setOrderOpen(false)}
        onSaved={(order) => { setMessage(`Order ${order.orderNumber} created.`); setOrderOpen(false); reloadOrders() }} />
      <ConfirmDialog open={confirming} title="Delete customer?"
        message={`Delete ${customer.name} (${customer.customerCode})? This cannot be undone.`}
        busy={deleting} onConfirm={handleDelete} onCancel={() => setConfirming(false)} />
    </>
  )
}
