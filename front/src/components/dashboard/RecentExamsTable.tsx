import { Exam } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';

const statusColors: Record<Exam['status'], string> = {
  draft: 'bg-muted text-muted-foreground',
  published: 'bg-primary/10 text-primary',
  active: 'bg-success/10 text-success',
  completed: 'bg-accent text-accent-foreground',
};

export function RecentExamsTable({ exams = [] }: { exams: Exam[] }) {
  return (
    <div className="bg-card border rounded-xl shadow-sm overflow-hidden">
      <div className="px-3 py-2.5 border-b">
        <h3 className="text-xs font-semibold">Recent Exams</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Title</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Date</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Duration</th>
              <th className="text-left text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Status</th>
              <th className="text-right text-[10px] font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {exams.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-xs text-muted-foreground">
                  No recent exams found.
                </td>
              </tr>
            ) : (
              exams.map(exam => (
                <tr key={exam.id} className="data-table-row">
                  <td className="px-3 py-2 text-xs font-medium">{exam.title}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{exam.date}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{exam.duration}m</td>
                  <td className="px-3 py-2">
                    <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${statusColors[exam.status] || ''}`}>
                      {exam.status}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 text-right">
                    <Button variant="ghost" size="icon" className="h-7 w-7">
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
