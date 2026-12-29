import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ApiError } from '../data/apiClient';
import { getStudyHoursTrend } from '../data/api';
import { PEOPLE } from '../data/people';
import type { TrendPoint } from '../data/types';
import { Card } from './ui/Card';

type Range = 'week' | 'month' | 'all';
const RANGES: { key: Range; label: string }[] = [
  { key: 'week', label: 'Week' },
  { key: 'month', label: 'Month' },
  { key: 'all', label: 'All' },
];

interface StudyHoursTrendProps {
  version: number;
}

export function StudyHoursTrend({ version }: StudyHoursTrendProps) {
  const [range, setRange] = useState<Range>('month');
  const [data, setData] = useState<TrendPoint[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    getStudyHoursTrend(range)
      .then((points) => {
        if (!cancelled) setData(points);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof ApiError ? err.message : 'Could not load trend data.');
      });
    return () => {
      cancelled = true;
    };
  }, [range, version]);

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-bold text-navy">Study Hours Trend</h2>
        <div className="flex gap-1 rounded-full bg-navy/5 p-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                range === r.key ? 'bg-navy text-white shadow' : 'text-navy/50 hover:text-navy'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 h-64 w-full">
        {error ? (
          <p className="flex h-full items-center justify-center text-sm text-priyanka">{error}</p>
        ) : !data ? (
          <p className="flex h-full items-center justify-center text-sm text-navy/40">Loading...</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="rgba(28,26,58,0.08)" />
              <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'rgba(28,26,58,0.5)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: 'rgba(28,26,58,0.5)' }} axisLine={false} tickLine={false} width={36} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: 'rgba(28,26,58,0.05)' }}
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid rgba(28,26,58,0.1)',
                  fontSize: 12,
                }}
              />
              <Legend
                formatter={(value) => <span className="text-xs text-navy/70">{value}</span>}
                iconType="circle"
                iconSize={8}
              />
              {PEOPLE.map((p) => (
                <Bar key={p.id} dataKey={p.id} name={p.name} fill={p.color} radius={[4, 4, 0, 0]} maxBarSize={22} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
