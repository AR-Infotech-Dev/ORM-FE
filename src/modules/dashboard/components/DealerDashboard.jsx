import SpinnerIllustration from '@/components/ui/SpinnerIllustration'
import { useDealerDashboard } from '../hooks/useDealerDashboard'
import SalesmanStats from './widget/SalesmanStats'
import MoreVisitsBanner from './widget/MoreVisitsBanner'
import Stats from './widget/Stats'
import RecentOrders from './widget/RecentOrders'
import SalesOverview from './widget/SalesOverview'

function DealerDashboard () {
  const {
    stats,
    recent_orders,
    statusClasses,
    loadingDashboard,
    loadDashboard
  } = useDealerDashboard()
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
                </div>
              </div>

              {/* Column 2 */}
              {/* <div className='min-w-0 lg:col-span-4'>
                <div className='flex w-full flex-col gap-2'></div>
              </div> */}

              {/* Column 3 */}
              <div className='min-w-0 lg:col-span-4'>
                <div className='flex w-full flex-col gap-2'>
                  <SalesOverview />
                  <MoreVisitsBanner />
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
