import { useCallback, useEffect, useMemo, useState } from 'react'
import { emptyDealerData } from '../data/module.schema'
import { getDashboard } from '../data/dashboard.service'
import {
  IndianRupee,
  ShoppingCart,
  Clock3,
  ReceiptText,
  CreditCard
} from 'lucide-react'
const stats = [
  {
    title: 'Outstanding Balance',
    value: '₹16,735',
    change: 'Dr',
    subtitle: 'Current ledger balance',
    icon: IndianRupee,
    iconClass: 'text-blue-600 bg-blue-50',
    chartColor: '#3B82F6',
    series: [9200, 10400, 9800, 12100, 13655, 15100, 16735]
  },
  {
    title: 'Available Credit',
    value: '₹8,265',
    change: 'Available',
    subtitle: 'From ₹25,000 limit',
    icon: CreditCard,
    iconClass: 'text-violet-600 bg-violet-50',
    chartColor: '#7C3AED',
    series: [15800, 14600, 15200, 12900, 11345, 9900, 8265]
  },
  {
    title: 'Total Orders',
    value: '24',
    change: '+12%',
    subtitle: 'vs last month',
    icon: ShoppingCart,
    iconClass: 'text-emerald-600 bg-emerald-50',
    chartColor: '#12B76A',
    series: [12, 18, 14, 22, 19, 24, 21]
  },
  {
    title: 'Pending Orders',
    value: '6',
    change: '25% of total',
    subtitle: '',
    icon: Clock3,
    iconClass: 'text-orange-600 bg-orange-50',
    chartColor: '#F79009',
    series: [4, 5, 3, 7, 5, 8, 6]
  },
  {
    title: 'Total Invoices',
    value: '6',
    change: '₹16,735',
    subtitle: 'This month',
    icon: ReceiptText,
    iconClass: 'text-rose-600 bg-rose-50',
    chartColor: '#F43F5E',
    series: [2, 3, 1, 4, 3, 5, 6]
  }
]

const recent_orders = [
  {
    orderNo: 'SO-2026-0012',
    dealer: 'Shree Medical Store',
    value: '₹ 18,500',
    status: 'Approved',
    date: '15 Jul 2026'
  },
  {
    orderNo: 'SO-2026-0012',
    dealer: 'Shree Medical Store',
    value: '₹ 18,500',
    status: 'Approved',
    date: '15 Jul 2026'
  },
  {
    orderNo: 'SO-2026-0012',
    dealer: 'Shree Medical Store',
    value: '₹ 18,500',
    status: 'Approved',
    date: '15 Jul 2026'
  },
  {
    orderNo: 'SO-2026-0012',
    dealer: 'Shree Medical Store',
    value: '₹ 18,500',
    status: 'Approved',
    date: '15 Jul 2026'
  },
  {
    orderNo: 'SO-2026-0012',
    dealer: 'Shree Medical Store',
    value: '₹ 18,500',
    status: 'Approved',
    date: '15 Jul 2026'
  },
  {
    orderNo: 'SO-2026-0012',
    dealer: 'Shree Medical Store',
    value: '₹ 18,500',
    status: 'Approved',
    date: '15 Jul 2026'
  },
  {
    orderNo: 'SO-2026-0011',
    dealer: 'Patil Medicals',
    value: '₹ 24,000',
    status: 'Pending',
    date: '14 Jul 2026'
  },
  {
    orderNo: 'SO-2026-0010',
    dealer: 'Sai Trading',
    value: '₹ 12,000',
    status: 'Approved',
    date: '14 Jul 2026'
  },
  {
    orderNo: 'SO-2026-0009',
    dealer: 'Matoshree Pharma',
    value: '₹ 32,000',
    status: 'In Process',
    date: '13 Jul 2026'
  },
  {
    orderNo: 'SO-2026-0008',
    dealer: 'New Life Medical',
    value: '₹ 9,500',
    status: 'Delivered',
    date: '12 Jul 2026'
  }
]

const statusClasses = {
  Approved: 'bg-emerald-50 text-emerald-600',
  Pending: 'bg-amber-50 text-amber-600',
  In_Process: 'bg-blue-50 text-blue-600',
  Delivered: 'bg-violet-50 text-violet-600'
}
export const useDealerDashboard = () => {
  const [dashboardData, setDashboardData] = useState(emptyDealerData)
  const [loadingDashboard, setLoadingDashboard] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  const loadDashboard = useCallback(async () => {
    try {
      setLoadingDashboard(true)
      setDashboardError('')
      const res = await getDashboard()
      if (res?.success) {
        setDashboardData(res.data || emptyDealerData)
      } else {
        setDashboardData(emptyDealerData)
        setDashboardError(res?.message || 'Unable to load dashboard')
      }
    } catch (error) {
      setDashboardData(emptyDealerData)
      setDashboardError(error?.message || 'Unable to load dashboard')
    } finally {
      setLoadingDashboard(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const dashboard = useMemo(() => dashboardData, [dashboardData])

  return {
    stats,
    recent_orders,
    statusClasses,
    dashboardData,
    dashboard,
    loadingDashboard,
    dashboardError,
    loadDashboard
  }
}
