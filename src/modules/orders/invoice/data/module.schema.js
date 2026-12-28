import { buildFallbackColumnsFromKeys } from '@utils/moduleStructure'

export const invoiceModuleSchema = {
  title: 'Invoices',
  description: 'View invoices and track Tally sync.',
  menu_id: null, // invoice menu cha id taka
  primaryKey: 'invoice_id',
  api: {
    list: '/orders/invoices',
    details: '/orders/invoices',
    create: '/invoices/create',
    packedOrders: '/invoices/packed-orders',
    preview: '/invoices/preview'
  },
  defaultColumns: [
    'invoice_no',
    'invoice_date',
    'order_no',
    'dealer_name',
    'tally_voucher_no',
    'total_amount',
    'tally_sync_status'
  ],
  skipFields: [],
  tableCellConfig: [{ column_name: 'dealer_name', type: 'person' }],
  columnMappings: [],
  savedFilters: []
}

export const invoiceFallbackColumns = buildFallbackColumnsFromKeys(
  invoiceModuleSchema.defaultColumns,
  {
    columnMappings: invoiceModuleSchema.columnMappings,
    tableCellConfig: invoiceModuleSchema.tableCellConfig
  }
)
