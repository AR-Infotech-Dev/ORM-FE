import { makeRequest } from '@/api/httpClient'
import { invoiceModuleSchema } from './module.schema'

const json = { 'Content-Type': 'application/json' }

export const getInvoices = ({ filterState, page }) =>
  makeRequest(invoiceModuleSchema.api.list, {
    method: 'POST',
    headers: json,
    body: {
      page,
      status: filterState.status,
      searchText: filterState.searchText,
      filters: filterState.filters,
      order: filterState.order,
      orderBy: filterState.order_by
    }
  })

export const getInvoiceDetails = invoiceID =>
  makeRequest(`${invoiceModuleSchema.api.details}/${invoiceID}`, {
    method: 'GET'
  })

export const getPackedOrders = () =>
  makeRequest(invoiceModuleSchema.api.packedOrders, { method: 'GET' })

export const getInvoicePreview = ({ order_id, invoice_date }) =>
  makeRequest(
    `${
      invoiceModuleSchema.api.preview
    }/${order_id}?invoice_date=${encodeURIComponent(invoice_date)}`,
    {
      method: 'GET'
    }
  )

export const createInvoice = payload =>
  makeRequest(invoiceModuleSchema.api.create, {
    method: 'PUT',
    headers: json,
    body: payload
  })

export const getInvoicePdf = invoiceId =>
  makeRequest(`${invoiceModuleSchema.api.details}/${invoiceId}/pdf`, {
    method: 'GET',
    responseType: 'blob',
    timeout: 60000
  })

export const syncTallyInvoices = body =>
  makeRequest('/orders/invoices/sync', {
    method: 'POST',
    headers: json,
    body,
    timeout: 90000
  })
