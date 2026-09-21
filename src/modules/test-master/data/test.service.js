import { makeRequest } from "@/api/httpClient";
import { testModuleSchema } from "@modules/test-master/data/module.schema";

export const getTestList = async ({ filterState, page }) => {
    return await makeRequest(testModuleSchema.api.list, {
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
export const deleteTest = async (selectedRowIds) => {
    return await makeRequest(testModuleSchema.api.delete, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: {
            action: 'delete',
            ids: selectedRowIds,
        },
    });
}
export const getTestDetails = async (lab_test_id) => {
    return await makeRequest(
        `${testModuleSchema.api.edit}/${lab_test_id}`,
        {
            method: "GET",
        }
    );
}
export const saveTest = async ({ mode, lab_test_id, formData }) => {
    const saveUrl = mode === "create" ? testModuleSchema.api.create : `${testModuleSchema.api.edit}/${lab_test_id}`;
    const method = mode === "create" ? "PUT" : "POST";

    return makeRequest(saveUrl, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
    });
};
