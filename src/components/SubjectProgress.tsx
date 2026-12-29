import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { SubjectSlice } from '../data/types';
import { Card } from './ui/Card';

const SLICE_COLORS = ['#257de0', '#f47230', '#00b894', '#9ca3af'];

interface SubjectProgressProps {
  slices: SubjectSlice[];
}

export function SubjectProgress({ slices }: SubjectProgressProps) {
  const total = slices.reduce((sum, s) => sum + s.value, 0) || 1;

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-heading text-lg font-bold text-navy">Subject-wise Progress</h2>

      <div className="mt-2 flex flex-col items-center gap-4 sm:flex-row">
        <div className="h-48 w-48 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={slices}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={78}
                paddingAngle={2}
                stroke="#fff"
                strokeWidth={2}
              >
                {slices.map((s, i) => (
                  <Cell key={s.name} fill={SLICE_COLORS[i % SLICE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [`${Math.round((Number(value) / total) * 100)}%`, name]}
                contentStyle={{ borderRadius: 12, border: '1px solid rgba(28,26,58,0.1)', fontSize: 12 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex w-full flex-col gap-2">
          {slices.map((s, i) => (
            <div key={s.name} className="flex items-center gap-2 text-sm">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: SLICE_COLORS[i % SLICE_COLORS.length] }}
              />
              <span className="flex-1 truncate text-navy/70">{s.name}</span>
              <span className="font-semibold text-navy">{Math.round((s.value / total) * 100)}%</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
