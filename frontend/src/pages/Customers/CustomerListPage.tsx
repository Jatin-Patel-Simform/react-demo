import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '../../components/common/Alert'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { EmptyState } from '../../components/common/EmptyState'
import { LoadingState } from '../../components/common/LoadingState'
import { ActiveBadge } from '../../components/common/StatusBadge'
import { useFetch } from '../../hooks/useFetch'
import { customerService } from '../../services/customerService'
import type { Customer } from '../../types'
import { getErrorMessage } from '../../utils/errors'
import { CustomerDrawer } from './CustomerDrawer'

export function CustomerListPage() {
  // State = data the screen remembers. Changing it re-renders the page.
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState<string | null>(null) // green success banner
  const [actionError, setActionError] = useState<string | null>(null) // red error banner
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selected, setSelected] = useState<Customer | null>(null) // null = "new customer", otherwise the customer being edited
  const [toDelete, setToDelete] = useState<Customer | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Loads the list from the API, and again whenever `search` changes.
  const { data: customers, loading, error, reload } = useFetch(() => customerService.list(search), [search])

  function openNew() {
    setSelected(null)
    setDrawerOpen(true)
  }

  function openEdit(customer: Customer) {
    setSelected(customer)
    setDrawerOpen(true)
  }

  async function confirmDelete() {
    if (!toDelete) return
    setDeleting(true)
    setMessage(null)
    setActionError(null)
    try {
      await customerService.remove(toDelete.id)
      setMessage(`Customer ${toDelete.customerCode} deleted.`)
      reload()
    } catch (err) {
      setActionError(getErrorMessage(err)) // e.g. the customer still has orders
    } finally {
      setDeleting(false)
      setToDelete(null)
    }
  }

  return (
    <>
      <div className="page-header">
        <h1 className="h3">Customers</h1>
        <button className="btn btn-primary" onClick={openNew}>+ New customer</button>
      </div>

      {message && <Alert variant="success" onClose={() => setMessage(null)}>{message}</Alert>}
      {actionError && <Alert variant="danger" onClose={() => setActionError(null)}>{actionError}</Alert>}

      <div className="mb-3" style={{ maxWidth: 400 }}>
        <label htmlFor="customer-search" className="form-label visually-hidden">Search customers</label>
        <input id="customer-search" type="search" className="form-control" placeholder="Search by name, email or code"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {/* Show exactly one of: loading, error, empty, or the table */}
      {loading && <LoadingState />}
      {error && <Alert variant="danger">{error}</Alert>}
      {!loading && !error && customers?.length === 0 && (
        <EmptyState title={search ? 'No customers match your search.' : 'No customers yet.'} />
      )}
      {!loading && !error && customers && customers.length > 0 && (
        <div className="table-responsive">
          <table className="table table-hover align-middle">
            <thead>
              <tr><th>Code</th><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th className="text-end">Actions</th></tr>
            </thead>
            <tbody>
              {/* One <tr> per customer. `key` helps React track each row. */}
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>{c.customerCode}</td>
                  <td><Link to={`/customers/${c.id}`}>{c.name}</Link></td>
                  <td>{c.email}</td>
                  <td>{c.phone ?? '—'}</td>
                  <td><ActiveBadge active={c.isActive} /></td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-secondary me-2" onClick={() => openEdit(c)}>Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => setToDelete(c)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <CustomerDrawer
        open={drawerOpen}
        customer={selected}
        onClose={() => setDrawerOpen(false)}
        onSaved={(saved) => {
          setMessage(selected ? 'Customer updated.' : `Customer ${saved.customerCode} created.`)
          setDrawerOpen(false)
          reload()
        }}
      />

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete customer?"
        message={toDelete ? `Delete ${toDelete.name} (${toDelete.customerCode})? This cannot be undone.` : ''}
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}
