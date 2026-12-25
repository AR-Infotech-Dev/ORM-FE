import { buildFallbackColumnsFromKeys } from '../../../utils/moduleStructure'
import { z } from 'zod'
import { User2, Building, Shield } from 'lucide-react'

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
export const usersModuleSchema = {
  title: 'Users',
  description:
    'Manage users, roles, company assignment, and approval access from one place.',
  menu_id: 20,
  primaryKey: 'user_id',
  api: {
    list: '/users',
    delete: '/users/delete',
    create: '/users/create',
    edit: '/users',
    definitions: '/system/getDefinations',
    definitionsFallback: '/system/getstructure'
  },
  definitionRequest: {
    menuIDField: 'menu_id',
    modelNameField: 'model_name',
    modelName: 'user'
  },
  staticJoined: [
    {
      field: 'reporting_to',
      fieldtype: 'joined',
      joinedTable: 'users',
      select: 'user_id,name',
      primaryKey: 'user_id',
      labelKey: 'name',
      slug: '',
      options: []
    },
    {
      field: 'default_company',
      fieldtype: 'company',
      joinedTable: 'company_master',
      select: 'company_id,company_name',
      primaryKey: 'company_id',
      labelKey: 'company_name',
      slug: '',
      options: []
    }
  ],
  defaultColumns: [
    'name',
    'userName',
    'email',
    'contactNo',
    'roleID',
    'reporting_to_user_id',
    'status',
    'company_id'
  ],
  skipFields: [
    'user_setting',
    'gfcmToken',
    'otp',
    'country_code',
    'otp_exp_time',
    'g_cal_token',
    'one_drive_access_token',
    'is_google_sync',
    'is_one_drive_sync',
    'ftoken',
    'isVerified',
    'photo',
    'user_id',
    'latitude',
    'longitude',
    'roleOfUser',
    'password'
  ],
  tableCellConfig: [
    { column_name: 'name', type: 'person' },
    { column_name: 'userName', type: 'person' },
    { column_name: 'roleID', type: 'tag' },
    { column_name: 'status', type: 'badge', color_field: 'status_color' }
  ],
  columnMappings: [
    { is_sys_user: 'System User' },
    { isEmailSend: 'Verification Email Sent' },
    { contactNo: 'Contact No' },
    { whatsappNo: 'Whatsapp No' },
    { dateOfBirth: 'Date Of Birth' },
    { lastLogin: 'Last Login' },
    { company_id: 'Assigned Company' },
    { userName: 'User Name' },
    { roleID: 'User Role' },

    { reporting_to: 'Assigned Manager' },

    { is_approver: 'Approval Privileges' },
    { otp: 'OTP' }
  ],
  savedFilters: [],
  form: {
    initialValues: {
      user_id: null,
      name: null,
      default_company: null,
      time_zone: 'Asia/Kolkata',
      company_id: null,
      is_approver: 'no',
      userName: null,
      email: null,
      isEmailSend: 'no',
      password: null,
      is_sys_user: 'no',
      roleID: null,
      reporting_to: null,
      tally_group: '',
      address: null,
      google_location: null,
      contactNo: null,
      whatsappNo: null,
      dateOfBirth: null,
      created_by: null,
      modified_by: null,
      status: 'inactive'
    },
    sections: [
      // `columns` decides the grid and each field controls label/type/required state.
      {
        columns: 3,
        title: 'Personal Details',
        icon: User2,
        fields: [
          {
            name: 'name',
            label: 'Name',
            type: 'text',
            required: true,
            placeholder: 'Enter name',
            gridSpan: 6
          },
          {
            name: 'email',
            label: 'Email',
            type: 'email',
            required: true,
            gridSpan: 6,
            placeholder: 'Enter email'
          }
        ]
      },
      {
        fields: [
          {
            name: 'dateOfBirth',
            label: 'Date of birth',
            type: 'date',
            required: true,
            gridSpan: 6,
            placeholder: 'Birth date'
          },
          {
            name: 'whatsappNo',
            label: 'Whatsapp Number',
            type: 'text',
            gridSpan: 6,
            placeholder: 'Enter whatsapp number'
          }
        ]
      },
      {
        title: 'Official Details',
        icon: Building,
        columns: 3,
        fields: [
          {
            name: 'company_id',
            label: 'Company',
            type: 'smartSelect',
            required: true,
            id: 'company_id',
            gridSpan: 6,
            config: {
              apiUrl: '/system/searchList',
              tableName: 'company_master',
              selectFields: 'company_name,company_id',
              searchField: 'company_name',
              labelKey: 'company_name',
              valueKey: 'company_id',
              placeholder: 'Select Company',
              multi: false
            }
          },
          {
            name: 'roleID',
            label: 'User Role',
            type: 'smartSelect',
            required: true,
            id: 'roleID',
            gridSpan: 6,
            config: {
              apiUrl: '/system/searchList',
              tableName: 'user_role_master',
              selectFields: 'roleName,roleID',
              searchField: 'roleName',
              labelKey: 'roleName',
              valueKey: 'roleID',
              placeholder: 'Select Role',
              multi: false
            }
          }
        ]
      },
      {
        fields: [
          {
            name: 'reporting_to',
            label: 'Assigned Manager',
            type: 'smartSelectInput',
            required: false,
            id: 'reporting_to',
            gridSpan: 6,
            config: {
              apiUrl: '/system/searchList',
              type: 'salesman',
              source: 'users',
              list: 'user_id,name',
              check: 'name',
              getValue: item => item.user_id,
              getLabel: item => item.name || 'Unnamed Sales Person',
              placeholder: 'Select Assigned Manager',
              multi: false
            }
          },
          {
            name: 'status',
            label: 'Status',
            type: 'radio',
            required: true,
            gridSpan: 6,
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' }
            ]
          }
        ]
      },
      {
        columns: 1,
        fields: [
          {
            name: 'tally_group',
            label: 'Tally Groups',
            type: 'smartSelectInput',
            gridSpan: 12,
            config: {
              type: 'tally_group',
              isTree: true,
              parentKey: 'parent_group_id',
              placeholder: 'Select Tally groups',
              multi: true,
              remoteSearch: false
            }
          },
          {
            name: 'address',
            label: 'Address',
            type: 'editor',
            placeholder: 'Enter address',
            rows: 4
          }
        ]
      },
      {
        title: 'Login Details',
        icon: Shield,
        columns: 3,
        fields: [
          {
            name: 'userName',
            label: 'User Name',
            type: 'text',
            required: true,
            disabled: true,
            placeholder: 'Enter user name',
            gridSpan: 6
          },
          {
            name: 'password',
            label: 'Password',
            type: 'password',
            required: true,
            disabled: true,
            placeholder: 'Enter user name',
            gridSpan: 6
          }
        ]
      }
    ]
  },
  validationSchema: z.object({
    name: z
      .string()
      .nullable()
      .refine(val => val !== null && val.trim() !== '', {
        message: 'Name is required'
      }),
    userName: z
      .string()
      .nullable()
      .refine(val => val !== null && val.trim() !== '', {
        message: 'User Name is required'
      }),
    email: z
      .string()
      .nullable()
      .refine(val => val !== null && val.trim() !== '', {
        message: 'Email is required'
      })
      .refine(val => /\S+@\S+\.\S+/.test(val), {
        message: 'Invalid email address'
      }),
    dateOfBirth: z.coerce
      .date()
      .nullable()
      .refine(val => val !== null, {
        message: 'Date of Birth is required'
      })
      .refine(val => val && val >= new Date('1900-01-01'), {
        message: 'Too old'
      })
      .refine(val => val && val <= new Date(), {
        message: 'Birth date cannot be in the future'
      }),
    roleID: z
      .any()
      .refine(value => value !== '' && value !== null && value !== undefined, {
        message: 'Role is required'
      }),
    status: z.string()
  })
}

export const usersFallbackColumns = [
  ...FIXED_TABLE_COLUMNS,
  ...buildFallbackColumnsFromKeys(usersModuleSchema.defaultColumns, {
    columnMappings: usersModuleSchema.columnMappings,
    tableCellConfig: usersModuleSchema.tableCellConfig
  })
]
