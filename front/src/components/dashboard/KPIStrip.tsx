import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { KPIData } from '@/lib/types';

interface KPIStripProps {
  data: KPIData[];
}

export function KPIStrip({ data }: KPIStripProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {data.map((kpi, i) => (
        <div key={i} className="kpi-card animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{kpi.label}</p>
          <div className="flex items-end justify-between mt-1">
            <span className="text-xl font-bold">{kpi.value}</span>
            {kpi.change !== undefined && (
              <span className={`flex items-center gap-0.5 text-[11px] font-medium ${
                kpi.trend === 'up' ? 'text-success' : kpi.trend === 'down' ? 'text-destructive' : 'text-muted-foreground'
              }`}>
                {kpi.trend === 'up' ? <TrendingUp className="h-3 w-3" /> : kpi.trend === 'down' ? <TrendingDown className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                {Math.abs(kpi.change)}%
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
