import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { LayoutGrid, List, Clock, FileText, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api';
import { useNavigate } from 'react-router-dom';

interface StudentExam {
  id: string;
  title: string;
  schedule: string;
  duration: number;
  status: 'upcoming' | 'available' | 'completed' | 'missed';
  score?: number;
}



const statusConfig: Record<StudentExam['status'], { color: string; label: string }> = {
  upcoming: { color: 'bg-primary/10 text-primary', label: 'Upcoming' },
  available: { color: 'bg-success/10 text-success', label: 'Start Now' },
  completed: { color: 'bg-muted text-muted-foreground', label: 'Completed' },
  missed: { color: 'bg-destructive/10 text-destructive', label: 'Missed' },
};

export default function StudentDashboardPage() {
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const navigate = useNavigate();

  const { data: dashRes } = useQuery({
    queryKey: ['studentDashboard'],
    queryFn: () => api.student.dashboard(),
    staleTime: 15000,
  });

  const exams: StudentExam[] = (dashRes?.data?.exams as StudentExam[]) ?? [];

  const handleExamAction = (exam: StudentExam) => {
    if (exam.status === 'available') {
      navigate(`/exam/${exam.id}`);
    } else if (exam.status === 'completed') {
      navigate('/my-results');
    }
  };

  return (
    <div className="space-y-3 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">My Exams</h1>
          <p className="text-xs text-muted-foreground">{exams.length} exams total</p>
        </div>
        <div className="flex gap-0.5 p-0.5 bg-muted rounded-lg">
          <Button
            variant={view === 'grid' ? 'secondary' : 'ghost'}
            size="icon"
            className="h-7 w-7"
            onClick={() => setView('grid')}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant={view === 'list' ? 'secondary' : 'ghost'}
            size="icon"
            className="h-7 w-7"
            onClick={() => setView('list')}
          >
            <List className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {exams.map(exam => (
            <div key={exam.id} className="bg-card border rounded-xl p-3 shadow-sm hover:shadow-md transition-shadow animate-fade-in">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-primary" />
                  <h3 className="text-xs font-semibold truncate">{exam.title}</h3>
                </div>
                <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 shrink-0 ${statusConfig[exam.status].color}`}>
                  {statusConfig[exam.status].label}
                </Badge>
              </div>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground mb-3">
                <span>{exam.schedule}</span>
                <span className="flex items-center gap-0.5"><Clock className="h-2.5 w-2.5" />{exam.duration}m</span>
              </div>
              {exam.score !== undefined && (
                <div className="text-xs mb-2">Score: <span className="font-semibold">{exam.score}%</span></div>
              )}
              <Button
                variant={exam.status === 'available' ? 'default' : 'outline'}
                size="sm"
                className="w-full h-7 text-[11px] gap-1"
                disabled={exam.status === 'missed'}
                onClick={() => handleExamAction(exam)}
              >
                {exam.status === 'available' ? 'Start Exam' : exam.status === 'completed' ? 'View Result' : exam.status === 'upcoming' ? 'View Details' : 'Missed'}
                {exam.status !== 'missed' && <ArrowRight className="h-3 w-3" />}
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
          {exams.map(exam => (
            <div key={exam.id} className="flex items-center justify-between px-3 py-2.5 data-table-row cursor-pointer" onClick={() => handleExamAction(exam)}>
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{exam.title}</p>
                  <p className="text-[10px] text-muted-foreground">{exam.schedule} · {exam.duration}m</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {exam.score !== undefined && <span className="text-xs font-medium">{exam.score}%</span>}
                <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${statusConfig[exam.status].color}`}>
                  {statusConfig[exam.status].label}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
