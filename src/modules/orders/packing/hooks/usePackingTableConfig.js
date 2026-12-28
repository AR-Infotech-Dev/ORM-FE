import { toast } from 'react-toastify'
import { useMemo, useState, useEffect } from 'react'
import { defaultSortConfig } from '@utils/sorting'
import {
  getDefinitions,
  buildFilterFieldsFromStructure,
  buildTableColumnsFromStructure
} from '@utils/moduleStructure'
import {
  packingFallbackColumns,
  packingModuleSchema
} from '../data/module.schema'

export const usePackingTableConfig = ({ resolvedMenuID, filterState }) => {
  const [fields, setFields] = useState([])

  const sortConfig = {
    key: filterState.order_by || defaultSortConfig.key,
    direction: String(
      filterState.order || defaultSortConfig.direction
    ).toLowerCase()
  }

  const columnOptions = {
    skipFields: packingModuleSchema.skipFields,
    columnMappings: packingModuleSchema.columnMappings,
    tableCellConfig: packingModuleSchema.tableCellConfig
  }

  const resolvedColumns = useMemo(
    () =>
      buildTableColumnsFromStructure(
        fields,
        packingFallbackColumns,
        columnOptions
      ),
    [fields]
  )

  const defaultVisibleColumnKeys = useMemo(
    () => packingFallbackColumns.map(c => c.key),
    []
  )

  const resolvedFilterFields = useMemo(
    () =>
      buildFilterFieldsFromStructure(
        fields,
        packingModuleSchema.defaultColumns.map(key => ({
          label: packingFallbackColumns.find(c => c.key === key)?.label || key,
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
