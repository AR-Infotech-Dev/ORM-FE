import { ordersModuleSchema } from '../data/module.schema'

export const normalizeOrderData = (selectedOrder = {}) => ({
  ...ordersModuleSchema.form.initialValues,
  ...selectedOrder,
  orderName: selectedOrder?.orderName || selectedOrder?.order_name || '',
  contactNo: selectedOrder?.contactNo || selectedOrder?.contactno || '',
  whatsappNo: selectedOrder?.whatsappNo || selectedOrder?.whatsappno || '',
  roleID:
    selectedOrder?.roleID ||
    selectedOrder?.roleid ||
    selectedOrder?.roleId ||
    '',
  default_company:
    selectedOrder?.default_company || selectedOrder?.company_id || '',
  is_approver: selectedOrder?.is_approver || 'no',
  time_zone: selectedOrder?.time_zone || 'Asia/Kolkata',
  google_location: selectedOrder?.google_location || '',
  address: selectedOrder?.address || '',
  status: selectedOrder?.status || 'active',
  totalQty: Number(selectedOrder?.totalQty ?? selectedOrder?.total_qty ?? 0),
  dateOfBirth: selectedOrder?.dateOfBirth
    ? new Date(selectedOrder.dateOfBirth).toISOString().split('T')[0]
    : '',
  credit: selectedOrder.credit
})
