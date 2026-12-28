import { useModuleMenu } from '@shared/useModuleMenu'
﻿import { useEffect, useState } from 'react'
import Tabs from '@components/ui/Tabs'
import { packingModuleSchema } from './data/module.schema'
import { usePackingTableConfig } from './hooks/usePackingTableConfig'
import { usePackingModule } from './hooks/usePackkingModule'
import { getNextSortConfig } from '@utils/sorting'
import { useModuleFilters, useAppSelector } from '@store/hooks'
import { selectPackingRows } from './data/packing.slice'

import ModuleControls from '@shared/ModuleControls'
import ModulePageLayout from '@shared/ModulePageLayout'
import ModulePagination from '@shared/ModulePagination'
import DynamicFilter from '@components/dynamic-filter'
import ResizableTable from '@components/table/ResizableTable'
import useMenuPermissions from '@auth/utils/useMenuPermissions'
import PackingForm from './components/PackingForm'
import OrderTableRow from '../booking/components/OrderTableRow' // booking cha row reuse

function PackingPage ({ menu_id }) {
  const { title, description } = useModuleMenu(packingModuleSchema)
  const resolvedMenuID = menu_id || packingModuleSchema.menu_id || null
  const permissions = useMenuPermissions(resolvedMenuID)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false)
  const rows = useAppSelector(selectPackingRows)
  const {
    filterState,
    setSearchText,
    applyFilterPayload,
    setSort,
    clearFilters
  } = useModuleFilters('packing-master', rows)
  const {
    pagination,
    page,
    tab,
    loading,
    getPackingOrders,
    handlePageChange,
    handleTabChange
  } = usePackingModule({ filterState })
  const {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields
  } = usePackingTableConfig({ resolvedMenuID, filterState })

  const handleSortChange = columnKey => {
    const next = getNextSortConfig(sortConfig, columnKey)
    if (page !== 1) handlePageChange(1)
    setSort({ order_by: next.key, order: next.direction.toUpperCase() })
  }

  const filtersKey = JSON.stringify(filterState.filters)

  useEffect(() => {
    getPackingOrders()
  }, [
    page,
    tab,
    filterState.searchText,
    filterState.order,
    filterState.order_by,
    filtersKey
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
            onRefresh={getPackingOrders}
            showDelete={false}
            filter={
              <DynamicFilter
                filterState={filterState}
                fields={resolvedFilterFields}
                savedFilters={packingModuleSchema.savedFilters}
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
              ariaLabel='Packing status'
              tabs={packingModuleSchema.tabs}
              activeTab={tab}
              onChange={handleTabChange}
              compact
            />
          </ModuleControls>
        }
        table={
          <ResizableTable
            loading={loading}
            menuId={resolvedMenuID}
            columns={resolvedColumns}
            rows={rows}
            storageKey='packing-module-column-widths'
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
      <PackingForm
        isOpen={isFlyoutOpen}
        onClose={() => setIsFlyoutOpen(false)}
        selectedOrder={selectedOrder}
        onAfterSave={getPackingOrders}
      />
    </>
  )
}

export default PackingPage
