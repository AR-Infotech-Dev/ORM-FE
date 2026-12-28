import { toast } from 'react-toastify'
import { useMemo, useState, useEffect } from 'react'
import { defaultSortConfig } from '@utils/sorting'
import {
  getDefinitions,
  buildFilterFieldsFromStructure,
  buildTableColumnsFromStructure
} from '@utils/moduleStructure'
import {
  invoiceFallbackColumns,
  invoiceModuleSchema
} from '../data/module.schema'

export const useInvoiceTableConfig = ({ resolvedMenuID, filterState }) => {
  const [fields, setFields] = useState([])

  const sortConfig = {
    key: filterState.order_by || defaultSortConfig.key,
    direction: String(
      filterState.order || defaultSortConfig.direction
    ).toLowerCase()
  }

  const columnOptions = {
    skipFields: invoiceModuleSchema.skipFields,
    columnMappings: invoiceModuleSchema.columnMappings,
    tableCellConfig: invoiceModuleSchema.tableCellConfig
  }

  const resolvedColumns = useMemo(() => {
    const columns = buildTableColumnsFromStructure(fields, invoiceFallbackColumns, columnOptions)
    return invoiceFallbackColumns.map(column =>
      columns.find(field => field.key === column.key) || column
    )
  }, [fields])
  const defaultVisibleColumnKeys = useMemo(
    () => invoiceFallbackColumns.map(c => c.key),
    []
  )
  const resolvedFilterFields = useMemo(
    () =>
      buildFilterFieldsFromStructure(
        fields,
        invoiceModuleSchema.defaultColumns.map(key => ({
          label: invoiceFallbackColumns.find(c => c.key === key)?.label || key,
          value: key,
          type: 'text'
        })),
        columnOptions
      ),
    [fields]
  )

  useEffect(() => {
    if (!resolvedMenuID) return
    getDefinitions(resolvedMenuID).then(res => {
      if (res.success) setFields(res.data || [])
      else toast.error(res?.message || 'Error while fetching model fields')
    })
  }, [resolvedMenuID])

  return {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields
  }
}
