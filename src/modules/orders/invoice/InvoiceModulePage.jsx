import { useModuleMenu } from '@shared/useModuleMenu'
import { useEffect, useState } from 'react'
import { invoiceModuleSchema } from './data/module.schema'
import { useInvoiceTableConfig } from './hooks/useInvoiceTableConfig'
import { useInvoiceModule } from './hooks/useInvoiceModule'
import { getNextSortConfig } from '@utils/sorting'
import { useModuleFilters, useAppSelector } from '@store/hooks'
import { selectInvoiceRows } from './data/invoice.slice'

import ModuleControls from '@shared/ModuleControls'
import ModulePageLayout from '@shared/ModulePageLayout'
import ModulePagination from '@shared/ModulePagination'
import DynamicFilter from '@components/dynamic-filter'
import ResizableTable from '@components/table/ResizableTable'
import { useAuth } from '@/auth/components/AuthProvider'
import { getInvoicePdf } from './data/invoice.service'
import { Download, Eye, RefreshCw, Upload } from 'lucide-react'
import { toast } from 'react-toastify'
import { retryTallyOrder } from '../confirmation/data/confirmation.service'
import InvoicePdfPreview from './components/InvoicePdfPreview'
import InvoiceForm from './components/InvoiceForm'
import TallyInvoiceSyncFlyout from './components/TallyInvoiceSyncFlyout'
import OrderTableRow from '../booking/components/OrderTableRow' // booking cha row reuse

function InvoiceModulePage ({ menu_id }) {
  const { title, description } = useModuleMenu(invoiceModuleSchema)
  const resolvedMenuID = menu_id || invoiceModuleSchema.menu_id || null
  const { loggedInUser } = useAuth()
  const isDealer = ['dealer', 'dealer_user'].includes(loggedInUser?.role_slug)
  const [status, setStatus] = useState('')
  const [preview, setPreview] = useState(null)
  const [downloading, setDownloading] = useState(null)
  const [retrying, setRetrying] = useState(null)
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false)
  const [isTallySyncOpen, setIsTallySyncOpen] = useState(false)
  const rows = useAppSelector(selectInvoiceRows)
  const {
    filterState,
    setSearchText,
    applyFilterPayload,
    setSort,
    clearFilters
  } = useModuleFilters('invoice-master', rows)
  const { pagination, page, loading, getInvoiceList, handlePageChange } =
    useInvoiceModule({ filterState: { ...filterState, status } })
  const {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields
  } = useInvoiceTableConfig({
    resolvedMenuID,
    filterState
  })

  const viewInvoice = row => {
    setSelectedInvoice(row)
    setIsFlyoutOpen(true)
  }

  const downloadInvoice = async row => {
    setDownloading(row.invoice_id)
    try {
      const res = await getInvoicePdf(row.invoice_id)
      if (!res.success || res.data?.type !== 'application/pdf') {
        throw new Error(res.message || 'Unable to download invoice PDF')
      }
      const link = document.createElement('a')
      link.href = URL.createObjectURL(res.data)
      link.download = (row.invoice_no || 'invoice-' + row.invoice_id) + '.pdf'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 10000)
    } catch (error) {
      toast.error(error.message)
    } finally {
      setDownloading(null)
    }
  }

  const retryInvoice = async row => {
    if (retrying) return
    setRetrying(row.invoice_id)
    try {
      const res = await retryTallyOrder(row.order_id)
      if (!res.success) throw new Error(res.message)
      toast.success(res.message)
    } catch (error) {
      toast.error(error.message || 'Unable to sync invoice')
    } finally {
      setRetrying(null)
      getInvoiceList()
    }
  }

  const handleSortChange = columnKey => {
    const next = getNextSortConfig(sortConfig, columnKey)
    if (page !== 1) handlePageChange(1)
    setSort({ order_by: next.key, order: next.direction.toUpperCase() })
  }

  const filtersKey = JSON.stringify(filterState.filters)

  useEffect(() => {
    getInvoiceList()
  }, [
    page,
    filterState.searchText,
    filterState.order,
    filterState.order_by,
    filtersKey,
    status
  ])

  useEffect(() => {
    if (page !== 1) handlePageChange(1)
  }, [
    filterState.searchText,
    filterState.order,
    filterState.order_by,
    filtersKey
  ])

  return (
    <>
      <ModulePageLayout
        title={title}
        description={description}
        controls={
          <ModuleControls
            canCreate={false}
            canDelete={false}
            loading={loading}
            onRefresh={getInvoiceList}
            filter={
              <DynamicFilter
                filterState={filterState}
                fields={resolvedFilterFields}
                savedFilters={invoiceModuleSchema.savedFilters}
                onSearch={setSearchText}
                onApplyFilters={applyFilterPayload}
                onSaveFilter={() => {}}
                onDeleteFilter={() => {}}
                onSelectSavedFilter={() => {}}
                onClearFilters={clearFilters}
              />
            }
          >
            {!isDealer && (
              <button
                type='button'
                className='inline-flex h-8 items-center gap-1.5 rounded-md bg-blue-600 px-3 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50'
                onClick={() => setIsTallySyncOpen(true)}
              >
                <Upload size={14} />
                Sync from Tally
              </button>
            )}
            {!isDealer && (
              <select
                aria-label='Tally sync status'
                className='h-8 rounded-md border border-slate-200 bg-white px-2 text-xs'
                value={status}
                onChange={event => {
                  setStatus(event.target.value)
                  handlePageChange(1)
                }}
              >
                <option value=''>All sync statuses</option>
                <option value='failed'>Failed</option>
                <option value='pending'>Pending</option>
                <option value='syncing'>Syncing</option>
                <option value='synced'>Synced</option>
              </select>
            )}
          </ModuleControls>
        }
        table={
          <ResizableTable
            loading={loading}
            menuId={resolvedMenuID}
            columns={resolvedColumns}
            rows={rows}
            storageKey='invoice-module-column-widths'
            defaultVisibleColumnKeys={defaultVisibleColumnKeys}
            sortConfig={sortConfig}
            onSortChange={handleSortChange}
            editRow={viewInvoice}
            renderActions={row => (
              <>
                <button
                  type='button'
                  title={row.tally_sync_status === 'synced' ? 'Preview invoice PDF' : 'View invoice'}
                  onClick={event => {
                    event.stopPropagation()
                    if (row.tally_sync_status === 'synced') setPreview(row)
                    else viewInvoice(row)
                  }}
                >
                  <Eye size={15} />
                </button>
                {row.tally_sync_status === 'synced' && (
                  <button
                    type='button'
                    title='Download invoice PDF'
                    aria-label='Download invoice PDF'
                    disabled={Boolean(downloading)}
                    className='text-blue-600 disabled:opacity-50'
                    onClick={event => {
                      event.stopPropagation()
                      downloadInvoice(row)
                    }}
                  >
                    {downloading === row.invoice_id
                      ? <RefreshCw size={15} className='animate-spin' />
                      : <Download size={15} />}
                  </button>
                )}
                {row.can_retry && (
                  <button
                    type='button'
                    className='flex items-center gap-1 text-xs text-blue-600 disabled:opacity-50'
                    disabled={Boolean(retrying)}
                    onClick={() => retryInvoice(row)}
                  >
                    <RefreshCw size={13} className={retrying === row.invoice_id ? 'animate-spin' : ''} />
                    Retry
                  </button>
                )}
              </>
            )}
            actionColumnWidth={110}
            allowSelection={false}
            renderRow={(row, index, columns, table) => (
              <OrderTableRow
                row={row}
                index={index}
                columns={columns}
                table={table}
              />
            )}
          />
        }
        footer={
          <ModulePagination
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        }
      />
      {preview && (
        <InvoicePdfPreview
          key={preview.invoice_id}
          invoice={preview}
          onClose={() => setPreview(null)}
        />
      )}
      <InvoiceForm
        isOpen={isFlyoutOpen}
        onClose={() => setIsFlyoutOpen(false)}
        selectedInvoice={selectedInvoice}
        onAfterSave={getInvoiceList}
      />
      <TallyInvoiceSyncFlyout
        isOpen={isTallySyncOpen}
        onClose={() => setIsTallySyncOpen(false)}
        onImported={getInvoiceList}
      />
    </>
  )
}

export default InvoiceModulePage
