import { useState, type FormEvent } from 'react'
import { Alert } from '../../components/common/Alert'
import type { CustomerInput } from '../../types'
import { getErrorMessage, getFieldErrors } from '../../utils/errors'

interface CustomerFormProps {
  initial: CustomerInput
  submitLabel: string
  onSubmit: (values: CustomerInput) => Promise<void>
  onCancel: () => void
}

type Errors = Partial<Record<keyof CustomerInput, string>>

// Client-side checks mirror the server rules for fast feedback; the API still validates everything.
function validate(v: CustomerInput): Errors {
  const e: Errors = {}
  if (!v.name.trim()) e.name = 'Name is required.'
  else if (v.name.length > 200) e.name = 'Name must be 200 characters or fewer.'
  if (!v.email.trim()) e.email = 'Email is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Enter a valid email address.'
  if (v.phone && !/^[0-9+()\-\s.]*$/.test(v.phone)) e.phone = 'Phone may only contain digits, spaces and + ( ) - .'
  else if (v.phone.length > 30) e.phone = 'Phone must be 30 characters or fewer.'
  if (v.address.length > 500) e.address = 'Address must be 500 characters or fewer.'
  return e
}

// Reusable for create AND edit. The parent supplies initial values and what "submit" does (props).
export function CustomerForm({ initial, submitLabel, onSubmit, onCancel }: CustomerFormProps) {
  const [values, setValues] = useState<CustomerInput>(initial)
  const [errors, setErrors] = useState<Errors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // One generic handler: updates a single field and keeps the rest (immutable state update).
  function setField<K extends keyof CustomerInput>(key: K, value: CustomerInput[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const found = validate(values)
    setErrors(found)
    setSubmitError(null)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      await onSubmit(values)
    } catch (err) {
      setErrors(getFieldErrors(err) as Errors) // server-side field errors, if any
      setSubmitError(getErrorMessage(err))
      setSubmitting(false)
    }
    // On success the parent navigates away, so we deliberately don't reset `submitting` here.
  }

  function field(key: 'name' | 'email' | 'phone' | 'address', label: string, opts: { type?: string; required?: boolean } = {}) {
    const id = `customer-${key}`
    return (
      <div className="mb-3">
        <label htmlFor={id} className="form-label">
          {label}{opts.required && <span className="text-danger"> *</span>}
        </label>
        <input id={id} type={opts.type ?? 'text'} className={`form-control ${errors[key] ? 'is-invalid' : ''}`}
          value={values[key]} onChange={(e) => setField(key, e.target.value)}
          aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${id}-error` : undefined} />
        {errors[key] && <div id={`${id}-error`} className="invalid-feedback">{errors[key]}</div>}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="form-card">
      {submitError && <Alert variant="danger">{submitError}</Alert>}
      {field('name', 'Name', { required: true })}
      {field('email', 'Email', { type: 'email', required: true })}
      {field('phone', 'Phone', { type: 'tel' })}
      {field('address', 'Address')}
      <div className="form-check mb-3">
        <input id="customer-active" type="checkbox" className="form-check-input" checked={values.isActive}
          onChange={(e) => setField('isActive', e.target.checked)} />
        <label htmlFor="customer-active" className="form-check-label">Active</label>
      </div>
      <div className="d-flex gap-2">
        <button className="btn btn-primary" disabled={submitting}>{submitting ? 'Saving…' : submitLabel}</button>
        <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={submitting}>Cancel</button>
      </div>
    </form>
  )
}
