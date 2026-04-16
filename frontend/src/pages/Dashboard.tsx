import { useAuth } from '../context/AuthContext';

/* ── tiny helpers ── */
const Card = ({ children, style = {} }: { children: React.ReactNode; style?: React.CSSProperties }) => (
  <div style={{
    background: '#fff', borderRadius: 12, border: '1px solid #e8ecf0',
    boxShadow: '0 1px 3px rgba(0,0,0,.05)', ...style,
  }}>{children}</div>
);

const StatCard = ({ label, value, sub, subColor, icon, iconBg }:
  { label: string; value: string; sub: string; subColor: string; icon: string; iconBg: string }) => (
  <Card style={{ padding: 20, flex: 1 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 8 }}>{label}</div>
        <div style={{ fontSize: 28, fontWeight: 800, color: '#111827', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 12, color: subColor, marginTop: 6, fontWeight: 500 }}>{sub}</div>
      </div>
      <div style={{
        width: 36, height: 36, borderRadius: 8, background: iconBg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
      }}>{icon}</div>
    </div>
  </Card>
);

/* ── bar chart ── */
const BarChart = () => {
  const bars = [
    { label: 'Engineering', value: 22, color: '#3b4fd8' },
    { label: 'Sales',       value: 15, color: '#3b4fd8' },
    { label: 'Marketing',   value: 10, color: '#3b4fd8' },
    { label: 'Support',     value: 11, color: '#3b4fd8' },
  ];
  const max = 24;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, height: 140, padding: '0 8px' }}>
      {bars.map(b => (
        <div key={b.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: '100%', background: b.color, borderRadius: '4px 4px 0 0',
            height: `${(b.value / max) * 130}px`, transition: 'height .3s',
          }} />
          <div style={{ fontSize: 10, color: '#6b7280', textAlign: 'center' }}>{b.label}</div>
        </div>
      ))}
    </div>
  );
};

/* ── line chart (SVG) ── */
const LineChart = () => {
  const points = [225, 235, 242, 258, 265, 272];
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const W = 380, H = 120, padX = 30, padY = 10;
  const min = 200, max = 300;
  const toY = (v: number) => padY + ((max - v) / (max - min)) * (H - padY * 2);
  const toX = (i: number) => padX + (i / (points.length - 1)) * (W - padX * 2);
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i)},${toY(p)}`).join(' ');
  const area = `${d} L${toX(points.length - 1)},${H} L${toX(0)},${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#48c78e" stopOpacity=".3" />
          <stop offset="100%" stopColor="#48c78e" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[200, 225, 250, 275, 300].map(v => (
        <g key={v}>
          <line x1={padX} x2={W - padX} y1={toY(v)} y2={toY(v)} stroke="#e8ecf0" strokeWidth=".8" />
          <text x={padX - 4} y={toY(v) + 3} textAnchor="end" fontSize="8" fill="#9ca3af">${v}k</text>
        </g>
      ))}
      <path d={area} fill="url(#lg)" />
      <path d={d} fill="none" stroke="#48c78e" strokeWidth="2.5" strokeLinejoin="round" />
      {points.map((p, i) => (
        <circle key={i} cx={toX(i)} cy={toY(p)} r="4" fill="#48c78e" stroke="#fff" strokeWidth="2" />
      ))}
      {labels.map((l, i) => (
        <text key={l} x={toX(i)} y={H + 2} textAnchor="middle" fontSize="9" fill="#9ca3af">{l}</text>
      ))}
    </svg>
  );
};

/* ── main ── */
export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div style={{ padding: '28px 28px' }}>

      {/* Welcome bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>Welcome back!</h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
            Here's your payroll overview for March 2026 · <strong>{user?.username}</strong>
          </p>
        </div>
        <button style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 20px', borderRadius: 8, border: 'none',
          background: 'linear-gradient(135deg,#48c78e,#3aba7c)',
          color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(72,199,142,.4)',
        }}>▶ Run Payroll</button>
      </div>

      {/* Stat row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
        <StatCard label="Total Employees"    value="53"     sub="↑ +2 this month"       subColor="#48c78e" icon="👥" iconBg="#f0fdf4" />
        <StatCard label="Monthly Payroll"    value="$272K"  sub="↑ +2.6% vs last month" subColor="#48c78e" icon="💵" iconBg="#f0fdf4" />
        <StatCard label="Pending Approvals"  value="8"      sub="5 require action"       subColor="#f59e0b" icon="⏰" iconBg="#fffbeb" />
        <StatCard label="Processed This Month" value="45"   sub="84.9% complete"         subColor="#6b7280" icon="✅" iconBg="#f0f9ff" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Card style={{ padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#111827', marginBottom: 4 }}>Payroll Trend</div>
          <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 16 }}>6-month history (Jan – Jun)</div>
          <LineChart />
          <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
            {[{ c: '#48c78e', l: 'Payroll ($)' }, { c: '#3b82f6', l: 'Employees' }].map(x => (
              <div key={x.l} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#6b7280' }}>
                <div style={{ width: 20, height: 2, background: x.c, borderRadius: 2 }} /> {x.l}
              </div>
            ))}
          </div>
        </Card>

        <Card style={{ padding: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#111827', marginBottom: 4 }}>Department Breakdown</div>
          <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 16 }}>Employee distribution by department</div>
          <BarChart />
        </Card>
      </div>
    </div>
  );
}