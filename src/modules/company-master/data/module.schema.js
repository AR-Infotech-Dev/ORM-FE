import { z } from 'zod'
import { buildFallbackColumnsFromKeys } from '../../../utils/moduleStructure'
import { Building, Settings } from 'lucide-react'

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

const DATE_FORMAT_OPTIONS = [
  { value: 'DD-MM-YYYY', label: 'DD-MM-YYYY' },
  { value: 'MM-DD-YYYY', label: 'MM-DD-YYYY' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
  { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' }
]

const MAIL_PROVIDER_OPTIONS = [
  { value: 'gmail', label: 'Gmail' },
  { value: 'yahoo', label: 'Yahoo' },
  { value: 'outlook', label: 'Outlook / Microsoft 365' },
  { value: 'custom', label: 'Custom SMTP' }
]

const SMTP_ENCRYPTION_OPTIONS = [
  { value: 'tls', label: 'TLS' },
  { value: 'ssl', label: 'SSL' },
  { value: 'none', label: 'None' }
]

export const companyMasterSchema = {
  title: 'Company Master',
  description:
    'Manage company profile, contact emails, address details, and formatting preferences from one place.',
  menu_id: null,
  primaryKey: 'company_id',
  api: {
    list: '/companies',
    delete: '/companies/delete',
    create: '/companies/create',
    edit: '/companies',
    testMail: '/companies/mail-config/test',
    testDB: '/companies/db-config/test',
    logoUpload: '/companies/logo',
    logoRemove: '/companies/:id/logo/remove',
    signatureUpload: '/companies/:id/signature',
    signatureRemove: '/companies/:id/signature/remove',
    happyClientLogosUpload: '/companies/:id/happy-client-logos',
    happyClientLogosRemove: '/companies/:id/happy-client-logos/remove',
    definitions: '/system/getDefinations',
    definitionsFallback: '/system/getstructure'
  },
  definitionRequest: {
    menuIDField: 'menu_id',
    modelNameField: 'model_name',
    modelName: 'companyMaster'
  },
  staticJoined: [],
  tableCellConfig: [
    { column_name: 'company_name', type: 'person' },
    { column_name: 'sender_email', type: 'clip' },
    { column_name: 'cc_email', type: 'clip' },
    { column_name: 'date_format', type: 'tag' },
    { column_name: 'status', type: 'badge' }
  ],
  defaultColumns: [
    'company_name',
    'sender_email',
    'mobile_number',
    'city',
    'date_format',
    'status'
  ],
  skipFields: [
    'tally_sync_apikey',
    'created_by',
    'created_date',
    'modified_by',
    'modified_date'
  ],
  columnMappings: [
    { sender_email: 'Sender Email' },
    { cc_email: 'CC Email' },
    { sender_name: 'Sender Name' },
    { mobile_number: 'Mobile Number' },
    { company_address: 'Company Address' },
    { email_logo: 'Email Logo' },
    { company_name: 'Company Name' }
  ],
  savedFilters: [],
  form: {
    initialValues: {
      company_id: null,
      company_name: '',
      mobile_number: '',
      company_address: '',
      country: '',
      state: '',
      city: '',
      zip: '',
      pan_number: '',
      gstin: '',
      email_logo: '',
      sender_email: '',
      cc_email: '',
      sender_name: '',
      mail_provider: 'gmail',
      smtp_host: 'smtp.gmail.com',
      smtp_port: '587',
      smtp_encryption: 'tls',
      smtp_username: '',
      email_app_password: '',
      mail_connection_status: 'not_tested',
      mail_last_tested_at: null,
      time_format: 'DD-MM-YYYY',
      date_format: 'DD-MM-YYYY',
      order_prefix: null,
      order_include_year: 'y',
      order_prefix_padding: 3,
      order_no_reset: 'yearly',
      is_tally_sync: '0',
      tally_sync_on_approval: 'invoice',
      tally_sync_voucher_type: 'Sales',
      tally_sync_host: '',
      tally_sync_client_id: '',
      tally_sync_apikey: '',
      tally_sync_company_id: '',
      tally_sync_orm_company_id: '',
      tally_sync_api_path: '/api/v1',
      created_by: null,
      created_date: null,
      modified_by: null,
      modified_date: null,
      status: 'active'
    },
    sections: [
      {
        title: 'Company Details',
        icon: Building,
        columns: 2,
        fields: [
          {
            name: 'company_name',
            label: 'Company Name',
            type: 'text',
            required: true,
            placeholder: 'Enter company name',
            gridSpan: 6
          },
          {
            name: 'mobile_number',
            label: 'Mobile Number',
            type: 'text',
            placeholder: 'Enter mobile number',
            gridSpan: 6
          }
        ]
      },
      {
        columns: 3,
        fields: [
          {
            name: 'country',
            label: 'Country',
            type: 'text',
            placeholder: 'Enter country id/name',
            gridSpan: 4
          },
          {
            name: 'state',
            label: 'State',
            type: 'text',
            placeholder: 'Enter state id/name',
            gridSpan: 4
          },
          {
            name: 'city',
            label: 'City',
            type: 'text',
            placeholder: 'Enter city id/name',
            gridSpan: 4
          }
        ]
      },
      {
        columns: 3,
        fields: [
          {
            name: 'zip',
            label: 'ZIP',
            type: 'text',
            placeholder: 'Enter ZIP code',
            gridSpan: 4
          },
          {
            name: 'pan_number',
            label: 'PAN',
            type: 'text',
            placeholder: 'Enter PAN number',
            gridSpan: 4
          },
          {
            name: 'gstin',
            label: 'GSTIN',
            type: 'text',
            placeholder: 'Enter GSTIN',
            gridSpan: 4
          }
        ]
      },
      {
        columns: 1,
        fields: [
          {
            name: 'company_address',
            label: 'Company Address',
            type: 'textarea',
            rows: 3,
            placeholder: 'Enter company address',
            gridSpan: 12
          }
        ]
      },
      {
        title: 'Application Settings',
        icon: Settings,
        columns: 3,
        fields: [
          {
            name: 'mail_provider',
            label: 'Mail Provider',
            type: 'select',
            required: true,
            gridSpan: 6,
            options: MAIL_PROVIDER_OPTIONS
          },
          {
            name: 'sender_email',
            label: 'Sender Email',
            type: 'email',
            required: true,
            placeholder: 'Enter sender email',
            gridSpan: 6
          }
        ]
      },
      {
        columns: 2,
        fields: [
          {
            name: 'sender_name',
            label: 'Sender Name',
            type: 'text',
            placeholder: 'Enter sender name',
            gridSpan: 6
          },
          {
            name: 'email_app_password',
            label: 'Email App Password',
            type: 'text',
            placeholder: 'Enter email app password',
            gridSpan: 6
          }
        ]
      },
      {
        columns: 4,
        fields: [
          {
            name: 'smtp_host',
            label: 'SMTP Host',
            type: 'text',
            required: true,
            placeholder: 'smtp.gmail.com',
            gridSpan: 4,
            visibleWhen: values => values.mail_provider === 'custom'
          },
          {
            name: 'smtp_username',
            label: 'SMTP Username',
            type: 'text',
            required: true,
            placeholder: 'Enter SMTP username',
            gridSpan: 4,
            visibleWhen: values => values.mail_provider === 'custom'
          },
          {
            name: 'smtp_port',
            label: 'SMTP Port',
            type: 'text',
            required: true,
            placeholder: '587',
            gridSpan: 2,
            visibleWhen: values => values.mail_provider === 'custom'
          },
          {
            name: 'smtp_encryption',
            label: 'Encryption',
            type: 'select',
            required: true,
            gridSpan: 2,
            options: SMTP_ENCRYPTION_OPTIONS,
            visibleWhen: values => values.mail_provider === 'custom'
          }
        ]
      },
      {
        columns: 3,
        fields: [
          {
            name: 'date_format',
            label: 'Date Format',
            type: 'select',
            gridSpan: 4,
            options: DATE_FORMAT_OPTIONS
          },
          {
            name: 'time_format',
            label: 'Time Format',
            type: 'select',
            gridSpan: 4,
            options: DATE_FORMAT_OPTIONS
          }
        ]
      },
      {
        title: 'Order Settings',
        columns: 2,
        fields: [
          {
            name: 'order_prefix',
            label: 'Order Prefix',
            type: 'text',
            placeholder: 'ORD',
            required: true,
            gridSpan: 2
          },
          {
            name: 'order_prefix_padding',
            label: 'Padding',
            type: 'text',
            placeholder: '0',
            gridSpan: 2
          },
          {
            name: 'order_include_year',
            label: 'Include Date',
            type: 'radio',
            options: [
              { label: 'Yes', value: 'y' },
              { label: 'No', value: 'n' }
            ],
            gridSpan: 3
          },
          {
            name: 'order_no_reset',
            label: 'Reset preference',
            type: 'radio',
            options: [
              { label: 'Daily', value: 'daily' },
              { label: 'Monthly', value: 'monthly' },
              { label: 'Yearly', value: 'yearly' }
            ],
            gridSpan: 5
          }
        ]
      },
      {
        title: 'Tally Sync',
        columns: 2,
        fields: [
          {
            name: 'is_tally_sync',
            label: 'Enable Tally Sync',
            type: 'radio',
            options: [
              { label: 'Yes', value: '1' },
              { label: 'No', value: '0' }
            ],
            gridSpan: 4
          }
        ]
      },
      {
        fields: [
          {
            name: 'tally_sync_orm_company_id',
            label: 'ORM Company ID',
            type: 'text',
            readOnly: true,
            placeholder: 'Assigned on save',
            gridSpan: 6,
            visibleWhen: values => values.is_tally_sync === '1'
          },
          {
            name: 'tally_sync_company_id',
            label: 'Tally Company ID',
            type: 'text',
            placeholder: '02',
            gridSpan: 6,
            visibleWhen: values => values.is_tally_sync === '1'
          }
        ]
      },
      {
        columns: 2,
        fields: [
          {
            name: 'tally_sync_host',
            label: 'Tally Sync Host',
            type: 'text',
            placeholder: 'https://sync.flowups.in',
            gridSpan: 6,
            visibleWhen: values => values.is_tally_sync === '1'
          },
          {
            name: 'tally_sync_api_path',
            label: 'API Path',
            type: 'text',
            placeholder: '/api/v1',
            gridSpan: 6,
            visibleWhen: values => values.is_tally_sync === '1'
          }
        ]
      },
      {
        columns: 2,
        fields: [
          {
            name: 'tally_sync_client_id',
            label: 'Client ID',
            type: 'text',
            gridSpan: 6,
            visibleWhen: values => values.is_tally_sync === '1'
          },
          {
            name: 'tally_sync_apikey',
            label: 'API Key',
            type: 'password',
            placeholder: 'Leave blank to keep saved key',
            gridSpan: 6,
            visibleWhen: values => values.is_tally_sync === '1'
          }
        ]
      },
      {
        fields: [
          {
            name: 'tally_sync_on_approval',
            label: 'Push to Tally on Approval',
            type: 'radio',
            gridSpan: 6,
            visibleWhen: values => values.is_tally_sync === '1',
            options: [
              { label: 'Sales Invoice', value: 'invoice' },
              { label: 'Sales Order', value: 'order' }
            ]
          },
          {
            name: 'tally_sync_voucher_type',
            label: 'Voucher Type',
            type: 'text',
            readOnly: false,
            placeholder: 'eg. Sales',
            gridSpan: 6,
            visibleWhen: values => values.is_tally_sync === '1'
          }
        ]
      },
      {
        title: 'Others',
        columns: 2,
        fields: [
          {
            name: 'status',
            label: 'Status',
            type: 'radio',
            gridSpan: 6,
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'delete', label: 'Delete' }
            ]
          }
        ]
      }
    ]
  },
  validationSchema: z
    .object({
      company_name: z.string().trim().min(1, 'Company name is required'),
      order_prefix: z.string().trim().min(1, 'Order Prefix is required'),
      tally_sync_on_approval: z.enum(['invoice', 'order']),
      is_tally_sync: z.enum(['0', '1']),
      tally_sync_host: z.string().trim(),
      tally_sync_client_id: z.string().trim(),
      tally_sync_company_id: z.string().trim(),
      tally_sync_api_path: z.string().trim(),
      tally_sync_apikey: z.string().trim(),
      has_tally_key: z.boolean().optional(),
      cc_email: z
        .union([
          z.literal(''),
          z.string().trim().email('Invalid CC email address')
        ])
        .optional(),
      sender_email: z.string().trim().email('Invalid from email address'),
      sender_name: z.string().optional(),
      mail_provider: z
        .enum(['gmail', 'yahoo', 'outlook', 'custom'])
        .default('gmail'),
      smtp_host: z.string().optional(),
      smtp_port: z.string().optional(),
      smtp_encryption: z.enum(['tls', 'ssl', 'none']).optional(),
      smtp_username: z.string().optional(),
      email_app_password: z.string().optional(),
      mobile_number: z.string().optional(),
      company_address: z.string().optional(),
      country: z.string().optional(),
      state: z.string().optional(),
      city: z.string().optional(),
      zip: z.string().optional(),
      pan_number: z
        .union([
          z.literal(''),
          z
            .string()
            .trim()
            .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Invalid PAN number')
        ])
        .optional(),
      date_format: z.string().trim().min(1, 'Date format is required'),
      time_format: z.string().trim().min(1, 'Time format is required'),
      email_logo: z.string().optional(),
      status: z.enum(['active', 'inactive', 'delete'])
    })
    .superRefine((data, ctx) => {
      if (data.is_tally_sync === '1') {
        const fields = [
          'tally_sync_host',
          'tally_sync_client_id',
          'tally_sync_company_id',
          'tally_sync_api_path'
        ]
        if (!data.has_tally_key) fields.push('tally_sync_apikey')
        fields.forEach(field => {
          if (!data[field])
            ctx.addIssue({
              code: 'custom',
              path: [field],
              message: 'Required for Tally sync'
            })
        })
      }
      if (data.mail_provider === 'custom') {
        ;['smtp_host', 'smtp_port', 'smtp_encryption', 'smtp_username'].forEach(
          field => {
            if (!data[field]) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: [field],
                message: `${field.replaceAll('_', ' ')} is required`
              })
            }
          }
        )
      }
    })
}

export const companyMasterFallbackColumns = [
  ...FIXED_TABLE_COLUMNS,
  ...buildFallbackColumnsFromKeys(companyMasterSchema.defaultColumns, {
    columnMappings: companyMasterSchema.columnMappings,
    tableCellConfig: companyMasterSchema.tableCellConfig
  })
]
