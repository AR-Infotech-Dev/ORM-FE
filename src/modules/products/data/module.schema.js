import { z } from 'zod'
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

export const productsModuleSchema = {
  title: 'Products',
  description:
    'Manage product names, product types, and descriptions from one place.',
  menu_id: null,
  primaryKey: 'product_id',
  api: {
    list: '/products',
    delete: '/products/delete',
    create: '/products/create',
    tallyStockSync: '/products/tally/stock-sync',
    tallyItemCode: '/products/tally/item-code',
    tallyImport: '/products/tally/import',
    tallyPreview: '/products/tally/preview',
    edit: '/products',
    definitions: '/system/getDefinations',
    definitionsFallback: '/system/getstructure'
  },
  definitionRequest: {
    menuIDField: 'menu_id',
    modelNameField: 'model_name',
    modelName: 'products'
  },
  staticJoined: [],
  tableCellConfig: [
    { column_name: 'product_id' },
    { column_name: 'product_name', type: 'person' },
    { column_name: 'product_type' },
    { column_name: 'product_description' },
    { column_name: 'sku' },
    // { column_name: "category_id" },
    { column_name: 'unit' },
    { column_name: 'sale_price' },
    { column_name: 'tax_rate' },
    { column_name: 'discount' }
  ],
  defaultColumns: [
    'product_id',
    'product_name',
    'product_type',
    'sku',
    'category_id',
    'unit',
    'sale_price',
    'status'
  ],
  skipFields: [
    'company_id',
    'created_by',
    'created_date',
    'modified_by',
    'modified_date'
  ],
  columnMappings: [
    { product_id: 'Product ID' },
    { product_name: 'Product Name' },
    { product_type: 'Product Type' },
    { product_description: 'Description' },
    { sku: 'SKU' },
    // { category_id: "Category" },
    { unit: 'Unit' },
    { sale_price: 'Sale Price' },
    { status: 'Status' }
  ],
  savedFilters: [],
  form: {
    initialValues: {
      product_id: null,
      product_name: null,
      product_type: null,
      product_description: null,
      sku: null,
      unit: null,
      mrp: null,
      track_stock: 'no',
      opening_stock: 0,
      sale_price: null,
      product_images: null,
      tax_rate: null,
      discount: null,
      company_id: null,
      created_by: null,
      created_date: null,
      modified_by: null,
      modified_date: null,
      status: 'active'
    },
    sections: [
      {
        columns: 2,
        fields: [
          {
            name: 'product_name',
            label: 'Product name',
            type: 'text',
            required: true,
            placeholder: 'Enter product name',
            gridSpan: 6
          },
          {
            name: 'product_type',
            label: 'Product type',
            type: 'smartSelectInput',
            required: true,
            id: 'product_type',
            gridSpan: 6,
            config: {
              apiUrl: '/system/searchSlugList',
              tableName: 'categories',
              selectFields: 'category_id,categoryName',
              searchField: 'categoryName',
              slug: 'product-types',
              status: 'active',
              labelKey: 'categoryName',
              valueKey: 'category_id',
              placeholder: 'Select Product Type',
              multi: false
            }
          }
        ]
      },
      {
        columns: 2,
        fields: [
          {
            name: 'unit',
            label: 'Product units',
            type: 'smartSelectInput',
            required: true,
            id: 'product_unit',
            gridSpan: 6,
            readOnlyWhen: values =>
              values.track_stock === 'yes' && values.product_id,
            config: {
              allowAddNew: true,
              apiUrl: '/system/searchSlugList',
              tableName: 'categories',
              selectFields: 'category_id,categoryName',
              searchField: 'categoryName',
              slug: 'product-units',
              status: 'active',
              labelKey: 'categoryName',
              valueKey: 'categoryName',
              placeholder: 'Select Product Unit',
              multi: false
            }
          },
          {
            name: 'sku',
            label: 'SKU',
            type: 'text',
            required: false,
            placeholder: 'Enter SKU',
            gridSpan: 6
          }
        ]
      },
      {
        columns: 2,
        fields: [
          {
            name: 'mrp',
            label: 'MRP',
            type: 'text',
            required: false,
            placeholder: 'Enter mrp',
            gridSpan: 3
          },
          {
            name: 'sale_price',
            label: 'Sale price',
            type: 'text',
            required: false,
            placeholder: 'Enter sale price',
            gridSpan: 3
          },
          {
            name: 'tax_rate',
            label: 'Tax rate',
            type: 'text',
            required: false,
            placeholder: 'Enter tax rate',
            gridSpan: 3
          },
          {
            name: 'discount',
            label: 'Discount',
            type: 'text',
            required: false,
            placeholder: 'Enter discount',
            gridSpan: 3
          }
        ]
      },
      {
        columns: 1,
        fields: [
          {
            name: 'product_description',
            label: 'Description',
            type: 'textarea',
            rows: 8,
            placeholder: 'Enter product description',
            gridSpan: 12
          }
        ]
      },
      {
        columns: 1,
        fields: [
          {
            name: 'track_stock',
            label: 'Track Status',
            type: 'radio',
            options: [
              { value: 'yes', label: 'Yes' },
              { value: 'no', label: 'No' }
            ],
            gridSpan: 4
          },
          {
            name: 'opening_stock',
            label: 'Opening Stock',
            type: 'number',
            min: 0,
            placeholder: 'Enter Opening Stock',
            gridSpan: 3,
            visibleWhen: values =>
              values.track_stock === 'yes' && !values.product_id
          },
          {
            name: 'status',
            label: 'Status',
            gridSpan: 5,
            type: 'radio',
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'In Active' }
            ]
          }
        ]
      },
      {
        columns: 1,
        fields: [
          {
            name: 'product_images',
            label: 'Product Image',
            type: 'file',
            showPreview: true,
            accept: 'image/png,image/jpeg,image/webp',
            multiple: false,
            maxFiles: 1,
            maxSizeMB: 2,
            gridSpan: 12
          }
        ]
      }
    ]
  },
  validationSchema: z.object({
    product_name: z.string().trim().min(1, 'Product/Service name is required'),
    // product_type: z.string().min(1, "Product/Service type is required"),
    product_type: z.coerce.number().min(1, 'Product/Service type is required'),
    unit: z.string().trim().min(1, 'Unit is required'),
    product_description: z.union([z.literal(null), z.string()]).optional(),
    sku: z.union([z.literal(''), z.string()]).optional(),
    mrp: z
      .union([
        z.literal(''),
        z.coerce.number().min(0, 'MRP cannot be negative')
      ])
      .optional(),
    sale_price: z.union([z.literal(''), z.coerce.number()]).optional(),
    tax_rate: z.union([z.literal(''), z.coerce.number()]).optional(),
    discount: z
      .union([
        z.literal(''),
        z.coerce.number().min(0, 'Discount cannot be negative')
      ])
      .optional(),
    track_stock: z.enum(['yes', 'no']).optional(),
    opening_stock: z
      .union([
        z.literal(''),
        z.coerce.number().min(0, 'Opening stock cannot be negative')
      ])
      .optional(),
    status: z.enum(['active', 'inactive']).optional(),
    company_id: z.any().optional()
  })
}

export const productsFallbackColumns = [
  ...FIXED_TABLE_COLUMNS,
  ...buildFallbackColumnsFromKeys(productsModuleSchema.defaultColumns, {
    columnMappings: productsModuleSchema.columnMappings,
    tableCellConfig: productsModuleSchema.tableCellConfig
  })
]
