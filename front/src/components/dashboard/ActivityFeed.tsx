import { FileText, CheckCircle, Clock, UserPlus } from 'lucide-react';

export function ActivityFeed({ activities = [] }: { activities: any[] }) {
  return (
    <div className="bg-card border rounded-xl p-3 shadow-sm">
      <h3 className="text-xs font-semibold mb-3">Recent Activity</h3>
      <div className="space-y-2.5">
        {activities.map((a, i) => (
          <div key={i} className="flex items-start gap-2.5 animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
            <div className={`mt-0.5 text-primary`}>
              <FileText className="h-3.5 w-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs truncate">{a.text}</p>
              <p className="text-[10px] text-muted-foreground">{a.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
