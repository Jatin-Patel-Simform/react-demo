import { useState, type FormEvent } from 'react'
import { Alert } from '../../components/common/Alert'
import type { CreateServiceOrderInput, Customer } from '../../types'
import { getErrorMessage, getFieldErrors } from '../../utils/errors'

interface OrderFormProps {
  customers: Customer[]
  initialCustomerId?: number
  onSubmit: (input: CreateServiceOrderInput) => Promise<void>
  onCancel: () => void
}

export function OrderForm({ customers, initialCustomerId, onSubmit, onCancel }: OrderFormProps) {
  const [customerId, setCustomerId] = useState(initialCustomerId ? String(initialCustomerId) : '')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Only active customers can receive new orders (the API enforces this too).
  const activeCustomers = customers.filter((c) => c.isActive)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const found: Record<string, string> = {}
    if (!customerId) found.customerId = 'Select a customer.'
    if (!title.trim()) found.title = 'Title is required.'
    else if (title.length > 200) found.title = 'Title must be 200 characters or fewer.'
    if (description.length > 2000) found.description = 'Description must be 2000 characters or fewer.'
    setErrors(found)
    setSubmitError(null)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      await onSubmit({ customerId: Number(customerId), title: title.trim(), description })
    } catch (err) {
      setErrors(getFieldErrors(err))
      setSubmitError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="form-card">
      {submitError && <Alert variant="danger">{submitError}</Alert>}
      <div className="mb-3">
        <label htmlFor="order-customer" className="form-label">Customer <span className="text-danger">*</span></label>
        <select id="order-customer" className={`form-select ${errors.customerId ? 'is-invalid' : ''}`}
          value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
          <option value="">Select a customer…</option>
          {activeCustomers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.customerCode})</option>)}
        </select>
        {errors.customerId && <div className="invalid-feedback">{errors.customerId}</div>}
      </div>
      <div className="mb-3">
        <label htmlFor="order-title" className="form-label">Title <span className="text-danger">*</span></label>
        <input id="order-title" className={`form-control ${errors.title ? 'is-invalid' : ''}`}
          value={title} onChange={(e) => setTitle(e.target.value)} />
        {errors.title && <div className="invalid-feedback">{errors.title}</div>}
      </div>
      <div className="mb-3">
        <label htmlFor="order-description" className="form-label">Description</label>
        <textarea id="order-description" rows={4} className={`form-control ${errors.description ? 'is-invalid' : ''}`}
          value={description} onChange={(e) => setDescription(e.target.value)} />
        {errors.description && <div className="invalid-feedback">{errors.description}</div>}
      </div>
      <div className="d-flex gap-2">
        <button className="btn btn-primary" disabled={submitting}>{submitting ? 'Creating…' : 'Create order'}</button>
        <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={submitting}>Cancel</button>
      </div>
    </form>
  )
}
