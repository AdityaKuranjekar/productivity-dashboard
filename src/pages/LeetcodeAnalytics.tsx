import { useMemo } from 'react';
import { useData } from '../lib/store';
import { parseISO, differenceInDays } from 'date-fns';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

export function LeetcodeAnalytics() {
  const { entries, isLoading } = useData();

  const sortedEntries = useMemo(() => [...entries].sort((a, b) => a.date.localeCompare(b.date)), [entries]);

  if (!isLoading && entries.length === 0) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text-muted)' }}>
        No data available yet.
      </div>
    );
  }

  // --- Compute Stats --- //
  const totalQuestions = sortedEntries.reduce((acc, e) => acc + (e.leetcodeQuestions || 0), 0);
  
  // Monthly Pace
  const last30Days = sortedEntries.filter(e => differenceInDays(new Date(), parseISO(e.date)) <= 30);
  const questionsLast30 = last30Days.reduce((acc, e) => acc + (e.leetcodeQuestions || 0), 0);
  
  // Daily Average (overall)
  const daysTracked = sortedEntries.length;
  const avgQuestions = daysTracked ? (totalQuestions / daysTracked).toFixed(1) : '0.0';

  // --- Graph Data --- //
  const graphData = sortedEntries.map(e => ({
    date: e.date,
    shortDate: parseISO(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    questions: e.leetcodeQuestions || 0,
    hours: e.leetcodeHours || 0
  }));

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '32px',
      opacity: isLoading ? 0.3 : 1,
      filter: isLoading ? 'grayscale(80%) blur(2px)' : 'grayscale(0%) blur(0px)',
      transition: 'opacity 1s ease-out, filter 1s ease-out',
      pointerEvents: isLoading ? 'none' : 'auto'
    }}>
      
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>LeetCode Analytics</h1>
        <p className="text-secondary">Tracking problem-solving consistency and time investment.</p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
        <div className="card">
          <div className="text-secondary" style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Total Questions Solved</div>
          <div className="metric-number">{totalQuestions}</div>
        </div>
        <div className="card">
          <div className="text-secondary" style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Current Monthly Pace</div>
          <div className="metric-number">{questionsLast30} <span style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-secondary)' }}>/ 30 days</span></div>
        </div>
        <div className="card">
          <div className="text-secondary" style={{ fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>Average Daily Questions</div>
          <div className="metric-number">{avgQuestions}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
        {/* Questions Solved Graph */}
        <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ marginBottom: '24px' }}>Questions Solved Trend</h2>
          <div style={{ flex: 1, position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={graphData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <XAxis dataKey="shortDate" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} dy={10} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-md)', fontWeight: 500 }}
                  itemStyle={{ color: '#F59E0B', fontWeight: 600 }}
                  cursor={{ fill: 'var(--bg-primary)' }}
                />
                <Bar 
                  dataKey="questions" 
                  fill="#F59E0B" 
                  radius={[4, 4, 0, 0]}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hours Invested Graph */}
        <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ marginBottom: '24px' }}>Hours Invested Trend</h2>
          <div style={{ flex: 1, position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={graphData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorLCHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="shortDate" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 12 }} dy={10} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-md)', fontWeight: 500 }}
                  itemStyle={{ color: '#F59E0B', fontWeight: 600 }}
                  cursor={{ stroke: 'var(--border-color)', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="hours" 
                  stroke="#F59E0B" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorLCHours)" 
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
}
