import { makeRequest } from "@/api/httpClient";

const BASE_URL = "/orders/confirmation";

export const getConfirmationOrders = async ({ page = 1, searchText = "", filters = {}, status = "waiting", orderBy = "created_date", order = "DESC" } = {}) => {
  return makeRequest(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: { page, searchText, filters, status, orderBy, order },
  });
};

export const getConfirmationOrderDetails = async (orderId) => {
  return makeRequest(`${BASE_URL}/${orderId}`, { method: "GET" });
};

export const retryTallyOrder = orderId =>
  makeRequest(`${BASE_URL}/${orderId}/tally-invoice`, { method: "POST", body: {}, timeout: 90000 });

export const confirmOrder = async ({ orderId, remarks = "" }) => {
  return makeRequest(`${BASE_URL}/${orderId}/confirm`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    timeout: 90000,
    body: { remarks },
  });
};

export const holdOrder = async ({ orderId, remarks = "" }) => {
  return makeRequest(`${BASE_URL}/${orderId}/hold`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: { remarks },
  });
};

export const rejectOrder = async ({ orderId, remarks = "" }) => {
  return makeRequest(`${BASE_URL}/${orderId}/reject`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: { remarks },
  });
};

export const sendBackOrder = async ({ orderId, remarks = "" }) => {
  return makeRequest(`${BASE_URL}/${orderId}/send-back`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: { remarks },
  });
};
