import { makeRequest } from "@/api/httpClient";

export const getAccessMenus = async () => {
  return await makeRequest("/get-menus", {
    method: "POST",
    body: {
      getAll: "Y",
    },
  });
};

export const getIdentityPermissions = async (identity) => {
  return await makeRequest(`/permissions/${identity.id}`, {
    method: "GET",
  });
};

export const saveIdentityPermissions = async ({ identity, permissions }) => {
  return await makeRequest(`/permissions/save/${identity.id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: { permissions },
  });
};
