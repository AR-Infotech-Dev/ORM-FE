import { ItemsTable } from '../../booking/components/order-form/OrderItems'

function InvoiceItems ({ items = [] }) {
  return <ItemsTable items={items} invoice readOnly />
}

export default InvoiceItems
