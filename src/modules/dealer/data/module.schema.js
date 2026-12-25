import { readonly, z } from 'zod'
import { buildFallbackColumnsFromKeys } from '../../../utils/moduleStructure'

const FIXED_TABLE_COLUMNS = [
  {
    key: 'select',
    className: 'check-col',
    checkbox: true,
    width: 42,
    minWidth: 42,
    resizable: false
  }
]

export const DealersModuleSchema = {
  title: 'Dealers',
  description:
    'Manage Dealer names, Dealer types, and descriptions from one place.',
  menu_id: null,
  primaryKey: 'dealer_id',
  api: {
    list: '/dealers',
    delete: '/dealers/delete',
    create: '/dealers/create',
    edit: '/dealers',
    definitions: '/system/getDefinations',
    definitionsFallback: '/system/getstructure'
  },
  tabs: [
    { key: 'assigned', label: 'Assigned' },
    { key: 'all', label: 'All' }
  ],
  definitionRequest: {
    menuIDField: 'menu_id',
    modelNameField: 'model_name',
    modelName: 'Dealers'
  },
  staticJoined: [],
  tableCellConfig: [],
  defaultColumns: ['name', 'assigned_salesman'],
  skipFields: ['company_id'],
  columnMappings: [
    { dealer_name: 'Name' },
    { assigned_salesman: 'Assigned Salesman' }
  ],
  savedFilters: [],
  form: {
    initialValues: {
      dealer_id: null,
      company_id: null,
      name: null,
      code: null,
      mobile: null,
      email: null,
      gstin: null,
      credit_limit: null,
      credit_days: '30',
      assigned_salesman: null,
      dealer_type: null,
      pan_number: null,
      address: null,
      created_by: null,
      modified_by: null,
      created_date: null,
      modified_date: null,
      status: 'active'
    },
    sections: [
      {
        columns: 2,
        fields: [
          {
            name: 'name',
            label: 'Dealer name',
            type: 'text',
            required: true,
            placeholder: 'Enter Dealer name',
            gridSpan: 6
          },
          {
            name: 'dealer_type',
            label: 'Dealer Type',
            type: 'select',
            required: true,
            options: [
              { value: 'distributor', label: 'Distributor' },
              { value: 'dealer', label: 'Dealer' },
              { value: 'retailer', label: 'Retailer' },
              { value: 'customer', label: 'Customer' }
            ]
          }
        ]
      },
      {
        columns: 2,
        fields: [
          {
            name: 'code',
            label: 'Dealer code',
            type: 'value',
            placeholder: '',
            gridSpan: 6,
            visibleWhen: (values, oldValues, mode, user) =>
              ['admin', 'super_admin'].includes(user.role_slug) ||
              values.approval_status === 'approved'
          },
          {
            name: 'assigned_salesman',
            label: 'Assigned to',
            type: 'smartSelect',
            id: 'user_id',
            visibleWhen: (values, oldValues, mode, user) =>
              ['admin', 'super_admin'].includes(user.role_slug) ||
              values.approval_status === 'approved',
            config: {
              apiUrl: '/system/searchList',
              tableName: 'users',
              selectFields: 'user_id,name',
              searchField: 'name',
              labelKey: 'name',
              valueKey: 'user_id',
              placeholder: 'Select Salsman',
              multi: false
            }
          }
        ]
      },
      {
        columns: 2,
        fields: [
          {
            name: 'mobile',
            label: 'Mobile no',
            type: 'value',
            required: true,
            placeholder: 'Enter mobile number',
            gridSpan: 6
          },
          {
            name: 'email',
            label: 'Email',
            type: 'text',
            required: false,
            placeholder: 'Enter your Email',
            gridSpan: 6
          }
        ]
      },
      {
        columns: 2,
        fields: [
          {
            name: 'gstin',
            label: 'GST NO',
            required: false,
            type: 'text',
            placeholder: 'Enter your GST NO',
            gridSpan: 6
          },
          {
            name: 'pan_number',
            label: 'Pan No',
            type: 'value',
            required: false,
            placeholder: 'Enter Pan number',
            gridSpan: 6
          }
        ]
      },
      {
        columns: 2,
        fields: [
          {
            name: 'credit_limit',
            label: 'Credit limit',
            placeholder: 'Enter Credit limit',
            type: 'value',
            required: false,
            gridSpan: 6,
            visibleWhen: (values, oldValues, mode, user) =>
              ['admin', 'super_admin'].includes(user.role_slug) ||
              values.approval_status === 'confirmed'
          },
          {
            name: 'credit_days',
            label: 'Credit days',
            type: 'number',
            placeholder: 'Select credit days',
            required: false,
            gridSpan: 6,
            visibleWhen: (values, oldValues, mode, user) =>
              ['admin', 'super_admin'].includes(user.role_slug) ||
              values.approval_status === 'confirmed',
            min: 0
          }
        ]
      },
      {
        columns: 1,
        fields: [
          {
            name: 'address',
            label: 'Address',
            required: false,
            type: 'textarea',
            placeholder: 'Enter address',
            rows: 4
          }
        ]
      },
      {
        columns: 1,
        fields: [
          {
            name: 'status',
            label: 'Status',
            required: false,
            type: 'radio',
            gridSpan: 6,
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' }
            ]
          }
        ]
      }
    ]
  },
  validationSchema: z.object({
    name: z.preprocess(
      value => (value == null ? '' : String(value)),
      z.string().trim().min(1, 'Dealer/Service name is required')
    ),

    dealer_type: z.preprocess(
      value => (value == null ? '' : String(value)),
      z.enum(['distributor', 'dealer', 'retailer', 'customer'], {
        error: 'Please select a dealer type'
      })
    ),
    mobile: z.preprocess(
      value => (value == null ? '' : String(value).trim()),
      z
        .string()
        .min(1, 'Mobile number is required')
        .regex(/^[6-9]\d{9}$/, 'Invalid mobile number')
    ),
    email: z.preprocess(
      value => (value == null ? '' : String(value).trim()),
      z.string().min(1, 'Email is required').email('Invalid email address')
    )
  })
}

export const DealersFallbackColumns = [
  ...FIXED_TABLE_COLUMNS,
  ...buildFallbackColumnsFromKeys(DealersModuleSchema.defaultColumns, {
    columnMappings: DealersModuleSchema.columnMappings,
    tableCellConfig: DealersModuleSchema.tableCellConfig
  })
]
