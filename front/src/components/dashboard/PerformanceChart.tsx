import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function PerformanceChart({ data = [] }: { data: any[] }) {
  return (
    <div className="bg-card border rounded-xl p-3 shadow-sm">
      <h3 className="text-xs font-semibold mb-3">Performance Trend</h3>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 91%)" />
          <XAxis dataKey="month" tick={{ fontSize: 10 }} stroke="hsl(220 10% 46%)" />
          <YAxis tick={{ fontSize: 10 }} stroke="hsl(220 10% 46%)" domain={[60, 90]} />
          <Tooltip
            contentStyle={{
              fontSize: 11,
              borderRadius: 8,
              border: '1px solid hsl(220 13% 91%)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            }}
          />
          <Line type="monotone" dataKey="average" stroke="hsl(221 83% 53%)" strokeWidth={2} dot={{ r: 3, fill: 'hsl(221 83% 53%)' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
