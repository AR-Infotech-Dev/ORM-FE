import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { getPackingList } from './packing.service'

const initialState = {
  rows: [],
  pagination: {},
  page: 1,
  tab: 'to_pack',
  loading: false
}

export const fetchPackingOrders = createAsyncThunk(
  'orderPacking/fetchPackingOrders',
  async ({ filterState, page, tab }, { rejectWithValue }) => {
    const res = await getPackingList({ filterState, page, tab })
    if (!res.success)
      return rejectWithValue(res?.message || 'Error while fetching orders')
    return { rows: res.data || [], pagination: res.pagination || {} }
  }
)

const packingSlice = createSlice({
  name: 'orderPacking',
  initialState,
  reducers: {
    setPackingPage (state, action) {
      state.page = action.payload || 1
    },
    setPackingTab (state, action) {
      state.tab = action.payload || 'to_pack'
      state.page = 1
    }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchPackingOrders.pending, state => {
        state.loading = true
      })
      .addCase(fetchPackingOrders.fulfilled, (state, action) => {
        state.loading = false
        state.rows = action.payload.rows
        state.pagination = action.payload.pagination
      })
      .addCase(fetchPackingOrders.rejected, state => {
        state.loading = false
      })
  }
})

export const { setPackingPage, setPackingTab } = packingSlice.actions
export default packingSlice.reducer

export const selectPackingRows = state => state.orderPacking.rows
export const selectPackingPagination = state => state.orderPacking.pagination
export const selectPackingPage = state => state.orderPacking.page
export const selectPackingTab = state => state.orderPacking.tab
export const selectPackingLoading = state => state.orderPacking.loading
