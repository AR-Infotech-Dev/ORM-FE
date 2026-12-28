import { toast } from 'react-toastify'
import { useAppDispatch, useAppSelector } from '@store/hooks'
import {
  fetchInvoices,
  selectInvoiceLoading,
  selectInvoicePage,
  selectInvoicePagination,
  setInvoicePage
} from '../data/invoice.slice'

export const useInvoiceModule = ({ filterState }) => {
  const dispatch = useAppDispatch()
  const pagination = useAppSelector(selectInvoicePagination)
  const loading = useAppSelector(selectInvoiceLoading)
  const page = useAppSelector(selectInvoicePage)

  const getInvoiceList = async () => {
    const action = await dispatch(fetchInvoices({ filterState, page }))
    if (fetchInvoices.rejected.match(action))
      toast.error(action.payload || 'Error while fetching invoices')
  }

  const handlePageChange = pageNumber => dispatch(setInvoicePage(pageNumber))

  return { pagination, page, loading, getInvoiceList, handlePageChange }
}
