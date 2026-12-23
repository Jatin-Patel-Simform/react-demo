import { Drawer } from '../../components/common/Drawer'
import { customerService } from '../../services/customerService'
import type { Customer, CustomerInput } from '../../types'
import { CustomerForm } from './CustomerForm'

const EMPTY: CustomerInput = { name: '', email: '', phone: '', address: '', isActive: true }

interface CustomerDrawerProps {
  open: boolean
  customer: Customer | null // null = create a new customer, otherwise edit this one
  onClose: () => void
  onSaved: (customer: Customer) => void
}

// One drawer used for BOTH create and edit. The parent page passes `customer` (or null) and reacts to onSaved.
export function CustomerDrawer({ open, customer, onClose, onSaved }: CustomerDrawerProps) {
  const initial: CustomerInput = customer
    ? { name: customer.name, email: customer.email, phone: customer.phone ?? '', address: customer.address ?? '', isActive: customer.isActive }
    : EMPTY

  return (
    <Drawer open={open} title={customer ? `Edit ${customer.customerCode}` : 'New customer'} onClose={onClose}>
      <CustomerForm
        initial={initial}
        submitLabel={customer ? 'Save changes' : 'Create customer'}
        onCancel={onClose}
        onSubmit={async (values) => {
          const saved = customer ? await customerService.update(customer.id, values) : await customerService.create(values)
          onSaved(saved)
        }}
      />
    </Drawer>
  )
}
