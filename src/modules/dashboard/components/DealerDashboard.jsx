import OrderStatus from './widget/OrderStatus'
import MySalesman from './widget/MySalesman'
import SpinnerIllustration from '@/components/ui/SpinnerIllustration'
import { useDealerDashboard } from '../hooks/useDealerDashboard'
import CreditWidget from './widget/CreditWidget'
import Stats from './widget/Stats'
import RecentOrders from './widget/RecentOrders'
import SalesOverview from './widget/SalesOverview'
import ProductRow from './widget/FrequentlyOrdered'

function DealerDashboard () {
  const {
    stats,
    weeklySales,
    sales,
    credit,
    statusCounts,
    latestOrder,
    salesman,
    frequentProducts,
    newProducts,
    monthlyOrders,
    dashboardError,
    recent_orders,
    statusClasses,
    loadingDashboard,
    loadDashboard
  } = useDealerDashboard()
  if (dashboardError) {
    return (
      <div role='alert' className='p-4 text-sm'>
        {dashboardError}
        <button className='ml-3 text-blue-600' onClick={loadDashboard}>
          Retry
        </button>
      </div>
    )
  }
  return (
    <>
      {loadingDashboard ? (
        <div className='flex justify-center items-center h-full'>
          <SpinnerIllustration msg={`Dashboard is loading please wait...`} />
        </div>
      ) : (
        <>
          <div className='shrink-0'>
            <Stats stats={stats} />
          </div>

          {/* 3 Scrollable Columns */}
          <div className='mt-0.5 min-h-0 flex-1'>
            <div className='grid min-h-0 w-full grid-cols-1 gap-2 lg:h-full lg:grid-cols-12'>
              {/* Column 1 */}
              <div className='min-w-0 lg:col-span-8'>
                <div className='flex w-full flex-col gap-2'>
                  <RecentOrders
                    recent_orders={recent_orders}
                    statusClasses={statusClasses}
                  />
                  <ProductRow products={frequentProducts} />
                  <ProductRow products={newProducts} newArrivals />
                </div>
              </div>

              {/* Column 2 */}
              {/* <div className='min-w-0 lg:col-span-4'>
                <div className='flex w-full flex-col gap-2'></div>
              </div> */}

              {/* Column 3 */}
              <div className='min-w-0 lg:col-span-4'>
                <div className='flex w-full flex-col gap-2'>
                  <OrderStatus counts={statusCounts} latest={latestOrder} />
                  <CreditWidget credit={credit} />
                  {/* <MySalesman salesman={salesman} /> */}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default DealerDashboard
