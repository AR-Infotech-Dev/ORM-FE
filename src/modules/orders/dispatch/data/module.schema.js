import { buildFallbackColumnsFromKeys } from "../../../../utils/moduleStructure";
import { z } from "zod";

const FIXED_TABLE_COLUMNS = [
  { key: "select", className: "check-col", checkbox: true, width: 42, minWidth: 42, resizable: false },
  // { key: "favorite", className: "icon-col", width: 42, minWidth: 42, resizable: false },
];
export const ordersModuleSchema = {
  title: "Dispatch",
  description: "View and track dispatch entries created from ready stock.",
  table: "dispatches",
  menu_id: 20,
  primaryKey: 'order_id',
  api: {
    list: "/orders/dispatch"
  },
  definitionRequest: {
    menuIDField: "menu_id",
    modelNameField: "model_name",
    modelName: "order",
  },
  staticJoined: [],
  defaultColumns: ["dispatch_no", "dealer_name", "dispatch_date", "total_items", "total_dispatch_qty", "transporter_name", "vehicle_no", "invoice_no", "dispatch_status"],
  skipFields: ["created_by", "created_date", "order_id", "customer_id", "modified_by", "modified_date", "status", "remarks"],
  tableCellConfig: [
    { key: "customer_id", type: "person" },
    { key: "dispatch_status", type: "badge", colorField: "dispatch_status_color" },
  ],
  columnMappings: [
    { dispatch_no: "Dispatch No" },
    { customer_id: "Customer" },
    { dispatch_date: "Dispatch Date" },
    { total_items: "Items" },
    { total_dispatch_qty: "Dispatch Qty" },
    { transporter_name: "Transporter" },
    { vehicle_no: "Vehicle No" },
    { invoice_no: "Invoice No" },
    { dispatch_status: "Dispatch Status" },
  ],
  savedFilters: [],
  form: {
    initialValues: {
      order_id: null,
      customer_id: null,
      dispatch_no: "",
      dispatch_date: "",
      dispatch_status: "dispatched",
      vehicle_no: "",
      transporter_name: "",
      driver_name: "",
      driver_mobile: "",
      invoice_no: "",
    },
    sections: [
      {
        key: "dispatch-transport-details",
        columns: 3,
        fields: [
          { name: "dispatch_date", label: "Dispatch Date", type: "date", required: true, gridSpan: 4, inputClassName: "!focus:ring-0 !focus:border-gray-300" },
          { name: "vehicle_no", label: "Vehicle No.", type: "text", placeholder: "MH 12 AB 1234", gridSpan: 4, inputClassName: "uppercase !focus:ring-0 !focus:border-gray-300" },
          { name: "transporter_name", label: "Transporter", type: "text", placeholder: "e.g. ABC Logistics", gridSpan: 4, inputClassName: "!focus:ring-0 !focus:border-gray-300" },
        ],
      },
      {
        key: "dispatch-transport-details",
        columns: 3,
        fields: [
          { name: "driver_name", label: "Driver Name", type: "text", placeholder: "Driver full name", gridSpan: 4, inputClassName: "!focus:ring-0 !focus:border-gray-300" },
          { name: "driver_mobile", label: "Driver Mobile", type: "tel", placeholder: "10-digit mobile no.", gridSpan: 4, inputMode: "numeric", maxLength: 10, inputClassName: "!focus:ring-0 !focus:border-gray-300" },
          { name: "invoice_no", label: "Invoice No.", type: "text", placeholder: "Invoice reference", gridSpan: 4, inputClassName: "!focus:ring-0 !focus:border-gray-300" },
        ],
      },
    ],
  },
  validationSchema: z.object({
    dispatch_date: z.string().min(1, "Dispatch date is required"),
    vehicle_no: z.string().trim().max(50, "Vehicle number must be 50 characters or less").optional().or(z.literal("")),
    transporter_name: z.string().trim().max(150, "Transporter name must be 150 characters or less").optional().or(z.literal("")),
    driver_name: z.string().trim().max(100, "Driver name must be 100 characters or less").optional().or(z.literal("")),
    driver_mobile: z.string().regex(/^$|^\d{10}$/, "Enter a valid 10-digit driver mobile number"),
    invoice_no: z.string().trim().max(100, "Invoice number must be 100 characters or less").optional().or(z.literal("")),
  })
};

export const ordersFallbackColumns = [
  ...FIXED_TABLE_COLUMNS,
  ...buildFallbackColumnsFromKeys(ordersModuleSchema.defaultColumns, {
    columnMappings: ordersModuleSchema.columnMappings,
    tableCellConfig: ordersModuleSchema.tableCellConfig,
  }),
];

