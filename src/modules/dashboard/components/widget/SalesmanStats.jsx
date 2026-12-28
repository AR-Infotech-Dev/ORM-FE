import React from 'react'
import Chart from 'react-apexcharts'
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
    subtitle: 'Waiting / confirmed / packed',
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

function MiniChart ({ series, color }) {
  const options = {
    chart: {
      type: 'area',
      sparkline: {
        enabled: true
      },
      toolbar: {
        show: false
      }
    },
    stroke: {
      curve: 'smooth',
      width: 2
    },
    fill: {
      type: 'gradient',
      gradient: {
        opacityFrom: 0.25,
        opacityTo: 0
      }
    },
    colors: [color],
    tooltip: {
      enabled: false
    },
    dataLabels: {
      enabled: false
    },
    grid: {
      show: false
    },
    xaxis: {
      labels: {
        show: false
      },
      axisBorder: {
        show: false
      },
      axisTicks: {
        show: false
      }
    },
    yaxis: {
      show: false
    }
  }

  return (
    <Chart
      options={options}
      series={[
        {
          name: 'Performance',
          data: series
        }
      ]}
      type='area'
      height={44}
      width='100%'
    />
  )
}

export default function SalesmanStats () {
  return (
    <div className='grid grid-cols-1 gap-1.5 sm:grid-cols-3 xl:grid-cols-5'>
      {stats.map(item => {
        const Icon = item.icon
        return (
          <div
            key={item.title}
            className='rounded-sm border border-slate-100 bg-white p-2 shadow-xs'
          >
            {/* Header */}
            <div className='mb-1 flex items-start justify-between'>
              <div>
                <h3 className='text-sm font-semibold text-slate-700'>
                  {' '}
                  {item.title}{' '}
                </h3>
                <div className='mt-1 flex items-center gap-1.5'>
                  <span className='text-xs font-medium text-emerald-600'>
                    {' '}
                    ↑ {item.change}{' '}
                  </span>
                  <span className='text-xs text-slate-400'>
                    {' '}
                    {item.subtitle}{' '}
                  </span>
                </div>
              </div>

              <div
                className={`flex h-7 w-7 items-center justify-center rounded-lg ${item.iconClass}`}
              >
                <Icon size={18} strokeWidth={1.8} />
              </div>
            </div>

            {/* Value + Chart */}
            <div className='flex items-end justify-between gap-3'>
              <h2 className='text-xl font-semibold tracking-tight text-slate-800'>
                {' '}
                {item.value}{' '}
              </h2>
              <div className='w-[40%] min-w-20'>
                <MiniChart series={item.series} color={item.chartColor} />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
