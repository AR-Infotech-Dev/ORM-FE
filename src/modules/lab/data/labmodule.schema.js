import { default_filter_fields } from "@/utils/common";
import { buildFallbackColumnsFromKeys } from "../../../utils/moduleStructure";
import { z } from "zod";



const FIXED_TABLE_COLUMNS = [
  { key: "select", className: "check-col", checkbox: true, width: 42, minWidth: 42, resizable: false },
  // { key: "favorite", className: "icon-col", width: 42, minWidth: 42, resizable: false },
];
export const labModuleSchema = {
  // Copy this object for the next module and update API paths, joined tables,
  // default columns, skip fields, label mappings, and form sections only.
  title: "Lab",
  description: "Manage lab, roles, company assignment, and approval access from one place.",
  menu_id: 20,
  primaryKey: 'adminID',
  api: {
    list: "/lab",
    delete: "/lab/delete",
    create: "/lab/create",
    edit: "/lab",
    definitions: "/system/getDefinations",
    definitionsFallback: "/system/getstructure",
  },
  definitionRequest: {
    menuIDField: "menu_id",
    modelNameField: "model_name",
    modelName: "lab",
  },
  filterFieldOptions: {
    roleID: {
      type: "select",
      optionsSource: {
        apiUrl: "/system/searchList",
        body: {
          tableName: "lab_role_master",
          list: "roleID,roleName",
          wherec: "roleName",
        },
        rowsPath: ["data"],
        valueKey: "roleID",
        labelKey: "roleName",
      },
    },
    company_id: {
      type: "select",
      optionsSource: {
        apiUrl: "/system/searchList",
        body: {
          tableName: "company_master",
          list: "company_id,company_name",
          wherec: "company_name",
        },
        rowsPath: ["data"],
        valueKey: "company_id",
        labelKey: "company_name",
      },
    },
    ...default_filter_fields,
  },
  defaultColumns: ["name", "labName", "email", "contactNo", "roleID", "status", "company_id"],
  skipFields: ['default_company', "lab_setting", "gfcmToken", "otp", "country_code", "otp_exp_time", "g_cal_token", "one_drive_access_token", "is_google_sync", "is_one_drive_sync", "ftoken", "isVerified", "photo", "adminID", "latitude", "longitude", "roleOfLab", "password"],
  tableCellConfig: [
    { column_name: "name", type: "person" },
    { column_name: "labName", type: "person" },
    { column_name: "roleID", type: "tag" },
    { column_name: "status", type: "badge", color_field: "status_color" },
  ],
  columnMappings: [
    { is_sys_lab: "System Lab" },
    { isEmailSend: "Verification Email Sent" },
    { contactNo: "Contact No" },
    { whatsappNo: "Whatsapp No" },
    { dateOfBirth: "Date Of Birth" },
    { lastLogin: "Last Login" },
    { company_id: "Company Name" },
    { labName: "Lab Name" },
    { roleID: "Lab Role" },
    { is_approver: "Approval Privileges" },
    { otp: "OTP" },
  ],
  savedFilters: [],
  form: {
    initialValues: {
      adminID: null,
      name: null,
      default_company: null,
      time_zone: "Asia/Kolkata",
      company_id: null,
      is_approver: "no",
      labName: null,
      email: null,
      isEmailSend: "no",
      password: null,
      is_sys_lab: "no",
      roleID: null,
      address: null,
      google_location: null,
      contactNo: null,
      whatsappNo: null,
      dateOfBirth: null,
      created_by: null,
      modified_by: null,
      status: "inactive",
    },
    sections: [
      // `columns` decides the grid and each field controls label/type/required state.
      {
        columns: 3,
        fields: [
          { name: "name", label: "Name", type: "text", required: true, placeholder: "Enter name" },
          { name: "email", label: "Email", type: "email", required: true, placeholder: "Enter email" },
          { name: "dateOfBirth", label: "Date of birth", type: "date", required: true, placeholder: "Birth date" },
        ]
      },
      {
        columns: 3,
        fields: [
          { name: "labName", label: "Lab Name", type: "text", required: true, disabled: true, placeholder: "Enter lab name" },
          { name: "whatsappNo", label: "Whatsapp Number", type: "text", placeholder: "Enter whatsapp number" },
          {
            name: "time_zone",
            label: "Time Zone",
            type: "select",
            options: [
              { value: "Asia/Kolkata", label: "(UTC+05:30) India Standard Time (IST)" },
              { value: "UTC+04:00", label: "(UTC+04:00) Gulf Standard Time (GST)" },
              { value: "UTC+00:00", label: "(UTC+00:00) Greenwich Mean Time (GMT)" },
            ],
          },
        ],
      },
      {
        columns: 3,
        fields: [
          {
            name: "roleID",
            label: "Lab Role",
            type: "smartSelectInput",
            required: true,
            id: "roleID",
            config: {
              apiUrl: "/system/searchList",
              type: "role",
              source: "lab_role_master",
              list: "roleName,roleID",
              check: "roleName",
              preload: true,
              labelKey: "roleName",
              valueKey: "roleID",
              placeholder: "Select Role",
              multi: false
            }
          },
          {
            name: "company_id",
            label: "Company",
            type: "smartSelectInput",
            required: true,
            id: "company_id",
            config: {
              apiUrl: "/system/searchList",
              type: "company",
              source: "company_master",
              list: "company_name,company_id",
              check: "company_name",
              preload: true,
              labelKey: "company_name",
              valueKey: "company_id",
              placeholder: "Select Company",
              multi: false
            }
          },
          {
            name: "is_approver",
            label: "Approval Privileges",
            type: "radio",
            options: [
              { value: "yes", label: "Yes" },
              { value: "no", label: "No" },
            ],
          },
        ]
      },
      {
        columns: 3,
        fields: [
          { name: "google_location", label: "Google Location", type: "text", placeholder: "Enter google location" },
          {
            name: "status",
            label: "Status",
            type: "radio",
            required: true,
            options: [
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ],
          },
          // {
          //   name: "roleID",
          //   label: "Lab Role",
          //   type: "smartSelect",
          //   required: true,
          //   id: "roleID",
          //   config: {
          //     type: 'roles',
          //     valueKey: 'role_id',
          //     source: 'lab_role_master',
          //     statusCheck: true,
          //     getLabel: (item) => `${item.roleName}`,
          //     getValue: (item) => item.roleID,
          //     placeholder: 'Select Role',
          //     list: "roleName,roleID",
          //     allowAddNew: false, preload: false, cache: false, showRecent: false
          //   },
          //   // <SmartSelectInput
          //   //     id="customer" label="" value={defaultFormData?.customer_id}
          //   //     onSelect={(data) => {
          //   //       handleInputChange("customer_id", data)
          //   //     }}
          //   //     onObjectSelect={() => { }}
          //   // config={{
          //   //   type: 'customer', valueKey: 'customer_id', source: 'customer', statusCheck: true,
          //   //   getLabel: (item) => `${item.name}`,
          //   //   getValue: (item) => item.customer_id,
          //   //   placeholder: 'Select Customer',
          //   //   list: "name,customer_id",
          //   //   allowAddNew: true, preload: true, cache: true, showRecent: true
          //   // }}
          //   //   />
          // },
        ],
      },

      {
        columns: 1,
        fields: [
          { name: "address", label: "Address", type: "editor", placeholder: "Enter address", rows: 4 },
        ],
      },
    ],
  },
  validationSchema: z.object({
    name: z.string().nullable().refine((val) => val !== null && val.trim() !== "", {
      message: "Name is required",
    }),
    labName: z.string().nullable().refine((val) => val !== null && val.trim() !== "", {
      message: "Lab Name is required",
    }),
    email: z.string().nullable().refine((val) => val !== null && val.trim() !== "", {
      message: "Email is required",
    }).refine((val) => /\S+@\S+\.\S+/.test(val), {
      message: "Invalid email address",
    }),
    dateOfBirth: z.coerce.date().nullable()
      .refine((val) => val !== null, {
        message: "Date of Birth is required",
      })
      .refine((val) => val && val >= new Date("1900-01-01"), {
        message: "Too old",
      })
      .refine((val) => val && val <= new Date(), {
        message: "Birth date cannot be in the future",
      }),
    roleID: z.any().refine((value) => value !== "" && value !== null && value !== undefined, {
      message: "Role is required",
    }),
    status: z.string()
  })
};

export const labFallbackColumns = [
  ...FIXED_TABLE_COLUMNS,
  ...buildFallbackColumnsFromKeys(labModuleSchema.defaultColumns, {
    columnMappings: labModuleSchema.columnMappings,
    tableCellConfig: labModuleSchema.tableCellConfig,
  }),
];
