import React from 'react'
import Chart from 'react-apexcharts'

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

export default function Stats ({stats}) {
  return (
    <div className={stats.length === 4 ? 'grid grid-cols-1 gap-2 @min-[480px]:grid-cols-2 @min-[980px]:grid-cols-4' : 'grid grid-cols-1 gap-1.5 sm:grid-cols-3 xl:grid-cols-5'}>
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
                    {item.change}{' '}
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
              {item.series && (<div className='w-[40%] min-w-20'>
                <MiniChart series={item.series} color={item.chartColor} />
              </div>)}
            </div>
          </div>
        )
      })}
    </div>
  )
}
