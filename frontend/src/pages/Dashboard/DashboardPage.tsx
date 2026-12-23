import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert } from '../../components/common/Alert'
import { EmptyState } from '../../components/common/EmptyState'
import { Icon, type IconName } from '../../components/common/Icon'
import { LoadingState } from '../../components/common/LoadingState'
import { StatusBadge } from '../../components/common/StatusBadge'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import { dashboardService } from '../../services/dashboardService'
import { serviceOrderService } from '../../services/serviceOrderService'
import { formatDateTime } from '../../utils/format'
import { OrderDrawer } from '../ServiceOrders/OrderDrawer'

interface StatProps {
  label: string
  value: number
  to: string
  tone: string
  icon: IconName
}

// A small component that only displays what its props give it (no state of its own).
function Stat({ label, value, to, tone, icon }: StatProps) {
  return (
    <div className="col-12 col-sm-6 col-xl-3">
      <Link to={to} className="stat">
        <span className={`stat-icon tone-${tone}`}><Icon name={icon} size={24} /></span>
        <span>
          <div className="stat-value">{value}</div>
          <div className="stat-label">{label}</div>
        </span>
      </Link>
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const summary = useFetch(() => dashboardService.summary(), [])
  const recent = useFetch(() => serviceOrderService.list({}), [])

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="h3">Welcome back, {user?.displayName.split(' ')[0]}</h1>
          <div className="text-muted">Here's what's happening with your customers and orders.</div>
        </div>
        <button className="btn btn-primary" onClick={() => setDrawerOpen(true)}>+ New order</button>
      </div>

      {summary.loading && <LoadingState />}
      {summary.error && <Alert variant="danger">{summary.error}</Alert>}
      {summary.data && (
        <div className="row g-3">
          <Stat label="Total customers" value={summary.data.totalCustomers} to="/customers" tone="indigo" icon="users" />
          <Stat label="Total service orders" value={summary.data.totalServiceOrders} to="/orders" tone="slate" icon="clipboard" />
          <Stat label="Open / pending orders" value={summary.data.openOrders} to="/orders" tone="amber" icon="clock" />
          <Stat label="Completed orders" value={summary.data.completedOrders} to="/orders" tone="green" icon="check" />
        </div>
      )}

      <div className="d-flex justify-content-between align-items-center mt-5 mb-3">
        <h2 className="h5 mb-0">Recent orders</h2>
        <Link to="/orders">View all</Link>
      </div>
      {recent.loading && <LoadingState />}
      {recent.error && <Alert variant="danger">{recent.error}</Alert>}
      {recent.data?.length === 0 && <EmptyState title="No service orders yet." />}
      {recent.data && recent.data.length > 0 && (
        <ul className="list-group">
          {recent.data.slice(0, 5).map((o) => (
            <li key={o.id} className="list-group-item d-flex justify-content-between align-items-center py-3">
              <div>
                <Link to={`/orders/${o.id}`} className="fw-semibold">{o.orderNumber}</Link> · {o.title}
                <div className="small text-muted">{o.customerName} · {formatDateTime(o.createdAt)}</div>
              </div>
              <StatusBadge status={o.status} />
            </li>
          ))}
        </ul>
      )}

      <OrderDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)}
        onSaved={(order) => { setDrawerOpen(false); navigate(`/orders/${order.id}`) }} />
    </>
  )
}
