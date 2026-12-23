import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { CustomerForm } from './CustomerForm'

const EMPTY = { name: '', email: '', phone: '', address: '', isActive: true }

describe('CustomerForm', () => {
  it('shows validation errors and does not submit an empty form', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<CustomerForm initial={EMPTY} submitLabel="Save" onSubmit={onSubmit} onCancel={() => {}} />)

    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByText('Name is required.')).toBeInTheDocument()
    expect(screen.getByText('Email is required.')).toBeInTheDocument()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the typed values when the form is valid', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<CustomerForm initial={EMPTY} submitLabel="Save" onSubmit={onSubmit} onCancel={() => {}} />)

    await userEvent.type(screen.getByLabelText(/name/i), 'Acme')
    await userEvent.type(screen.getByLabelText(/email/i), 'a@acme.example')
    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(onSubmit).toHaveBeenCalledWith({ ...EMPTY, name: 'Acme', email: 'a@acme.example' })
  })

  it('shows the server error when saving fails', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('boom'))
    render(<CustomerForm initial={{ ...EMPTY, name: 'A', email: 'a@b.co' }} submitLabel="Save" onSubmit={onSubmit} onCancel={() => {}} />)

    await userEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong')
  })
})
