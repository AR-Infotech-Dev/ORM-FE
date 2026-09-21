import { makeRequest } from "@/api/httpClient";
import { labModuleSchema } from "@/modules/lab/data/labmodule.schema";

export const getLabList = async ({ filterState, page }) => {
    return await makeRequest(labModuleSchema.api.list, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: {
            status: "active",
            page,
            searchText: filterState.searchText,
            filters: filterState.filters,
            order: filterState.order,
            order_by: filterState.order_by,
        },
    });
}
export const deleteLab = async (selectedRowIds) => {
    return await makeRequest(labModuleSchema.api.delete, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: {
            action: 'delete',
            ids: selectedRowIds,
        },
    });
}
export const getLabDetails = async (labID) => {
    return await makeRequest(
        `${labModuleSchema.api.edit}/${labID}`,
        {
            method: "GET",
        }
    );
}
export const saveLab = async ({ mode, labID, formData }) => {
    const saveUrl = mode === "create" ? labModuleSchema.api.create : `${labModuleSchema.api.edit}/${labID}`;
    const method = mode === "create" ? "PUT" : "POST";

    return makeRequest(saveUrl, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
    });
};
