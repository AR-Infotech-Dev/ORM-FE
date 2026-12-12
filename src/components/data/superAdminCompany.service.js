import { makeRequest } from "@/api/httpClient";

export const getSuperAdminCompanies = () => makeRequest("/companies/switcher-options", {
  method: "GET",
});

export const selectSuperAdminCompany = (companyId) => makeRequest("/companies/select-active-company", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: { company_id: Number(companyId) },
});
