import { useQuery } from '@tanstack/react-query';
import { KPIStrip } from '@/components/dashboard/KPIStrip';
import { PerformanceChart } from '@/components/dashboard/PerformanceChart';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { RecentExamsTable } from '@/components/dashboard/RecentExamsTable';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { KPIData, Exam } from '@/lib/types';



export default function DashboardPage() {
  const { user } = useAuth();
  const isStudent = user?.role === 'student';

  const { data: dashboardData } = useQuery({
    queryKey: ['dashboard', user?.role],
    queryFn: () => (isStudent ? api.student.dashboard() : api.admin.dashboard()) as any,
    enabled: !!user,
    staleTime: 30000,
  });

  const kpis = ((dashboardData as any)?.data?.kpis as KPIData[]) ?? [];
  const chartData = (dashboardData as any)?.data?.chartData ?? [];
  const activityData = (dashboardData as any)?.data?.activity ?? [];

  return (
    <div className="space-y-4 max-w-6xl">
      <div>
        <h1 className="text-lg font-semibold">Dashboard</h1>
        <p className="text-xs text-muted-foreground">Welcome back, {user?.name}</p>
      </div>

      <KPIStrip data={kpis} />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
        <div className="lg:col-span-3">
          <PerformanceChart data={chartData} />
        </div>
        <div className="lg:col-span-2">
          <ActivityFeed activities={activityData} />
        </div>
      </div>

      <RecentExamsTable exams={((dashboardData as any)?.data?.recentExams as Exam[]) || []} />
    </div>
  );
}
