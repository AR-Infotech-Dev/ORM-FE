import { makeRequest } from '@/api/httpClient'
import { packingModuleSchema } from './module.schema'

const json = { 'Content-Type': 'application/json' }

export const getPackingList = ({ filterState, page, tab }) =>
  makeRequest(packingModuleSchema.api.list, {
    method: 'POST',
    headers: json,
    body: {
      page,
      tab,
      searchText: filterState.searchText,
      filters: filterState.filters,
      order: filterState.order,
      orderBy: filterState.order_by
    }
  })

export const getPackingDetails = orderID =>
  makeRequest(`${packingModuleSchema.api.details}/${orderID}`, {
    method: 'GET'
  })

export const savePackingProgress = ({ orderID, payload }) =>
  makeRequest(`${packingModuleSchema.api.details}/${orderID}/save`, {
    method: 'POST',
    headers: json,
    body: payload
  })

export const markOrderPacked = ({ orderID, payload }) =>
  makeRequest(`${packingModuleSchema.api.details}/${orderID}/pack`, {
    method: 'POST',
    headers: json,
    body: payload
  })
