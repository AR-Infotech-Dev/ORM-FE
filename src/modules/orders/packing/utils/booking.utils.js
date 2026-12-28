import { ordersModuleSchema } from '../data/module.schema'

export const normalizeOrderData = (order = {}) => ({
  ...ordersModuleSchema.form.initialValues,
  ...order
})
