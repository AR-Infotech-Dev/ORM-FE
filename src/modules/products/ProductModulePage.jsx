import { useModuleMenu } from '@shared/useModuleMenu'
import { useCart } from '@modules/cart/hooks/useCart'
import { useEffect, useState } from 'react'
import { Download, Columns3, Table2 } from 'lucide-react'
import ActionButton from '@components/ui/ActionButton'
import TallyStockSync from './components/tally-sync/TallyStockSync'
import TallyImportFlyout from './components/tally-sync/TallyImportFlyout'

import { useAppSelector, useModuleFilters } from '../../store/hooks'
import { getNextSortConfig } from '../../utils/sorting'

import ModuleControls from '../shared/ModuleControls'
import ModulePageLayout from '../shared/ModulePageLayout'
import ModulePagination from '../shared/ModulePagination'

import DynamicFilter from '../../components/dynamic-filter'
import ResizableTable from '../../components/table/ResizableTable'
import useMenuPermissions from '@auth/utils/useMenuPermissions'
import { selectProductsRows } from './data/products.slice'

import ProductForm from './components/ProductForm'
import ProductTableRow from './components/ProductTableRow'
import { productsModuleSchema } from './data/module.schema'
import { useProductsModule } from './hooks/useProductsModule'
import { useProductsTableConfig } from './hooks/useProductsTableConfig'
import { useAuth } from '@/auth/components/AuthProvider'
import GridView from '@/components/grid/GridView'
import ProductGridCard from './components/ProductGridCard'
import CartPanel from '../cart/components/CartPanel'

function ProductModulePage ({ menu_id }) {
  const { title, menu_link, module_name, description } =
    useModuleMenu(productsModuleSchema)
  const { loggedInUser } = useAuth()

  const resolvedMenuID = menu_id || productsModuleSchema.menu_id || null
  const permissions = useMenuPermissions(resolvedMenuID)
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false)
  const [viewMode, setViewMode] = useState('grid')
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)
  const { canUseCart, getCartItem, handleAddToCart, handleUpdateQuantity } =
    useCart()
  const productList = useAppSelector(selectProductsRows)
  const {
    filterState,
    setSearchText,
    applyFilterPayload,
    setSort,
    clearFilters
  } = useModuleFilters('products', productList)
  const {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    handlePageChange,
    getProductList,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow
  } = useProductsModule({ filterState })
  const {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields
  } = useProductsTableConfig({ resolvedMenuID, filterState })

  useEffect(() => {
    getProductList()
  }, [
    page,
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
        title={module_name}
        description={description}
        controls={
          <ModuleControls
            canCreate={permissions.canAdd}
            canDelete={permissions.canDelete}
            loading={loading}
            onRefresh={getProductList}
            onCreate={() => {
              setSelectedProduct(null)
              setIsFlyoutOpen(true)
            }}
            onDeleteSelected={handleDeleteSelected}
            showDelete={selectedRowIds.length > 0}
            deleteDisabled={deleting || loading || selectedRowIds.length === 0}
            deleting={deleting}
            createLabel='Add Product'
            filter={
              <DynamicFilter
                filterState={filterState}
                fields={resolvedFilterFields}
                savedFilters={productsModuleSchema.savedFilters}
                onSearch={setSearchText}
                onApplyFilters={applyFilterPayload}
                onSaveFilter={() => {}}
                onDeleteFilter={() => {}}
                onSelectSavedFilter={() => {}}
                onClearFilters={clearFilters}
              />
            }
          >
            {permissions.canEdit &&
              ['admin', 'super_admin'].includes(loggedInUser.role_slug) && (
                <TallyStockSync
                  key={loggedInUser.company_id}
                  onSynced={getProductList}
                />
              )}
            {permissions.canAdd &&
              ['admin', 'super_admin'].includes(loggedInUser.role_slug) && (
                <ActionButton
                  type='button'
                  variant='ghostPrimary'
                  onClick={() => setIsImportOpen(true)}
                >
                  <Download size={15} />
                  Import from Tally
                </ActionButton>
              )}
            {menu_link !== 'catalogue' && (
              <div
                className='view-switch'
                data-view={viewMode}
                aria-label='Product view mode'
              >
                <button
                  type='button'
                  className={`view-switch-button ${
                    viewMode === 'table' ? 'active' : ''
                  }`}
                  onClick={() => setViewMode('table')}
                >
                  <Table2 size={12} />
                  Table
                </button>
                <button
                  type='button'
                  className={`view-switch-button ${
                    viewMode === 'grid' ? 'active' : ''
                  }`}
                  onClick={() => setViewMode('grid')}
                >
                  <Columns3 size={12} />
                  Grid
                </button>
              </div>
            )}
          </ModuleControls>
        }
        table={
          viewMode === 'grid' ? (
            <GridView
              rows={productList}
              loading={loading}
              rowKey='product_id'
              CardComponent={ProductGridCard}
              minWidth={200}
              cardProps={{
                canAddToCart: menu_link === 'catalogue',
                permissions,
                onEdit: permissions.canEdit
                  ? product => {
                      setSelectedProduct(product)
                      setIsFlyoutOpen(true)
                    }
                  : undefined,
                onDelete: permissions.canDelete ? handleDeleteRow : undefined,
                getCartItem,
                onUpdateQuantity: handleUpdateQuantity,
                onAddToCart: canUseCart ? handleAddToCart : null
              }}
            />
          ) : (
            <ResizableTable
              loading={loading}
              menuId={resolvedMenuID}
              columns={resolvedColumns}
              rows={productList}
              storageKey='products-module-column-widths'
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
                  ? product => {
                      setSelectedProduct(product)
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
                <ProductTableRow
                  row={row}
                  index={index}
                  columns={columns}
                  table={table}
                />
              )}
            />
          )
        }
        footer={
          <ModulePagination
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        }
      />

      {permissions.canAdd && (
        <TallyImportFlyout
          key={loggedInUser.company_id ?? 'no-company'}
          canEdit={permissions.canEdit}
          isOpen={isImportOpen}
          onImported={getProductList}
          onClose={() => setIsImportOpen(false)}
        />
      )}
      <ProductForm
        isOpen={isFlyoutOpen}
        onClose={() => {
          setIsFlyoutOpen(false)
          setSelectedProduct(null)
        }}
        selectedProduct={selectedProduct}
        onAfterSave={getProductList}
        menu_id={resolvedMenuID}
      />
    </>
  )
}

export default ProductModulePage
