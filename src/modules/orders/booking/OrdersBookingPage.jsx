import { useModuleMenu } from '@shared/useModuleMenu'
﻿import { useEffect, useState } from 'react'
import Tabs from '@components/ui/Tabs'
import { useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '@modules/cart/hooks/useCart'
import { toast } from 'react-toastify'
import { History } from 'lucide-react'
import { ordersModuleSchema } from './data/module.schema'
import { useOrderBookingTableConfig } from './hooks/useBookingTableConfig'
import { useOrderBookingModule } from './hooks/useBookingModule'
import { getNextSortConfig } from '@utils/sorting'
import { useModuleFilters, useAppSelector } from '@store/hooks'
import { selectOrderBookingRows } from './data/booking.slice'

import ModuleControls from '@shared/ModuleControls'
import ModulePageLayout from '@shared/ModulePageLayout'
import ModulePagination from '@shared/ModulePagination'
import DynamicFilter from '@components/dynamic-filter'
import ResizableTable from '@components/table/ResizableTable'
import useMenuPermissions from '@auth/utils/useMenuPermissions'
import OrderForm from './components/OrderForm'
import OrderHistory from './components/OrderHistory'
import OrderTableRow from './components/OrderTableRow'

function OrdersBookingPage ({ menu_id }) {
  const { title, description } = useModuleMenu(ordersModuleSchema)
  const location = useLocation()
  const navigate = useNavigate()
  const { cartItems, handleClearCart } = useCart()
  const [checkoutItems, setCheckoutItems] = useState(null)
  const resolvedMenuID = menu_id || ordersModuleSchema.menu_id || null
  const permissions = useMenuPermissions(resolvedMenuID)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false)
  const [historyOrder, setHistoryOrder] = useState(null)
  const orderList = useAppSelector(selectOrderBookingRows)
  const {
    filterState,
    setSearchText,
    applyFilterPayload,
    setSort,
    clearFilters
  } = useModuleFilters('order-master', orderList)
  const {
    pagination,
    page,
    tab,
    loading,
    deleting,
    selectedRowIds,
    getOrderList,
    handlePageChange,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
    handleTabChange
  } = useOrderBookingModule({ filterState, orderList })
  const {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields
  } = useOrderBookingTableConfig({ resolvedMenuID, filterState })

  useEffect(() => {
    if (!location.state?.fromCart && !location.state?.newOrder) return
    navigate(location.pathname, { replace: true, state: null })
    if (!permissions.canAdd)
      return toast.error('Order creation permission required')
    if (location.state.fromCart && !cartItems.length) return
    setCheckoutItems(location.state.fromCart ? cartItems : null)
    setSelectedOrder(null)
    setIsFlyoutOpen(true)
  }, [location.key])

  const handleSortChange = columnKey => {
    const nextSort = getNextSortConfig(sortConfig, columnKey)

    if (page !== 1) {
      handlePageChange(1)
    }

    setSort({
      order_by: nextSort.key,
      order: nextSort.direction.toUpperCase()
    })
  }

  useEffect(() => {
    getOrderList()
  }, [
    page,
    tab,
    filterState.searchText,
    filterState.order,
    filterState.order_by,
    JSON.stringify(filterState.filters)
  ])

  useEffect(() => {
    if (page !== 1) {
      handlePageChange(1)
    }
  }, [
    filterState.searchText,
    filterState.order,
    filterState.order_by,
    JSON.stringify(filterState.filters)
  ])

  useEffect(() => {
    const dashboardFilters = location.state?.dashboardFilters
    if (!Array.isArray(dashboardFilters) || !dashboardFilters.length) return
    applyFilterPayload({
      filters: dashboardFilters,
      selectedFilterId: '',
      searchText: ''
    })
    if (page !== 1) handlePageChange(1)
  }, [location.key])
  const canDelete = permissions.canDelete && ['draft', 'rejected'].includes(tab)
  return (
    <>
      <ModulePageLayout
        title={title}
        description={description}
        controls={
          <ModuleControls
            canCreate={permissions.canAdd}
            canDelete={canDelete}
            loading={loading}
            onRefresh={getOrderList}
            onCreate={() => {
              setSelectedOrder(null)
              setIsFlyoutOpen(true)
            }}
            onDeleteSelected={handleDeleteSelected}
            showDelete={canDelete && selectedRowIds.length !== 0}
            deleteDisabled={deleting || loading || selectedRowIds.length === 0}
            deleteLabel={`Delete Selected${
              selectedRowIds.length ? ` (${selectedRowIds.length})` : ''
            }`}
            deleting={deleting}
            filter={
              <DynamicFilter
                filterState={filterState}
                fields={resolvedFilterFields}
                savedFilters={ordersModuleSchema.savedFilters}
                onSearch={setSearchText}
                onApplyFilters={applyFilterPayload}
                onSaveFilter={() => {}}
                onDeleteFilter={() => {}}
                onSelectSavedFilter={() => {}}
                onClearFilters={clearFilters}
              />
            }
          >
            <Tabs
              ariaLabel='Order status'
              tabs={ordersModuleSchema.tabs}
              activeTab={tab}
              onChange={handleTabChange}
            />
          </ModuleControls>
        }
        table={
          <ResizableTable
            loading={loading}
            menuId={resolvedMenuID}
            columns={resolvedColumns}
            rows={orderList}
            storageKey='orders-module-column-widths'
            defaultVisibleColumnKeys={defaultVisibleColumnKeys}
            sortConfig={sortConfig}
            onSortChange={handleSortChange}
            editRow={
              permissions.canEdit
                ? order => {
                    setSelectedOrder(order)
                    setIsFlyoutOpen(true)
                  }
                : undefined
            }
            onDeleteRow={canDelete ? handleDeleteRow : undefined}
            rowActions={[
              {
                key: 'history',
                label: 'History',
                icon: History,
                onClick: order => setHistoryOrder(order)
              }
            ]}
            allowSelection={canDelete}
            selectedRowIds={selectedRowIds}
            onToggleRow={handleToggleRow}
            onToggleAllRows={handleToggleAllRows}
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
      <OrderForm
        isOpen={isFlyoutOpen}
        checkoutItems={checkoutItems}
        onClose={() => {
          setCheckoutItems(null)
          setIsFlyoutOpen(false)
        }}
        selectedOrder={selectedOrder}
        onAfterSave={() => {
          if (checkoutItems && checkoutItems === cartItems) handleClearCart()
          getOrderList()
        }}
        viewHistory={order => setHistoryOrder(order)}
        menu_id={resolvedMenuID}
      />
      <OrderHistory
        isOpen={Boolean(historyOrder)}
        order={historyOrder}
        onClose={() => setHistoryOrder(null)}
      />
    </>
  )
}

export default OrdersBookingPage
