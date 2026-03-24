import { useAuth } from '@/lib/auth-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { CheckCircle, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';



export default function StudentPage() {
  const { user } = useAuth();
  
  // Try fetching student dashboard stats for real KPIs
  const { data: dashboardRes, isLoading } = useQuery({
    queryKey: ['studentDashboard'],
    queryFn: () => api.student.dashboard(),
    enabled: !!user && user.role === 'student',
    staleTime: 60000,
  });

  const kpis = dashboardRes?.data?.kpis || [];
  const recentExams = dashboardRes?.data?.exams?.filter((e: any) => e.status === 'completed') || [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-8">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Student Profile</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your details and view your recent performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* A. Profile Card */}
        <div className="md:col-span-1 border rounded-xl shadow-sm bg-card overflow-hidden h-fit">
          <div className="p-5 space-y-4">
            <h2 className="text-sm font-semibold border-b pb-2">Profile Overview</h2>
            
            {!user ? (
              <p className="text-sm text-muted-foreground text-center py-4">No user data available</p>
            ) : (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase text-muted-foreground">Name</Label>
                  <Input readOnly value={user.name || ''} className="h-8 text-xs bg-muted/50 focus-visible:ring-0" />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase text-muted-foreground">Email</Label>
                  <Input readOnly value={user.email || ''} className="h-8 text-xs bg-muted/50 focus-visible:ring-0" />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] uppercase text-muted-foreground">Role</Label>
                  <Input readOnly value={user.role?.toUpperCase() || ''} className="h-8 text-xs bg-muted/50 focus-visible:ring-0" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* B. Stats & C. Activity */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Stats Section */}
          <div className="grid grid-cols-3 gap-3">
            {kpis.map((kpi: any, idx: number) => (
              <div key={idx} className="kpi-card text-center p-4">
                <p className="text-[10px] uppercase text-muted-foreground font-medium">{kpi.label}</p>
                {isLoading ? (
                  <div className="h-6 w-12 bg-muted rounded animate-pulse mx-auto mt-2" />
                ) : (
                  <p className="text-xl font-bold mt-1 text-foreground">{kpi.value || '0'}</p>
                )}
              </div>
            ))}
          </div>

          {/* Recent Activity / Attempts */}
          <Card className="rounded-xl shadow-sm border-border">
            <CardHeader className="py-4 border-b bg-muted/10">
              <CardTitle className="text-sm">Recent Attempts</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-6 text-center space-y-3">
                  <div className="h-4 w-full bg-muted rounded animate-pulse max-w-sm mx-auto" />
                  <div className="h-4 w-full bg-muted rounded animate-pulse max-w-[15rem] mx-auto" />
                </div>
              ) : recentExams.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm text-muted-foreground">No recent exam attempts found.</p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/30 text-xs text-muted-foreground">
                      <th className="font-medium text-left py-2.5 px-4 uppercase tracking-wider text-[10px]">Exam Name</th>
                      <th className="font-medium text-left py-2.5 px-4 uppercase tracking-wider text-[10px]">Date</th>
                      <th className="font-medium text-left py-2.5 px-4 uppercase tracking-wider text-[10px]">Score</th>
                      <th className="font-medium text-left py-2.5 px-4 uppercase tracking-wider text-[10px]">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentExams.slice(0, 5).map((exam: any) => {
                      const passed = exam.score >= 40;
                      return (
                        <tr key={exam.id} className="data-table-row">
                          <td className="py-3 px-4 text-xs font-medium">{exam.title || 'Untitled Exam'}</td>
                          <td className="py-3 px-4 text-xs text-muted-foreground">{exam.schedule || 'N/A'}</td>
                          <td className="py-3 px-4 text-xs font-semibold">{exam.score != null ? `${exam.score}%` : '-'}</td>
                          <td className="py-3 px-4">
                            <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${passed ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                              {passed ? 'Passed' : 'Failed'}
                            </Badge>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
