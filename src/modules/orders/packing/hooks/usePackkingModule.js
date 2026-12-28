import { toast } from 'react-toastify'
import { useAppDispatch, useAppSelector } from '@store/hooks'
import {
  fetchPackingOrders,
  selectPackingLoading,
  selectPackingPage,
  selectPackingPagination,
  selectPackingTab,
  setPackingPage,
  setPackingTab
} from '../data/packing.slice'

export const usePackingModule = ({ filterState }) => {
  const dispatch = useAppDispatch()
  const pagination = useAppSelector(selectPackingPagination)
  const loading = useAppSelector(selectPackingLoading)
  const page = useAppSelector(selectPackingPage)
  const tab = useAppSelector(selectPackingTab)

  const getPackingOrders = async () => {
    const action = await dispatch(
      fetchPackingOrders({ filterState, page, tab })
    )
    if (fetchPackingOrders.rejected.match(action)) {
      toast.error(action.payload || 'Error while fetching orders')
    }
  }

  const handlePageChange = pageNumber => dispatch(setPackingPage(pageNumber))
  const handleTabChange = key => dispatch(setPackingTab(key))

  return {
    pagination,
    page,
    tab,
    loading,
    getPackingOrders,
    handlePageChange,
    handleTabChange
  }
}
