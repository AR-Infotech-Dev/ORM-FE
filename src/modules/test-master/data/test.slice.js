import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { deleteTest as deleteTestApi, getTestList } from "./test.service";

const initialState = {
    rows: [],           // -> list
    pagination: {},     // -> API pagination info
    page: 1,            // -> current page
    loading: false,     // -> test fetch चालू आहे का
    deleting: false,    // -> delete चालू आहे का
    selectedRowIds: [], // -> selected test ids
    error: "",          // -> API error message
}

export const fetchTest = createAsyncThunk(
    "test/fetchTest",
    async ({ filterState, page }, { rejectWithValue }) => {
        const res = await getTestList({ filterState, page });

        if (!res.success) {
            return rejectWithValue(res?.message || "Error while fetching test");
        }

        // return {
        //     rows: res.data || [],
        //     pagination: res.pagination || {},
        // };
         return {
    rows: res.data?.data || [],
    pagination: res.data?.pagination || {},
};
    }
);
export const deleteTest = createAsyncThunk(
    "test/deleteTest",
    async (selectedRowIds, { rejectWithValue }) => {
        const res = await deleteTestApi(selectedRowIds);

        if (!res.success) {
            return rejectWithValue(res?.message || "Error while deleting test");
        }

        return {
            message: res?.message || "Test deleted successfully",
            deletedIds: selectedRowIds,
        };
    }
);

const testSlice = createSlice({
    name: "test",
    initialState,
    reducers: {
        setTestPage(state, action) {
            state.page = action.payload || 1;
        },
        setTestRows(state, action) {
            state.rows = action.payload || [];
        },
        setTestLoading(state, action) {
            state.loading = action.payload;
        },
        setTestDeleting(state, action) {
            state.deleting = action.payload;
        },
        setTestPagination(state, action) {
            state.pagination = action.payload;
        },
        setTestSelection(state, action) {
            state.selectedRowIds = Array.isArray(action.payload) ? action.payload : [];
        },
        clearTestSelection(state) {
            state.selectedRowIds = [];
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTest.pending, (state) => {
                state.loading = true;
                state.error = "";
            })
            .addCase(fetchTest.fulfilled, (state, action) => {
                state.loading = false;
                state.rows = action.payload.rows;
                state.pagination = action.payload.pagination;
                state.selectedRowIds = [];
            })
            .addCase(fetchTest.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Error while fetching test";
            })
            .addCase(deleteTest.pending, (state) => {
                state.deleting = true;
                state.error = "";
            })
            .addCase(deleteTest.fulfilled, (state, action) => {
                state.deleting = false;
                state.selectedRowIds = [];
            })
            .addCase(deleteTest.rejected, (state, action) => {
                state.deleting = false;
                state.error = action.payload || "Error while deleting test";
            });
    }
});

export const {
    setTestPage,
    setTestRows,
    setTestLoading,
    setTestDeleting,
    setTestPagination,
    setTestSelection,
    clearTestSelection,
} = testSlice.actions;

export default testSlice.reducer;

export const selectTestRows = (state) => state.test.rows;
export const selectTestPagination = (state) => state.test.pagination;
export const selectTestPage = (state) => state.test.page;
export const selectTestLoading = (state) => state.test.loading;
export const selectTestDeleting = (state) => state.test.deleting;
export const selectTestSelectedRowIds = (state) => state.test.selectedRowIds;
export const selectTestError = (state) => state.test.error;