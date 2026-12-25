import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { deleteOrderBookings, getOrderBookings } from './booking.service'

const initialState = {
  rows: [],
  pagination: {},
  page: 1,
  tab: 'confirmed',
  loading: false,
  deleting: false,
  selectedRowIds: []
}

export const fetchOrderBookings = createAsyncThunk(
  'orderBooking/fetchOrderBookings',
  async ({ filterState, page, tab }, { rejectWithValue }) => {
    const res = await getOrderBookings({ filterState, page, tab })
    if (!res.success)
      return rejectWithValue(
        res?.message || 'Error while fetching order bookings'
      )
    return { rows: res.data || [], pagination: res.pagination || {} }
  }
)

export const deleteOrderBookingRows = createAsyncThunk(
  'orderBooking/deleteOrderBookingRows',
  async (selectedRowIds, { rejectWithValue }) => {
    const res = await deleteOrderBookings(selectedRowIds)
    if (!res.success)
      return rejectWithValue(
        res?.message || 'Error while deleting order bookings'
      )
    return {
      message: res?.message || 'Orders deleted successfully',
      deletedIds: selectedRowIds
    }
  }
)

const orderBookingSlice = createSlice({
  name: 'orderBooking',
  initialState,
  reducers: {
    setOrderBookingPage (state, action) {
      state.page = action.payload || 1
    },
    setOrderBookingTab (state, action) {
      state.tab = action.payload || 'confirmed'
      state.selectedRowIds = []
      state.page = 1
    },
    setOrderBookingSelection (state, action) {
      state.selectedRowIds = Array.isArray(action.payload) ? action.payload : []
    },
    clearOrderBookingSelection (state) {
      state.selectedRowIds = []
    }
  },
  extraReducers: builder => {
    builder
      .addCase(fetchOrderBookings.pending, state => {
        state.loading = true
      })
      .addCase(fetchOrderBookings.fulfilled, (state, action) => {
        state.loading = false
        state.rows = action.payload.rows
        state.pagination = action.payload.pagination
        state.selectedRowIds = []
      })
      .addCase(fetchOrderBookings.rejected, state => {
        state.loading = false
      })
      .addCase(deleteOrderBookingRows.pending, state => {
        state.deleting = true
      })
      .addCase(deleteOrderBookingRows.fulfilled, (state, action) => {
        state.deleting = false
        state.selectedRowIds = []
        const deletedIds = action.payload.deletedIds || []
        state.rows = state.rows.filter(
          row => !deletedIds.includes(row.order_id)
        )
      })
      .addCase(deleteOrderBookingRows.rejected, state => {
        state.deleting = false
      })
  }
})

export const {
  setOrderBookingPage,
  setOrderBookingTab,
  setOrderBookingSelection,
  clearOrderBookingSelection
} = orderBookingSlice.actions

export default orderBookingSlice.reducer

export const selectOrderBookingRows = state => state.orderBooking.rows
export const selectOrderBookingPagination = state =>
  state.orderBooking.pagination
export const selectOrderBookingPage = state => state.orderBooking.page
export const selectOrderBookingTab = state => state.orderBooking.tab
export const selectOrderBookingLoading = state => state.orderBooking.loading
export const selectOrderBookingDeleting = state => state.orderBooking.deleting
export const selectOrderBookingSelectedRowIds = state =>
  state.orderBooking.selectedRowIds
