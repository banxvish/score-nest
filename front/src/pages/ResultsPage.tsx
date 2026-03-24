import { useQuery } from '@tanstack/react-query';
import { BarChart3, Download, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';



const COLORS = ['hsl(142 71% 45%)', 'hsl(0 72% 51%)'];

export default function ResultsPage() {
  const { user } = useAuth();

  // Admin: exam-level results; Student: own results
  const isStudent = user?.role === 'student';

  // Query exams first to get dynamic ID instead of hardcoding '3'
  const { data: examsRes } = useQuery({
    queryKey: ['exams'],
    queryFn: () => api.exams.list(),
  });
  
  const targetExamId = examsRes?.data?.[0]?.id || '1';

  const { data: examResultsRes } = useQuery({
    queryKey: ['resultsExam', targetExamId],
    queryFn: () => api.results.byExam(targetExamId),
    enabled: !isStudent && !!targetExamId && examsRes?.success,
    staleTime: 30000,
  });

  const { data: userResultsRes } = useQuery({
    queryKey: ['resultsUser', user?.id],
    queryFn: () => api.results.byUser(user?.id || ''),
    enabled: isStudent && !!user?.id,
    staleTime: 30000,
  });

  const barData = examResultsRes?.data?.barData ?? [];
  const pieData = examResultsRes?.data?.pieData ?? [];
  const answers = userResultsRes?.data?.answerReview ?? [];

  // For student, show their score from their latest result
  const latestResult = userResultsRes?.data?.results?.[0];
  const score = latestResult?.score ?? 76;
  const passed = latestResult?.passed ?? true;

  return (
    <div className="space-y-4 max-w-5xl">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Results & Analytics</h1>
        <div className="flex gap-1.5 print:hidden">
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => {
            const csv = [
              'Question,Selected Answer,Correct Answer,Is Correct',
              ...answers.map(a => `"${a.q}","${a.selected}","${a.correct}",${a.isCorrect ? 'Yes' : 'No'}`)
            ].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'results_export.csv';
            a.click();
          }}>
            <Download className="h-3.5 w-3.5" /> Export Data (CSV)
          </Button>
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => window.print()}>
            <Download className="h-3.5 w-3.5" /> Print / Save as PDF
          </Button>
        </div>
      </div>

      {/* Score card */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="kpi-card text-center">
          <p className="text-[10px] uppercase text-muted-foreground font-medium">Total Marks</p>
          <p className="text-2xl font-bold mt-1">{score}<span className="text-sm text-muted-foreground">/100</span></p>
        </div>
        <div className="kpi-card text-center">
          <p className="text-[10px] uppercase text-muted-foreground font-medium">Percentage</p>
          <p className="text-2xl font-bold mt-1">{score}%</p>
        </div>
        <div className="kpi-card text-center">
          <p className="text-[10px] uppercase text-muted-foreground font-medium">Status</p>
          <Badge className={`mt-2 ${passed ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'} text-sm`}>
            {passed ? 'Passed' : 'Failed'}
          </Badge>
        </div>
        <div className="kpi-card text-center">
          <p className="text-[10px] uppercase text-muted-foreground font-medium">Rank</p>
          <p className="text-2xl font-bold mt-1">#14</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
        <div className="lg:col-span-3 bg-card border rounded-xl p-3 shadow-sm">
          <h3 className="text-xs font-semibold mb-3 flex items-center gap-1.5"><BarChart3 className="h-3.5 w-3.5" />Score Distribution</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" />
              <XAxis dataKey="range" tick={{ fontSize: 10 }} stroke="hsl(220 10% 46%)" />
              <YAxis tick={{ fontSize: 10 }} stroke="hsl(220 10% 46%)" />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid hsl(220 13% 91%)' }} />
              <Bar dataKey="count" fill="hsl(221 83% 53%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="lg:col-span-2 bg-card border rounded-xl p-3 shadow-sm">
          <h3 className="text-xs font-semibold mb-3">Pass/Fail Ratio</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value" paddingAngle={3}>
                {pieData.map((_: unknown, i: number) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-1">
            {pieData.map((d: { name: string; value: number }, i: number) => (
              <span key={i} className="flex items-center gap-1 text-[10px]">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                {d.name}: {d.value}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Answer review */}
      <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
        <div className="px-3 py-2.5 border-b"><h3 className="text-xs font-semibold">Answer Review</h3></div>
        {answers.map((a, i) => (
          <div key={i} className="flex items-center gap-3 px-3 py-2 data-table-row">
            <span className="text-[10px] text-muted-foreground w-5">{i + 1}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">{a.q}</p>
              <div className="flex gap-3 mt-0.5 text-[10px]">
                <span className="text-muted-foreground">Selected: <span className={a.isCorrect ? 'text-success' : 'text-destructive'}>{a.selected}</span></span>
                {!a.isCorrect && <span className="text-muted-foreground">Correct: <span className="text-success">{a.correct}</span></span>}
              </div>
            </div>
            {a.isCorrect ? (
              <CheckCircle className="h-4 w-4 text-success shrink-0" />
            ) : (
              <XCircle className="h-4 w-4 text-destructive shrink-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
