import { makeRequest } from '@/api/httpClient'
import { DealersModuleSchema } from './module.schema'
import { log } from 'handlebars'

export const getDealersList = async ({
  page,
  filterState,
  isRequestList,
  tab
}) => {
  return await makeRequest(DealersModuleSchema.api.list, {
    method: 'POST',
    body: {
      status: 'active',
      page,
      tab,
      type: isRequestList ? 'requests' : 'list',
      searchText: filterState.searchText,
      filters: filterState.filters,
      order: filterState.order,
      order_by: filterState.order_by
    }
  })
}

export const deleteDealer = async selectedRowIds => {
  return await makeRequest(DealersModuleSchema.api.delete, {
    method: 'POST',
    body: {
      action: 'delete',
      ids: selectedRowIds
    }
  })
}

export const getDealerDetails = async dealerId => {
  return await makeRequest(`${DealersModuleSchema.api.edit}/${dealerId}`, {
    method: 'GET'
  })
}
export const syncDealerToTally = async dealerId => {
  return await makeRequest(
    `${DealersModuleSchema.api.list}/sync-to-tally/${dealerId}`,
    {
      method: 'GET'
    }
  )
}

export const saveDealer = async ({ mode, dealerId, payload }) => {
  const saveUrl =
    mode === 'create'
      ? DealersModuleSchema.api.create
      : `${DealersModuleSchema.api.edit}/${dealerId}`
  const method = mode === 'create' ? 'PUT' : 'POST'

  return await makeRequest(saveUrl, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
}
export const authorizeDealer = async ({
  approvalStatus,
  dealerId,
  payload
}) => {
  const saveUrl = `${DealersModuleSchema.api.edit}/${dealerId}/${approvalStatus}`
  const method = 'POST'

  return await makeRequest(saveUrl, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })
}

export const syncDealerGroups = (body = {}) =>
  makeRequest(DealersModuleSchema.api.list + '/tally/groups', {
    method: 'POST',
    body,
    timeout: 90000
  })

export const importTallyDealers = (body = {}) =>
  makeRequest(DealersModuleSchema.api.list + '/tally/import', {
    method: 'POST',
    body,
    timeout: 90000
  })

export const syncDealerCreditLimits = (body = {}) =>
  makeRequest(DealersModuleSchema.api.list + '/tally/credit-limits', {
    method: 'POST',
    body,
    timeout: 90000
  })

export const getDealerLedger = params =>
  makeRequest('/dealers/ledger', { method: 'GET', params, timeout: 60000 })

export const getDealerLedgerPdf = params =>
  makeRequest('/dealers/ledger/pdf', {
    params,
    method: 'GET',
    responseType: 'blob',
    timeout: 60000
  })
