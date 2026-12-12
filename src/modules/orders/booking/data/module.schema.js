import { buildFallbackColumnsFromKeys } from "@utils/moduleStructure";
import { readonly, z } from "zod";
import { getTodayDate } from "../utils/booking.utils";

const FIXED_TABLE_COLUMNS = [
  { key: "select", className: "check-col", checkbox: true, width: 42, minWidth: 42, resizable: false },
];

export const ordersModuleSchema = {
  title: "Order Bookings",
  description: "Manage orders here.",
  menu_id: 20,
  primaryKey: 'order_id',
  api: {
    list: "/orders",
    delete: "/orders/delete",
    create: "/orders/create",
    edit: "/orders",
    definitions: "/system/getDefinations",
    definitionsFallback: "/system/getstructure",
  },
  definitionRequest: {
    menuIDField: "menu_id",
    modelNameField: "model_name",
    modelName: "order",
  },
  staticJoined: [
    {
      field: "roleID",
      fieldtype: "joined",
      joinedTable: "order_role_master",
      select: "roleID,roleName",
      primaryKey: "roleID",
      labelKey: "roleName",
      slug: "",
      options: [],
    },
    {
      field: "default_company",
      fieldtype: "company",
      joinedTable: "company_master",
      select: "company_id,company_name",
      primaryKey: "company_id",
      labelKey: "company_name",
      slug: "",
      options: [],
    },
  ],
  defaultColumns: ['order_id', 'order_no', 'order_status', 'dealer_name', 'sales_person', 'order_date', 'subtotal', 'tax_amount', 'total_amount', 'created_by'],
  skipFields: [],
  tableCellConfig: [
    { column_name: "dealer_name", type: "person" },
    { column_name: "order_status", type: "badge", color_field: "order_status_color" },
    { column_name: "status", type: "badge", color_field: "status_color" },
  ],
  columnMappings: [
    // { otp: "OTP" },
  ],
  savedFilters: [],
  form: {
    initialValues: {
      order_id: null,
      dealer_id: null,
      sales_person: null,
      order_date: null,
      billing_address: "",
      delivery_address: "",
      payment_term: "",
      priority: "normal",
      order_no: "",
      order_date: new Date().toISOString().split("T")[0],
      expected_delivery_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      subtotal: 0,
      tax_amount: 0,
      total_amount: 0,
      company_id: null,
      created_by: null,
      created_date: null,
      modified_by: null,
      modified_date: null,
      order_status: "draft",
      status: "active",
    },
    sections: [
      {
        columns: 3,
        fields: [
          {
            name: "dealer_id",
            label: "Dealer Name",
            type: "smartSelectInput",
            required: true,
            id: "dealer_id",
            gridSpan: 12,
            readOnlyWhen: (values) => values.order_status !== "draft",
            config: {
              type: "dealers",
              source: "dealers",
              list: "dealer_id,name,created_date,mobile,email,address",
              placeholder: "Select Dealer ",
              statusCheck: true,
              isCompanyWise: true,
              allowAddNew: true,
              multi: false,
              getValue: (item) => item.dealer_id,
              getLabel: (item) => item.name,
              placeholder: "Select Dealer",
              multi: false,
            },
          },
        ]
      },
      {
        columns: 3,
        fields: [
          { name: "order_date", label: "Order Date", type: "date", required: true, placeholder: "Order date", gridSpan: 12 },
        ]
      },
      {
        columns: 3,
        fields: [
          { name: "expected_delivery_date", label: "Expected Delivery Date", type: "date", required: true, gridSpan: 12 },
        ]
      },
      {
        columns: 3,
        fields: [
          { name: "billing_address", label: "Billing Address", type: "textarea", required: true, gridSpan: 12, rows: 2, placeholder: "Auto-filled from dealer address", gridSpan: 12 },
        ]
      },
      {
        columns: 3,
        fields: [
          { name: "delivery_address", label: "Delivery Address", type: "textarea", required: true, gridSpan: 12, rows: 2, placeholder: "Auto-filled from dealer address", gridSpan: 12 },
        ]
      },
      {
        columns: 3,
        fields: [
          { name: "payment_term", label: "Payment Term", type: "text", required: true, gridSpan: 12, placeholder: "e.g. 30 Days" },
        ]
      },
      {
        columns: 3,
        fields: [
          { name: "priority", label: "Priority", type: "select", required: true, gridSpan: 12, options: [{ value: "normal", label: "Normal" }, { value: "high", label: "High" }, { value: "urgent", label: "Urgent" }] },
        ],
      },
      {
        columns: 1,
        fields: [
          { gridSpan: 12, name: "remarks", label: "Remark", type: "textarea", placeholder: "Provide remark about the order...", rows: 4 },
        ]
      },
    ],
  },
  validationSchema: z.object({
    dealer_id: z.coerce.number({ required_error: "Dealer is required", invalid_type_error: "Dealer is required", }).int("Invalid Dealer").positive("Dealer is required"),
    order_date: z.coerce.date().nullable()
      .refine((val) => val !== null, {
        message: "Order date is required",
      })
      .refine((val) => val && val <= new Date(), {
        message: "Order date cannot be in the future",
      }),
    expected_delivery_date: z.coerce.date().nullable().refine((val) => val !== null, { message: "Expected delivery date is required" }),
    priority: z.enum(["normal", "high", "urgent"]),
    billing_address: z.string().trim().min(1, "Billing address is required"),
    delivery_address: z.string().trim().min(1, "Delivery address is required"),
    payment_term: z.string().trim().min(1, "Payment term is required"),
    // adminID: z.any().refine((value) => value !== "" && value !== null && value !== undefined, {
    //   message: "Role is required",
    // }),
  })
};

export const ordersFallbackColumns = [
  ...FIXED_TABLE_COLUMNS,
  ...buildFallbackColumnsFromKeys(ordersModuleSchema.defaultColumns, {
    columnMappings: ordersModuleSchema.columnMappings,
    tableCellConfig: ordersModuleSchema.tableCellConfig,
  }),
];
export const productSmartSelectConfig = {
  type: "product",
  source: "products",
  label: "product",
  placeholder: "Select products",
  apiUrl: "",
  check: "product_name",
  list: "product_id,product_name,unit,sale_price,tax_rate",
  preload: false,
  cache: true,
  showRecent: true,
  multi: false,
  statusCheck: true,
  isCompanyWise: true,
  allowAddNew: false,
  customParameters: {},
  getValue: (product) => product.product_id,
  getLabel: (product) => {
    return product.product_name || "Unnamed product";
  },
};
