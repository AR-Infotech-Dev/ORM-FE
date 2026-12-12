import { buildFallbackColumnsFromKeys } from "../../../../utils/moduleStructure";
import { z } from "zod";

const FIXED_TABLE_COLUMNS = [
  { key: "select", className: "check-col", checkbox: true, width: 42, minWidth: 42, resizable: false },
  // { key: "favorite", className: "icon-col", width: 42, minWidth: 42, resizable: false },
];
export const ordersModuleSchema = {
  title: "Manager Approval",
  description: "Approve, reject or send back orders raised by your team.",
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
    { column_name: "name", type: "person" },
    // { column_name: "customer_id", type: "person" },
    { column_name: "orderName", type: "person" },
    { column_name: "roleID", type: "tag" },
    { column_name: "order_status", type: "badge", color_field: "order_status_color" },
    // { column_name: "priority", type: "badge", color_field: "priority_color" },
    { column_name: "status", type: "badge", color_field: "status_color" },
  ],
  columnMappings: [
    // { dealer_id: "Dealer Name" },
    { sales_person_id: "Salesman Name" },
    { total_order_qty: "Order Qty " },
    { total_order_value: "Order Value " },
  ],
  savedFilters: [],
  form: {
    initialValues: {
      order_id: null,
      dealer_id: null,
      order_no: "",
      order_date: "",
      subtotal: 0,
      tax_amount: 0,
      total_amount: 0,
      company_id: null,
      order_status: "draft",
      status: "active",

      // order_id: null,
      // order_no: "",
      // company_id: null,
      customer_id: null,
      // brand: "",
      // order_date: "",
      order_month: "",
      order_week: "",
      // sales_person_id: null,
      // expected_delivery_date: "",

      // order_status: "draft",
      // priority: "normal",
      // total_order_qty: 0,
      // total_order_value: 0,
      // currency: "INR",
      // exchange_rate: 1,
      // total_value_in_inr: 0,
      // source: "manual",
      // excel_row_no: null,
      // remarks: null,

      created_by: null,
      created_date: null,
      modified_by: null,
      modified_date: null,

      // status: "active",
    },
    sections: [
      // `columns` decides the grid and each field controls label/type/required state.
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
            // readOnlyWhen: (values) => values.order_status !== "draft",
            // readOnlyWhen: (values) => Boolean(values.order_id),
            config: {
              type: "dealers",
              source: "dealers",
              list: "dealer_id,name,created_date,mobile,email",
              placeholder: "Select Dealer ",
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
      // {
      //   columns: 3,
      //   fields: [
      //     { name: "expected_delivery_date", label: "Expected delivery Date", type: "date", required: true, placeholder: "Expected delivery date", gridSpan: 12 },
      //   ]
      // },
      // {
      //   columns: 3,
      //   fields: [
      //     { name: "order_week", label: "Order Week", type: "date", required: true, placeholder: "Order week", gridSpan: 12 },
      //   ],
      // },
      // {
      //   columns: 3,
      //   fields: [
      //     { name: "order_month", label: "Order Week", type: "date", required: true, placeholder: "Order month", gridSpan: 12 },
      //   ],
      // },
      // {
      //   columns: 3,
      //   fields: [
      //     {
      //       name: "priority",
      //       label: "Order Priority",
      //       type: "smartSelect",
      //       id: "priority",
      //       gridSpan: 12,
      //       config: {
      //         apiUrl: "/system/searchSlugList",
      //         tableName: "categories",
      //         selectFields: "category_id,categoryName,slug",
      //         searchField: "categoryName",
      //         labelKey: "categoryName",
      //         slug: 'order-priority',
      //         isCompanyWise: true,
      //         status: 'active',
      //         valueKey: "slug",
      //         placeholder: "Select Order Priority",
      //         multi: false,
      //       },
      //     },
      //   ],
      // },
      {
        columns: 3,
        fields: [
          {
            name: "order_status",
            label: "Order Status",
            type: "smartSelect",
            id: "order_status",
            gridSpan: 12,
            // readOnlyWhen: (values) => values.order_status !== "draft",
            config: {
              apiUrl: "/system/searchSlugList",
              tableName: "categories",
              selectFields: "category_id,categoryName,slug",
              searchField: "categoryName",
              labelKey: "categoryName",
              slug: 'order-status',
              isCompanyWise: true,
              status: 'active',
              valueKey: "slug",
              placeholder: "Select order status",
              multi: false,
            },
          },
        ],
      },
      // {
      //   columns: 1,
      //   fields: [
      //     {
      //       name: "sales_person_id",
      //       label: "Sales Person",
      //       type: "smartSelectInput",
      //       required: true,
      //       id: "sales_person_id",
      //       gridSpan: 12,
      //       config: {
      //         apiUrl: "/system/searchAssignee",
      //         type: "sales_person_id",
      //         source: "admin",
      //         list: "adminID,name,status",
      //         check: "name",
      //         getValue: (item) => item.adminID,
      //         getLabel: (item) => item.name || "Unnamed Sales Person",
      //         placeholder: "Select SalesPerson",
      //         multi: false
      //       }
      //     },
      //   ]
      // },
      {
        columns: 1,
        fields: [
          { gridSpan: 12, name: "remarks", label: "Remark", type: "textarea", placeholder: "Provide remark about the order...", rows: 1 },
        ]
      },
    ],
  },
  validationSchema: z.object({
    customer_id: z.coerce.number({ required_error: "Customer is required", invalid_type_error: "Customer is required", }).int("Invalid customer").positive("Customer is required"),
    order_date: z.coerce.date().nullable()
      .refine((val) => val !== null, {
        message: "Order date is required",
      })
      .refine((val) => val && val <= new Date(), {
        message: "Order date cannot be in the future",
      }),
    // sales_person_id: z.any().refine((value) => value !== "" && value !== null && value !== undefined, {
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
  preload: true,
  cache: true,
  showRecent: true,
  multi: false,
  statusCheck: true,
  allowAddNew: false,
  customParameters: {},
  getValue: (product) => product.product_id,
  getLabel: (product) => {
    return product.product_name || "Unnamed product";
  },
};
