import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getInvoices } from './invoice.service'

const initialState = { rows: [], pagination: {}, page: 1, loading: false }

export const fetchInvoices = createAsyncThunk(
  'invoice/fetchInvoices',
  async ({ filterState, page }, { rejectWithValue }) => {
    const res = await getInvoices({ filterState, page })
    if (!res.success)
      return rejectWithValue(res?.message || 'Error while fetching invoices')
    return { rows: res.data || [], pagination: res.pagination || {} }
  }
)

const invoiceSlice = createSlice({
  name: 'invoice',
  initialState,
  reducers: {
    setInvoicePage (state, action) {
      state.page = action.payload || 1
    }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchInvoices.pending, (state, action) => {
        state.requestId = action.meta.requestId
        state.rows = []
        state.loading = true
      })
      .addCase(fetchInvoices.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.loading = false
        state.rows = action.payload.rows
        state.pagination = action.payload.pagination
      })
      .addCase(fetchInvoices.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return
        state.loading = false
      })
  }
})

export const { setInvoicePage } = invoiceSlice.actions
export default invoiceSlice.reducer

export const selectInvoiceRows = state => state.invoice.rows
export const selectInvoicePagination = state => state.invoice.pagination
export const selectInvoicePage = state => state.invoice.page
export const selectInvoiceLoading = state => state.invoice.loading
