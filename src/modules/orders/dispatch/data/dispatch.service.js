import { makeRequest } from "@/api/httpClient";

const BASE_URL = "/orders/dispatch";

export const getDispatches = async ({ filterState, page, approvalOnly = false }) => makeRequest(BASE_URL, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: {
    page,
    searchText: filterState.searchText,
    filters: filterState.filters,
    order: filterState.order,
    orderBy: filterState.order_by,
    approvalOnly,
  },
});

export const getReadyOrderForDispatch = async (orderId) => makeRequest(`${BASE_URL}/ready-order/${orderId}`, { method: "GET" });
export const getEligibleDispatchOrders = async (searchText = "") => makeRequest(`${BASE_URL}/eligible-orders`, { method: "POST", headers: { "Content-Type": "application/json" }, body: { searchText } });
export const getDispatchDetails = async (dispatchId) => makeRequest(`${BASE_URL}/${dispatchId}`, { method: "GET" });
export const approveDispatch = async (dispatchId, remarks = "") => makeRequest(`${BASE_URL}/${dispatchId}/approve`, { method: "POST", headers: { "Content-Type": "application/json" }, body: { remarks } });
export const rejectDispatch = async (dispatchId, remarks) => makeRequest(`${BASE_URL}/${dispatchId}/reject`, { method: "POST", headers: { "Content-Type": "application/json" }, body: { remarks } });

export const saveDispatch = async ({ dispatchId, payload }) => makeRequest(dispatchId ? `${BASE_URL}/${dispatchId}` : `${BASE_URL}/create`, {
  method: dispatchId ? "POST" : "PUT",
  headers: { "Content-Type": "application/json" },
  body: payload,
});
