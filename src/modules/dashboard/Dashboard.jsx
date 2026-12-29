import SalesmanDashboard from './components/SalesmanDashboard'
import { useAuth } from '@auth/components/AuthProvider'
import DealerDashboard from './components/DealerDashboard'

const DASHBOARD_MAP = {
  salesman: SalesmanDashboard,
  sales_person: SalesmanDashboard,
  salesperson: SalesmanDashboard,
  dealer: DealerDashboard,
  dealer_user: DealerDashboard
}

export function Dashboard () {
  const { loggedInUser } = useAuth()
  const roleSlug = loggedInUser?.role_slug?.toLowerCase() || 'user'
  const DashboardView = DASHBOARD_MAP[roleSlug]

  return (
    <main className='dashboard-page flex h-[calc(100vh-64px)] w-full flex-col overflow-auto scrollbar-none gap-1.5!'>
      {DashboardView ? <DashboardView key={loggedInUser.company_id + '-' + loggedInUser.user_id} /> : null}
    </main>
  )
}

export default Dashboard
