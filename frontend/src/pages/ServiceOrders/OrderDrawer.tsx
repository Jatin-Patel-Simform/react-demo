import { Alert } from '../../components/common/Alert'
import { Drawer } from '../../components/common/Drawer'
import { LoadingState } from '../../components/common/LoadingState'
import { useFetch } from '../../hooks/useFetch'
import { customerService } from '../../services/customerService'
import { serviceOrderService } from '../../services/serviceOrderService'
import type { ServiceOrder } from '../../types'
import { OrderForm } from './OrderForm'

interface OrderDrawerProps {
  open: boolean
  customerId?: number // optional: preselect a customer
  onClose: () => void
  onSaved: (order: ServiceOrder) => void
}

// The form needs the customer list for its dropdown, so it is loaded in this inner component.
// A closed Drawer renders nothing, so the customers are only fetched when the drawer is opened.
function OrderDrawerBody({ customerId, onClose, onSaved }: Omit<OrderDrawerProps, 'open'>) {
  const { data: customers, loading, error } = useFetch(() => customerService.list(''), [])

  if (loading) return <LoadingState />
  if (error || !customers) return <Alert variant="danger">{error ?? 'Could not load customers.'}</Alert>

  return (
    <OrderForm
      customers={customers}
      initialCustomerId={customerId}
      onCancel={onClose}
      onSubmit={async (input) => onSaved(await serviceOrderService.create(input))}
    />
  )
}

export function OrderDrawer({ open, customerId, onClose, onSaved }: OrderDrawerProps) {
  return (
    <Drawer open={open} title="New service order" onClose={onClose}>
      <OrderDrawerBody customerId={customerId} onClose={onClose} onSaved={onSaved} />
    </Drawer>
  )
}
