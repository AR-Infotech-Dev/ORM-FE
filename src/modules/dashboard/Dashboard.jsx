import { useModuleMenu } from "@shared/useModuleMenu";
import { useAuth } from "@auth/components/AuthProvider";
import { useDashboardData } from "./hooks/useDashboardData";
import SalesmanStats from "./components/Salesmanstats";
import TodaysVisitPlan from "./components/TodaysVisitPlan";
import SalesOverview from "./components/SalesOverview";
import AttendanceCard from "./components/AttendanceCard";
import TopDealers from "./components/TopDealers";
import RecentOrders from "./components/RecentOrders";
import PendingActions from "./components/PendingActions";
import MoreVisitsBanner from "./components/MoreVisitsBanner";
import SpinnerIllustration from "@/components/ui/SpinnerIllustration";

export function Dashboard() {
  const { title, description } = useModuleMenu();
  const { authSession } = useAuth();
  const roleSlug = authSession?.user?.role_slug || "user";
  const { loadingDashboard } = useDashboardData({ roleSlug });

  return (
    <main className="dashboard-page flex h-[calc(100vh-64px)] w-full flex-col overflow-auto scrollbar-none gap-1.5!">
      {title && (
        <header className="module-page-heading shrink-0 px-2">
          <h2 className="module-page-title">{title}</h2>
          {description && <p className="module-page-description">{description}</p>}
        </header>
      )}
      {loadingDashboard
        ? <div className="flex justify-center items-center h-full">
          <SpinnerIllustration />
        </div>
        : <>
          {/* Stats */}
          <div className="shrink-0">
            <SalesmanStats />
          </div>

          {/* 3 Scrollable Columns */}
          <div className="mt-0.5 min-h-0 flex-1">
            <div className="grid min-h-0 w-full grid-cols-1 gap-2 lg:h-full lg:grid-cols-12">

              {/* Column 1 */}
              <div className="min-w-0 lg:col-span-4">
                <div className="flex w-full flex-col gap-2">
                  <TodaysVisitPlan />
                  <RecentOrders />
                </div>
              </div>

              {/* Column 2 */}
              <div className="min-w-0 lg:col-span-4">
                <div className="flex w-full flex-col gap-2">
                  <SalesOverview />
                  <PendingActions />
                </div>
              </div>

              {/* Column 3 */}
              <div className="min-w-0 lg:col-span-4">
                <div className="flex w-full flex-col gap-2">
                  <MoreVisitsBanner />
                  <TopDealers />
                  <AttendanceCard />
                </div>
              </div>

            </div>
          </div>
        </>
      }
    </main>
  );
}

export default Dashboard;
