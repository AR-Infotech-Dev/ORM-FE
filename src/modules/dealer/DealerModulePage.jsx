import { useModuleMenu } from '@shared/useModuleMenu'
import { useEffect, useState } from 'react'
import { useAppSelector, useModuleFilters } from '../../store/hooks'
import { getNextSortConfig } from '../../utils/sorting'
import ModuleControls from '../shared/ModuleControls'
import ModulePageLayout from '../shared/ModulePageLayout'
import ModulePagination from '../shared/ModulePagination'
import DynamicFilter from '../../components/dynamic-filter'
import ResizableTable from '../../components/table/ResizableTable'
import useMenuPermissions from '@auth/utils/useMenuPermissions'
import { selectDealersRows } from './data/dealer.slice'
import DealerImport from './components/DealerImport'
import TallyGroupSync from './components/TallyGroupSync'
import DealerForm from './components/DealerForm'
import DealerTableRow from './components/DealerTableRow'
import { DealersModuleSchema } from './data/module.schema'
import { useDealersModule } from './hooks/useDealerModule'
import { useDealersTableConfig } from './hooks/useDealerTableConfig'
import ActionButton from '@/components/ui/ActionButton'
import { UserPlus, Network, Download, RefreshCw } from 'lucide-react'
import { useAuth } from '@/auth/components/AuthProvider'
import Tabs from '@components/ui/Tabs'

function DealerModulePage ({ menu_id }) {
  const { title, description } = useModuleMenu(DealersModuleSchema)
  const resolvedMenuID = menu_id || DealersModuleSchema.menu_id || null
  const permissions = useMenuPermissions(resolvedMenuID)
  const [showImport, setShowImport] = useState(false)
  const [showGroups, setShowGroups] = useState(false)
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false)
  const [selectedDealer, setSelectedDealer] = useState(null)
  const DealerList = useAppSelector(selectDealersRows)
  const {
    filterState,
    setFilters,
    setSearchText,
    applyFilterPayload,
    setSort,
    clearFilters
  } = useModuleFilters('Dealers', DealerList)
  const { loggedInUser } = useAuth()
  const {
    pagination,
    page,
    tab,
    loading,
    deleting,
    selectedRowIds,
    requestCount,
    isRequestList,
    handleRequestList,
    handlePageChange,
    handleTabChange,
    getDealerList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow
  } = useDealersModule({ filterState })
  const {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields
  } = useDealersTableConfig({ resolvedMenuID, filterState })

  useEffect(() => {
    getDealerList()
  }, [
    page,
    tab,
    isRequestList,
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

  return (
    <>
      <ModulePageLayout
        title={title}
        description={description}
        controls={
          <ModuleControls
            canCreate={permissions.canAdd}
            canDelete={permissions.canDelete}
            loading={loading}
            onRefresh={getDealerList}
            onCreate={() => {
              setSelectedDealer(null)
              setIsFlyoutOpen(true)
            }}
            onDeleteSelected={handleDeleteSelected}
            showDelete={selectedRowIds.length > 0}
            deleteDisabled={deleting || loading || selectedRowIds.length === 0}
            deleting={deleting}
            createLabel='Add Dealer'
            filter={
              <DynamicFilter
                filterState={filterState}
                fields={resolvedFilterFields}
                savedFilters={DealersModuleSchema.savedFilters}
                onSearch={setSearchText}
                onApplyFilters={applyFilterPayload}
                onSaveFilter={() => {}}
                onDeleteFilter={() => {}}
                onSelectSavedFilter={() => {}}
                onClearFilters={clearFilters}
              />
            }
          >
            {['admin', 'super_admin', 'sales_manager'].includes(
              loggedInUser.role_slug
            ) &&
              permissions.canAdd && (
                <ActionButton
                  variant='ghost'
                  onClick={() => setShowImport('import')}
                >
                  <Download size={15} /> Import from Tally
                </ActionButton>
              )}
            {['admin', 'super_admin', 'sales_manager'].includes(
              loggedInUser.role_slug
            ) &&
              permissions.canEdit && (
                <ActionButton
                  variant='ghost'
                  onClick={() => setShowImport('credit')}
                >
                  <RefreshCw size={15} /> Sync Credit Limits
                </ActionButton>
              )}
            {['admin', 'super_admin', 'sales_manager'].includes(
              loggedInUser.role_slug
            ) &&
              permissions.canEdit && (
                <ActionButton
                  variant='ghost'
                  onClick={() => setShowGroups(true)}
                >
                  <Network size={15} /> Sync Groups
                </ActionButton>
              )}

            {['admin', 'super_admin', 'sales_manager'].includes(
              loggedInUser.role_slug
            ) && (
              <ActionButton
                variant={`${isRequestList ? 'ghost' : 'primary'}`}
                className='relative'
                onClick={handleRequestList}
              >
                <UserPlus size={12} />
                Requests
                <span className='bg-red-500 p-1 text-[8px] rounded-full absolute -top-1 -right-1'>
                  {requestCount}
                </span>
              </ActionButton>
            )}
            <Tabs
              ariaLabel='Dealer assignment'
              tabs={DealersModuleSchema.tabs}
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
            rows={DealerList}
            storageKey='Dealers-module-column-widths'
            defaultVisibleColumnKeys={defaultVisibleColumnKeys}
            sortConfig={sortConfig}
            onSortChange={columnKey => {
              const nextSort = getNextSortConfig(sortConfig, columnKey)
              if (page !== 1) {
                handlePageChange(1)
              }
              setSort({
                order_by: nextSort.key,
                order: nextSort.direction.toUpperCase()
              })
            }}
            editRow={
              permissions.canEdit
                ? Dealer => {
                    setSelectedDealer(Dealer)
                    setIsFlyoutOpen(true)
                  }
                : undefined
            }
            onDeleteRow={permissions.canDelete ? handleDeleteRow : undefined}
            allowSelection={permissions.canDelete}
            selectedRowIds={selectedRowIds}
            onToggleRow={handleToggleRow}
            onToggleAllRows={handleToggleAllRows}
            renderRow={(row, index, columns, table) => (
              <DealerTableRow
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

      {showImport && (
        <DealerImport
          creditOnly={showImport === 'credit'}
          onClose={() => setShowImport(false)}
          onImported={() => {
            setShowImport(false)
            getDealerList()
          }}
        />
      )}
      {showGroups && <TallyGroupSync onClose={() => setShowGroups(false)} />}
      <DealerForm
        isOpen={isFlyoutOpen}
        onClose={() => {
          setIsFlyoutOpen(false)
          setSelectedDealer(null)
        }}
        selectedDealer={selectedDealer}
        onAfterSave={getDealerList}
        menu_id={resolvedMenuID}
      />
    </>
  )
}

export default DealerModulePage
