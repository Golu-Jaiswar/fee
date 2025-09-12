import { AppShell } from "@/components/layout/app-shell";
import { StatCards } from "@/components/dashboard/stat-cards";
import { OverviewChart } from "@/components/dashboard/overview-chart";
import { RecentPayments } from "@/components/dashboard/recent-payments";
import { OverdueStudents } from "@/components/dashboard/overdue-students";

export default function DashboardPage() {
  return (
    <AppShell>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <StatCards />
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <OverviewChart />
        </div>
        <div className="grid auto-rows-max items-start gap-4 md:gap-8">
            <RecentPayments />
            <OverdueStudents />
        </div>
      </div>
    </AppShell>
  );
}
