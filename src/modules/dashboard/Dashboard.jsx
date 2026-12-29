import { useAuth } from '@auth/components/AuthProvider'
import DealerDashboard from './components/DealerDashboard'

const DASHBOARD_MAP = {
  dealer: DealerDashboard,
  dealer_user: DealerDashboard
}

export function Dashboard () {
  const { loggedInUser } = useAuth()
  const roleSlug = loggedInUser?.role_slug?.toLowerCase() || 'user'
  const DashboardView = DASHBOARD_MAP[roleSlug]

  return (
    <main className='dashboard-page flex h-[calc(100vh-64px)] w-full flex-col overflow-auto scrollbar-none gap-1.5!'>
      {DashboardView ? <DashboardView /> : null}
    </main>
  )
}

export default Dashboard
