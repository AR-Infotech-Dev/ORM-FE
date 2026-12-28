import { Search, RotateCcw } from 'lucide-react'
import SmartSelectInput from '@formInputs/smartSelectInput'
import { productsModuleSchema } from '../../data/module.schema'

const fields = productsModuleSchema.form.sections.flatMap(
  section => section.fields
)
const typeField = fields.find(field => field.name === 'product_type')
const unitField = fields.find(field => field.name === 'unit')
const tabs = [
  ['all', 'All Items'],
  ['new', 'New Products'],
  ['existing', 'Existing'],
  ['review', 'Review Required'],
  ['conflicts', 'Conflicts']
]

export default function TallyImportFilters ({
  filters,
  onChange,
  onClear,
  productType,
  onProductTypeChange,
  productUnit,
  onProductUnitChange,
  selectedCount,
  onApply,
  units = []
}) {
  return (
    <section aria-label='Tally import options' className='px-4'>
      <div>
        <div className='flex flex-wrap items-end gap-3'>
          <label className='flex w-[300px] max-w-full flex-col gap-1 text-xs font-medium text-slate-600'>
            Search Product
            <span className='flex h-[30px] items-center gap-2 rounded border border-slate-200 px-2 focus-within:border-blue-500'>
              <Search size={15} className='shrink-0 text-slate-400' />
              <input
                type='search'
                placeholder='Product name or item code'
                className='min-w-0 flex-1 bg-transparent text-sm font-normal outline-none! '
                value={filters.search}
                onChange={event => onChange({ search: event.target.value })}
              />
            </span>
          </label>
          <label className='flex flex-[0_1_128px] flex-col gap-1 text-xs font-medium text-slate-600'>
            Unit
            <select
              className='h-[30px] rounded border border-slate-200 bg-white px-2 text-sm font-normal'
              value={filters.unit}
              onChange={event => onChange({ unit: event.target.value })}
            >
              <option value=''>All units</option>
              {units.map(unit => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </label>
          <button
            type='button'
            onClick={onClear}
            disabled={
              !filters.search && !filters.unit && filters.status === 'all'
            }
            className='flex h-[30px] items-center justify-center gap-1.5 rounded px-2 text-xs font-medium text-blue-700 hover:bg-blue-50 disabled:text-slate-400'
          >
            <RotateCcw size={13} /> Clear filters
          </button>
        </div>
        {selectedCount > 0 && (
          <div className='mt-2 flex min-w-0 flex-[1_1_365px] flex-wrap items-end gap-2'>
            <div className='flex w-[200px] max-w-full flex-col gap-1 text-xs font-medium text-slate-600'>
              <SmartSelectInput
                id='tally_product_type'
                field={{
                  ...typeField,
                  label: 'Bulk category',
                  required: false
                }}
                config={{
                  ...typeField.config,
                  type: 'category',
                  placeholder: 'Select product type',
                  isCompanyWise: true
                }}
                value={productType}
                onSelect={onProductTypeChange}
              />
            </div>
            <div className='flex w-[200px] max-w-full flex-col gap-1 text-xs font-medium text-slate-600'>
              <SmartSelectInput
                id='tally_product_unit'
                field={{ ...unitField, label: 'Bulk Unit', required: false }}
                config={{
                  ...unitField.config,
                  valueKey: 'category_id',
                  allowAddNew: false,
                  type: 'category',
                  placeholder: 'Select unit',
                  isCompanyWise: true
                }}
                value={productUnit}
                onSelect={onProductUnitChange}
              />
            </div>
            <button
              type='button'
              disabled={!productType && !productUnit}
              onClick={onApply}
              className='h-[30px] shrink-0 whitespace-nowrap rounded bg-blue-50 px-3 text-xs font-medium text-blue-700 disabled:opacity-50'
            >
              Apply to selected
            </button>
          </div>
        )}
      </div>
      <div
        role='group'
        aria-label='Import status'
        className='mt-3 flex gap-1 overflow-x-auto border-b border-slate-200'
      >
        {tabs.map(([key, label]) => (
          <button
            key={key}
            type='button'
            aria-pressed={filters.status === key}
            onClick={() => onChange({ status: key })}
            className='shrink-0 rounded-t border-b-2 border-transparent px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 aria-pressed:border-blue-600 aria-pressed:bg-blue-50 aria-pressed:text-blue-700'
          >
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}
