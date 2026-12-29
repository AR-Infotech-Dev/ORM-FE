import { useCallback, useEffect, useState } from 'react'
import { getDashboard } from '../data/dashboard.service'
import {
  IndianRupee,
  ShoppingCart,
  Clock3,
  ReceiptText,
  CreditCard
} from 'lucide-react'
import { getRandomSeries } from '../utils/dashboard.utils'
import { money, statusClasses, formatRecentOrders } from '../utils/recentOrders'

function getStats (data, sales) {
  return [
    {
      title: 'Outstanding Balance',
      value: money(Math.abs(data.outstanding)),
      change: data.outstanding < 0 ? 'Cr' : 'Dr',
      subtitle: 'Current ledger balance',
      icon: IndianRupee,
      iconClass: 'text-blue-600 bg-blue-50',
      series: getRandomSeries(),
      chartColor: '#2563EB'
    },
    {
      title: 'Available Credit',
      value: money(data.available_credit),
      subtitle: 'Limit ' + money(data.credit_limit),
      icon: CreditCard,
      iconClass: 'text-violet-600 bg-violet-50',
      series: getRandomSeries(),
      chartColor: '#7C3AED'
    },
    {
      title: 'Total Orders',
      value: data.total_orders,
      subtitle: 'All time',
      icon: ShoppingCart,
      iconClass: 'text-emerald-600 bg-emerald-50',
      series: getRandomSeries(),
      chartColor: '#059669'
    },
    {
      title: 'Pending Orders',
      value: data.pending_orders,
      subtitle: 'Awaiting approval',
      icon: Clock3,
      iconClass: 'text-orange-600 bg-orange-50',
      series: getRandomSeries(),
      chartColor: '#EA580C'
    },
    {
      title: 'Total Invoices',
      value: data.monthly_invoices,
      change: sales,
      subtitle: 'This month',
      icon: ReceiptText,
      iconClass: 'text-rose-600 bg-rose-50',
      series: getRandomSeries(),
      chartColor: '#e11d47f9'
    }
  ]
}

export const useDealerDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null)
  const [loadingDashboard, setLoadingDashboard] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  const loadDashboard = useCallback(async () => {
    try {
      setLoadingDashboard(true)
      setDashboardError('')
      const res = await getDashboard()
      if (res?.success && res.data?.scope === 'dealer') {
        setDashboardData(res.data || null)
      } else {
        setDashboardData(null)
        setDashboardError(res?.message || 'Unable to load dashboard')
      }
    } catch (error) {
      setDashboardData(null)
      setDashboardError(error?.message || 'Unable to load dashboard')
    } finally {
      setLoadingDashboard(false)
    }
  }, [])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const weeklySales = dashboardData?.weekly_sales || []
  const frequentProducts = dashboardData?.frequently_ordered || []
  const sales = money(weeklySales.reduce((sum, amount) => sum + amount, 0))
  const recent_orders = formatRecentOrders(dashboardData?.recent_orders)

  return {
    credit: dashboardData,
    statusCounts: dashboardData?.order_status_counts,
    latestOrder: dashboardData?.recent_orders?.[0],
    salesman: dashboardData?.salesman,
    stats: dashboardData ? getStats(dashboardData, sales) : [],
    recent_orders,
    frequentProducts,
    newProducts: dashboardData?.new_products || [],
    statusClasses,
    sales,
    weeklySales,
    monthlyOrders: dashboardData?.monthly_orders,
    loadingDashboard,
    dashboardError,
    loadDashboard
  }
}
