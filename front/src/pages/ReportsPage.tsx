import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Download, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { api } from '@/lib/api';



export default function ReportsPage() {
  const [search, setSearch] = useState('');
  const [examFilter, setExamFilter] = useState('all');

  // Query exams first to get dynamic ID instead of hardcoding '3'
  const { data: examsRes } = useQuery({
    queryKey: ['exams'],
    queryFn: () => api.exams.list(),
  });
  
  const targetExamId = examsRes?.data?.[0]?.id || '1';

  const { data: resultRes } = useQuery({
    queryKey: ['reports', targetExamId],
    queryFn: () => api.results.byExam(targetExamId),
    enabled: !!targetExamId && examsRes?.success,
    staleTime: 30000,
  });

  const reports = resultRes?.data?.reports ?? [];

  const filtered = reports.filter(r => {
    if (search && !r.student.toLowerCase().includes(search.toLowerCase())) return false;
    if (examFilter !== 'all' && r.exam !== examFilter) return false;
    return true;
  });

  const uniqueExams = [...new Set(reports.map(r => r.exam))];

  return (
    <div className="space-y-3 max-w-5xl">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Reports</h1>
        <div className="flex gap-1.5 print:hidden">
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => {
            const csv = ['Student,Exam,Date,Score,Status'].concat(
              filtered.map(r => `${r.student},${r.exam},${r.date},${r.score}%,${r.status}`)
            ).join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'reports.csv';
            a.click();
          }}>
            <Download className="h-3.5 w-3.5" /> CSV
          </Button>
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => window.print()}>
            <Download className="h-3.5 w-3.5" /> Print / Save as PDF
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)} className="h-8 pl-8 text-xs" />
        </div>
        <Select value={examFilter} onValueChange={setExamFilter}>
          <SelectTrigger className="h-8 w-40 text-xs">
            <Filter className="h-3 w-3 mr-1" />
            <SelectValue placeholder="All Exams" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">All Exams</SelectItem>
            {uniqueExams.map(e => <SelectItem key={e} value={e} className="text-xs">{e}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Student</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Exam</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Date</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Score</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id} className="data-table-row">
                <td className="px-3 py-2 text-xs font-medium">{r.student}</td>
                <td className="px-3 py-2 text-xs text-muted-foreground">{r.exam}</td>
                <td className="px-3 py-2 text-xs text-muted-foreground">{r.date}</td>
                <td className="px-3 py-2 text-xs font-medium">{r.score}%</td>
                <td className="px-3 py-2">
                  <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${r.status === 'pass' ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                    {r.status}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-3 py-2 border-t bg-muted/20">
          <span className="text-[10px] text-muted-foreground">{filtered.length} results</span>
        </div>
      </div>
    </div>
  );
}
