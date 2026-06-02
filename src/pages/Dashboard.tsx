import { useState, useMemo } from 'react';
import { useData } from '../lib/store';
import { getTotalHours, getTodayDateString, formatHours } from '../lib/utils';
import { differenceInDays, parseISO, subDays } from 'date-fns';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  PieChart,
  Pie,
  Cell
} from 'recharts';

/* ── Custom Tooltip ─────────────────────────────────────────────── */
function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const data = payload[0].payload;
  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-lg)',
      padding: '14px 18px',
      minWidth: '180px',
      lineHeight: 1.7,
    }}>
      <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '6px', color: 'var(--text-primary)' }}>
        {data.shortDate}
      </div>
      <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--accent-primary)', marginBottom: '8px' }}>
        {formatHours(data.hours)}h total
      </div>
      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '8px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
        <Row label="Core PM" value={data.pmHours} />
        <Row label="LeetCode" value={data.leetcodeHours} />
        <Row label="Projects" value={data.projectHours} />
        <Row label="Marketing" value={data.marketingHours} />
      </div>
      {data.leetcodeQuestions > 0 && (
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '6px', marginTop: '6px', fontSize: '13px', color: 'var(--text-secondary)' }}>
          Questions Solved: <strong style={{ color: 'var(--text-primary)' }}>{data.leetcodeQuestions}</strong>
        </div>
      )}
    </div>
  );
}
function Row({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-secondary)' }}>
      <span>{label}</span>
      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{formatHours(value)}h</span>
    </div>
  );
}

/* ── Custom Target Line Label ───────────────────────────────────── */
function TargetLabel({ viewBox, target }: any) {
  return (
    <text x={viewBox.width + viewBox.x - 4} y={viewBox.y - 8} textAnchor="end" fill="var(--text-muted)" fontSize={11} fontWeight={500}>
      Daily Target: {target}h
    </text>
  );
}

/* ── Dashboard ──────────────────────────────────────────────────── */
export function Dashboard() {
  const { entries, settings, isLoading } = useData();
  const [timeFilter, setTimeFilter] = useState<'Week' | 'Month' | 'Quarter' | 'Year'>('Month');

  const today = getTodayDateString();
  const todayEntry = entries.find(e => e.date === today);
  const todayTotal = getTotalHours(todayEntry);
  const target = settings.dailyTargetHours;

  const sortedEntries = useMemo(() => [...entries].sort((a, b) => a.date.localeCompare(b.date)), [entries]);

  // ── Empty State ──
  if (!isLoading && entries.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center' }}>
        <div style={{ padding: '48px', backgroundColor: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', maxWidth: '400px' }}>
          <h2 style={{ marginBottom: '16px', fontSize: '24px' }}>Start tracking today.</h2>
          <p className="text-secondary" style={{ marginBottom: '24px' }}>
            Add your first entry to build your consistency graph.
          </p>
          <button className="btn btn-primary" onClick={() => document.querySelector<HTMLButtonElement>('.navbar .btn-primary')?.click()}>
            Add First Entry
          </button>
        </div>
      </div>
    );
  }

  // ── Stats ──
  let streak = 0;
  for (let i = sortedEntries.length - 1; i >= 0; i--) {
    if (getTotalHours(sortedEntries[i]) >= target) streak++;
    else break;
  }

  const last7Days = sortedEntries.filter(e => differenceInDays(new Date(), parseISO(e.date)) <= 7);
  const avg7Days = last7Days.length ? last7Days.reduce((acc, e) => acc + getTotalHours(e), 0) / 7 : 0;

  const hitDays = sortedEntries.filter(e => getTotalHours(e) >= target).length;
  const hitRate = sortedEntries.length ? (hitDays / sortedEntries.length) * 100 : 0;

  const totalQuestions = sortedEntries.reduce((acc, e) => acc + (e.leetcodeQuestions || 0), 0);

  // Lifetime stats
  const lifetimePM = sortedEntries.reduce((acc, e) => acc + (e.pmHours || 0), 0);
  const lifetimeLC = sortedEntries.reduce((acc, e) => acc + (e.leetcodeHours || 0), 0);
  const lifetimeProjects = sortedEntries.reduce((acc, e) => acc + (e.projectHours || 0), 0);
  const lifetimeMarketing = sortedEntries.reduce((acc, e) => acc + (e.marketingHours || 0), 0);

  // ── Graph Data (with full breakdown for tooltip) ──
  const filterDays = { 'Week': 7, 'Month': 30, 'Quarter': 90, 'Year': 365 }[timeFilter];
  const graphData = sortedEntries
    .filter(e => differenceInDays(new Date(), parseISO(e.date)) <= filterDays)
    .map(e => ({
      date: e.date,
      shortDate: parseISO(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      hours: getTotalHours(e),
      pmHours: e.pmHours || 0,
      leetcodeHours: e.leetcodeHours || 0,
      projectHours: e.projectHours || 0,
      marketingHours: e.marketingHours || 0,
      leetcodeQuestions: e.leetcodeQuestions || 0,
    }));

  // Target Achievement Dots (last 7 days)
  const dotDays = [];
  for (let i = 6; i >= 0; i--) {
    const d = subDays(new Date(), i);
    const dStr = d.toISOString().split('T')[0];
    const entry = sortedEntries.find(e => e.date === dStr);
    const hours = getTotalHours(entry);
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
    dotDays.push({ date: dStr, hit: hours >= target, hasEntry: !!entry, dayLabel });
  }

  // Today's Allocation Wheel Data
  const wheelData = todayEntry ? [
    { name: 'Core PM', value: todayEntry.pmHours || 0, color: '#4F46E5' },
    { name: 'LeetCode', value: todayEntry.leetcodeHours || 0, color: '#F59E0B' },
    { name: 'Projects', value: todayEntry.projectHours || 0, color: '#10B981' },
    { name: 'Marketing', value: todayEntry.marketingHours || 0, color: '#EC4899' },
  ].filter(d => d.value > 0) : [];

  const todayPct = target > 0 ? Math.min(Math.round((todayTotal / target) * 100), 100) : 0;

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '24px',
      opacity: isLoading ? 0.3 : 1,
      filter: isLoading ? 'grayscale(80%) blur(2px)' : 'grayscale(0%) blur(0px)',
      transition: 'opacity 1s ease-out, filter 1s ease-out',
      pointerEvents: isLoading ? 'none' : 'auto'
    }}>

      {/* ═══ HERO CARD ═══ */}
      <div className="card" style={{ padding: '24px 28px 20px' }}>

        {/* Row 1: Today summary + time filter toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          {/* Left: today stats */}
          <div style={{ display: 'flex', gap: '32px', alignItems: 'baseline' }}>
            <div>
              <div className="text-secondary" style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Today</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontSize: '42px', fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--accent-primary)' }}>{formatHours(todayTotal)}</span>
                <span className="text-secondary" style={{ fontSize: '15px', fontWeight: 500 }}>/ {target}h</span>
              </div>
            </div>
            <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '24px' }}>
              <div className="text-secondary" style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Target</div>
              <span style={{ fontSize: '28px', fontWeight: 700, color: todayTotal >= target ? 'var(--success)' : 'var(--text-primary)' }}>{todayPct}%</span>
            </div>
            <div style={{ borderLeft: '1px solid var(--border-color)', paddingLeft: '24px' }}>
              <div className="text-secondary" style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Streak</div>
              <span style={{ fontSize: '28px', fontWeight: 700 }}>{streak}<span className="text-secondary" style={{ fontSize: '14px', fontWeight: 500, marginLeft: '4px' }}>days</span></span>
            </div>
          </div>

          {/* Right: time filter segmented control */}
          <div style={{ display: 'flex', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', padding: '3px', border: '1px solid var(--border-color)' }}>
            {(['Week', 'Month', 'Quarter', 'Year'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTimeFilter(t)}
                style={{
                  padding: '5px 14px',
                  borderRadius: '6px',
                  border: 'none',
                  background: timeFilter === t ? 'var(--bg-card)' : 'transparent',
                  boxShadow: timeFilter === t ? 'var(--shadow-sm)' : 'none',
                  color: timeFilter === t ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontWeight: timeFilter === t ? 600 : 500,
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)',
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: THE GRAPH — visually dominant */}
        <div style={{ height: '54vh', minHeight: '360px', marginLeft: '-12px', marginRight: '-12px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={graphData} margin={{ top: 16, right: 16, left: 16, bottom: 0 }}>
              <defs>
                <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#4F46E5" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <XAxis dataKey="shortDate" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11, fontWeight: 500 }} dy={10} />
              <YAxis hide domain={[0, 'dataMax + 2']} />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#CBD5E1', strokeWidth: 1, strokeDasharray: '4 4' }} />
              <ReferenceLine
                y={target}
                stroke="#94A3B8"
                strokeDasharray="6 4"
                strokeWidth={1.5}
                label={<TargetLabel target={target} />}
              />
              <Area
                type="monotone"
                dataKey="hours"
                stroke="#4F46E5"
                strokeWidth={3.5}
                fillOpacity={1}
                fill="url(#colorHours)"
                animationDuration={1200}
                animationEasing="ease-out"
                dot={false}
                activeDot={{ r: 5, fill: '#4F46E5', stroke: '#fff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Row 3: Achievement dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', paddingTop: '14px', borderTop: '1px solid var(--border-color)', marginTop: '8px' }}>
          {dotDays.map((d, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <div
                title={d.date}
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '50%',
                  backgroundColor: d.hasEntry
                    ? (d.hit ? 'var(--success)' : '#CBD5E1')
                    : '#E2E8F0',
                  boxShadow: d.hasEntry && d.hit ? '0 0 6px rgba(22, 163, 74, 0.45)' : 'none',
                  transition: 'all var(--transition-fast)',
                }}
              />
              <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 500 }}>{d.dayLabel}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ KPI CARDS ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <div className="card" style={{ padding: '20px' }}>
          <div className="text-secondary" style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Current Streak</div>
          <div className="metric-number">{streak} <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-secondary)' }}>days</span></div>
        </div>
        <div className="card" style={{ padding: '20px' }}>
          <div className="text-secondary" style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>7-Day Average</div>
          <div className="metric-number">{formatHours(avg7Days)} <span style={{ fontSize: '15px', fontWeight: 500, color: 'var(--text-secondary)' }}>hrs/day</span></div>
        </div>
        <div className="card" style={{ padding: '20px' }}>
          <div className="text-secondary" style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Target Hit %</div>
          <div className="metric-number">{Math.round(hitRate)}%</div>
        </div>
        <div className="card" style={{ padding: '20px' }}>
          <div className="text-secondary" style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Questions Solved</div>
          <div className="metric-number">{totalQuestions}</div>
        </div>
      </div>

      {/* ═══ WHEEL + LIFETIME ═══ */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '16px' }}>
        {/* Today's Allocation Wheel */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', padding: '20px' }}>
          <h2 style={{ marginBottom: '12px', fontSize: '15px' }}>Today's Allocation</h2>
          {wheelData.length > 0 ? (
            <div style={{ flex: 1, minHeight: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={wheelData} cx="50%" cy="50%" innerRadius={55} outerRadius={75} paddingAngle={4} dataKey="value" stroke="none">
                    {wheelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 'var(--radius-md)', border: 'none', boxShadow: 'var(--shadow-md)', fontSize: '13px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center', marginTop: '12px' }}>
                {wheelData.map((entry, index) => (
                  <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: entry.color }} />
                    {entry.name} <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{formatHours(entry.value)}h</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
              No data for today yet.
            </div>
          )}
        </div>

        {/* Lifetime Investment */}
        <div className="card" style={{ padding: '20px' }}>
          <h2 style={{ marginBottom: '20px', fontSize: '15px' }}>Lifetime Investment</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
            <div>
              <div className="text-secondary" style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Core PM</div>
              <div style={{ fontSize: '22px', fontWeight: 700 }}>{formatHours(lifetimePM)}<span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500, marginLeft: '3px' }}>hrs</span></div>
            </div>
            <div>
              <div className="text-secondary" style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>LeetCode</div>
              <div style={{ fontSize: '22px', fontWeight: 700 }}>{formatHours(lifetimeLC)}<span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500, marginLeft: '3px' }}>hrs</span></div>
            </div>
            <div>
              <div className="text-secondary" style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Questions</div>
              <div style={{ fontSize: '22px', fontWeight: 700 }}>{totalQuestions}</div>
            </div>
            <div>
              <div className="text-secondary" style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Projects</div>
              <div style={{ fontSize: '22px', fontWeight: 700 }}>{formatHours(lifetimeProjects)}<span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500, marginLeft: '3px' }}>hrs</span></div>
            </div>
            <div>
              <div className="text-secondary" style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Marketing</div>
              <div style={{ fontSize: '22px', fontWeight: 700 }}>{formatHours(lifetimeMarketing)}<span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500, marginLeft: '3px' }}>hrs</span></div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
