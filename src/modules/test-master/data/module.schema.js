import { default_filter_fields } from "@/utils/common";
import { buildFallbackColumnsFromKeys } from "../../../utils/moduleStructure";
import { z } from "zod";



const FIXED_TABLE_COLUMNS = [
  { key: "select", className: "check-col", checkbox: true, width: 42, minWidth: 42, resizable: false },
  // { key: "favorite", className: "icon-col", width: 42, minWidth: 42, resizable: false },
];
export const testModuleSchema = {
  // Copy this object for the next module and update API paths, joined tables,
  // default columns, skip fields, label mappings, and form sections only.
  title: "Test",
 description: "Manage laboratory tests, test categories, sample types, and reporting details.",
  menu_id: 20,
  primaryKey: 'lab_test_id',
  api: {
    list: "/test",
    delete: "/test/delete",
    create: "/test/create",
    edit: "/test",
    definitions: "/system/getDefinations",
    definitionsFallback: "/system/getstructure",
  },
  definitionRequest: {
    menuIDField: "menu_id",
    modelNameField: "model_name",
    modelName: "test",
  },
  filterFieldOptions: {
    ...default_filter_fields,
  },
  defaultColumns: ["test_code", "test_name", "test_category", "sample_type", "reporting_unit", "turnaround_hours", "status", "department"],
  skipFields: [],
  tableCellConfig: [],
  columnMappings: [
    { clinic_id: "Clinic ID" },
    { test_code: "Test Code" },
    { test_name: "Test Name" },
    { test_category: "Test Category" },
    { sample_type: "Sample Type" },
    { reporting_unit: "Reporting Unit" },
    { turnaround_hours: "Turnaround Hours" },
    { preparation_instruction: "Preparation Instruction" },
    { status: "Status" },
    { department: "Department" },
  ],
  savedFilters: [],
  form: {
    initialValues: {
      lab_test_id: null,
      clinic_id: 1,
      test_code: null,
      test_name: null,
      test_category: null,
      sample_type: null,
      reporting_unit: null,
      turnaround_hours: null,
      preparation_instruction: null,
      department_id: null,
      status: "active",
      created_by: null,
      created_date: null,
      modified_by: null,
      modified_date: null,
    },
    sections: [
      // `columns` decides the grid and each field controls label/type/required state.
      {
        columns: 2,
        fields: [
           { name: "department_id", label: "Department", type: "smartselect", required: true, placeholder: "Search department", gridSpan: 6, config: { tableName: "departments", selectFields: "department_id,department_name", searchField: "department_name", labelKey: "department_name", valueKey: "department_id", status: "true", }, },
          { name: "test_name", label: "Test Name", type: "text", required: true, placeholder: "Enter test name", },
         
        ]
      },
      {
        columns: 3,
        fields: [
           { name: "test_code", label: "Test Code", type: "text", required: true, placeholder: "Enter test code", },
          { name: "test_category", label: "Test Category", type: "text", required: true, placeholder: "Enter test category", },
          { name: "sample_type", label: "Sample Type", type: "text", required: true, placeholder: "Enter sample type", },
          
        ]
      },

      {
        columns: 3,
        fields: [
         { name: "reporting_unit", label: "Reporting Unit", type: "text", required: true, placeholder: "Enter reporting unit", },
          { name: "turnaround_hours", label: "Turnaround Hours", type: "text",placeholder: "Enter turnaround hours", },
          {
            name: "status", label: "Status", type: "radio",
            options:
              [{ value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
              ],
          },
        ],
      },
      {
        columns: 1,
        fields: [
          { name: "preparation_instruction", label: "Preparation Instruction", type: "editor", placeholder: "Enter preparation instruction", rows: 4, },
        ],
      },

    ],
  },
  validationSchema: z.object({
  department_id: z.any().refine(
    (value) => value !== "" && value !== null && value !== undefined,
    {
      message: "Department is required",
    }
  ),
 
  test_name: z.string().nullable().refine(
    (val) => val !== null && val.trim() !== "",
    {
      message: "Test Name is required",
    }
  ),

  test_code: z.string().nullable().refine(
    (val) => val !== null && val.trim() !== "",
    {
      message: "Test Code is required",
    }
  ),

  test_category: z.string().nullable().refine(
    (val) => val !== null && val.trim() !== "",
    {
      message: "Test Category is required",
    }
  ),

  sample_type: z.string().nullable().refine(
    (val) => val !== null && val.trim() !== "",
    {
      message: "Sample Type is required",
    }
  ),

  reporting_unit: z.string().nullable().refine(
    (val) => val !== null && val.trim() !== "",
    {
      message: "Reporting Unit is required",
    }
  ),

  status: z.string(),
}),
};

export const testFallbackColumns = [
  ...FIXED_TABLE_COLUMNS,
  ...buildFallbackColumnsFromKeys(testModuleSchema.defaultColumns, {
    columnMappings: testModuleSchema.columnMappings,
    tableCellConfig: testModuleSchema.tableCellConfig,
  }),
];
