import { ShoppingCart, Wallet, Target, Receipt } from 'lucide-react'
import Stats from './Stats'
import { money, monthlySales, pendingTotal } from '../../utils/salesman.utils'

function change (series) {
  const diff = series.at(-1) - series.at(-2)
  if (!diff) return 'Same as yesterday'
  return (diff > 0 ? '+' : '') + diff.toLocaleString('en-IN') + ' vs yesterday'
}

export default function SalesmanStats ({ data }) {
  const { order_series, sales_series, collections, target } = data
  const month = monthlySales(data)
  const stats = [
    {
      title: "Today's Orders", icon: ShoppingCart, iconClass: 'bg-blue-50 text-blue-600',
      value: order_series.at(-1), subtitle: change(order_series), series: order_series, chartColor: '#2563eb'
    },
    {
      title: "Today's Sales", icon: Wallet, iconClass: 'bg-emerald-50 text-emerald-600',
      value: money(sales_series.at(-1)), subtitle: change(sales_series), series: sales_series, chartColor: '#10b981'
    },
    {
      title: 'Target Achievement', icon: Target, iconClass: 'bg-orange-50 text-orange-600',
      value: target > 0 ? Math.round(month / target * 100) + '%' : '—',
      subtitle: target > 0 ? money(month) + ' of ' + money(target) : 'Monthly target unavailable'
    },
    {
      title: 'Pending Collection', icon: Receipt, iconClass: 'bg-rose-50 text-rose-600',
      value: money(pendingTotal(collections)), subtitle: collections.length + ' dealers with balances'
    }
  ]
  return <Stats stats={stats} />
}
