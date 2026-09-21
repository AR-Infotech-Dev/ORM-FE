import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { deleteLab, getLabList } from "./lab.service";

const initialState = {
    rows: [],           // -> list
    pagination: {},     // -> API pagination info
    page: 1,            // -> current page
    loading: false,     // -> lab fetch चालू आहे का
    deleting: false,    // -> delete चालू आहे का
    selectedRowIds: [], // -> selected Lab ids
    error: "",          // -> API error message
}

export const fetchlab = createAsyncThunk(
    "lab/fetchlab",
    async ({ filterState, page }, { rejectWithValue }) => {
        const res = await getLabList({ filterState, page });

        if (!res.success) {
            return rejectWithValue(res?.message || "Error while fetching lab");
        }

        return {
            rows: res.data || [],
            pagination: res.pagination || {},
        };
    }
);
export const deletelab = createAsyncThunk(
    "lab/deletelab",
    async (selectedRowIds, { rejectWithValue }) => {
        const res = await deleteLab(selectedRowIds);

        if (!res.success) {
            return rejectWithValue(res?.message || "Error while deleting lab");
        }

        return {
            message: res?.message || "lab deleted successfully",
            deletedIds: selectedRowIds,
        };
    }
);

const labSlice = createSlice({
    name: "lab",
    initialState,
    reducers: {
        setlabPage(state, action) {
            state.page = action.payload || 1;
        },
        setlabRows(state, action) {
            state.rows = action.payload || [];
        },
        setlabLoading(state, action) {
            state.loading = action.payload;
        },
        setlabDeleting(state, action) {
            state.deleting = action.payload;
        },
        setlabPagination(state, action) {
            state.pagination = action.payload;
        },
        setlabSelection(state, action) {
            state.selectedRowIds = Array.isArray(action.payload) ? action.payload : [];
        },
        clearlabSelection(state) {
            state.selectedRowIds = [];
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchlab.pending, (state) => {
                state.loading = true;
                state.error = "";
            })
            .addCase(fetchlab.fulfilled, (state, action) => {
                state.loading = false;
                state.rows = action.payload.rows;
                state.pagination = action.payload.pagination;
                state.selectedRowIds = [];
            })
            .addCase(fetchlab.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Error while fetching lab";
            })
            .addCase(deletelab.pending, (state) => {
                state.deleting = true;
                state.error = "";
            })
            .addCase(deletelab.fulfilled, (state, action) => {
                state.deleting = false;
                state.selectedRowIds = [];
            })
            .addCase(deletelab.rejected, (state, action) => {
                state.deleting = false;
                state.error = action.payload || "Error while deleting lab";
            });
    }
});

export const {
    setlabPage,
    setlabRows,
    setlabLoading,
    setlabDeleting,
    setlabPagination,
    setlabSelection,
    clearlabSelection,
} = labSlice.actions;

export default labSlice.reducer;

export const selectlabRows = (state) => state.lab.rows;
export const selectlabPagination = (state) => state.lab.pagination;
export const selectlabPage = (state) => state.lab.page;
export const selectlabLoading = (state) => state.lab.loading;
export const selectlabDeleting = (state) => state.lab.deleting;
export const selectlabSelectedRowIds = (state) => state.lab.selectedRowIds;
export const selectlabError = (state) => state.lab.error;