// src/components/ui/index.jsx
import { TC, NV, SG, AM, ROLES } from '../../data/constants';

export const Card = ({ children, dark, className = '', style = {} }) => (
  <div className={`rounded-2xl ${className}`}
    style={{ background: dark ? '#1e2d3d' : '#fff', border: `1.5px solid ${dark ? '#2d3f52' : '#EDE7DE'}`, ...style }}>
    {children}
  </div>
);

export const StatCard = ({ label, value, sub, icon: Icon, color, dark, trend }) => (
  <Card dark={dark} className="p-4 flex flex-col gap-2">
    <div className="flex items-center justify-between">
      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: dark ? '#667788' : '#999' }}>{label}</span>
      <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: color + '22' }}>
        <Icon size={15} color={color} />
      </div>
    </div>
    <div className="text-2xl font-black" style={{ color: dark ? '#e8ddd0' : NV, fontFamily: 'Georgia,serif' }}>{value}</div>
    {sub && <div className="text-xs" style={{ color: dark ? '#556677' : '#AAA' }}>{sub}</div>}
  </Card>
);

export const BadgePill = ({ badge }) => {
  const m = {
    Gold:   ['bg-amber-50 border-amber-300 text-amber-700', '🥇'],
    Silver: ['bg-gray-50 border-gray-300 text-gray-600', '🥈'],
    Bronze: ['bg-orange-50 border-orange-200 text-orange-600', '🥉'],
  };
  const [cls, icon] = m[badge] || m.Bronze;
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border ${cls}`}>{icon} {badge}</span>;
};

export const ScoreBar = ({ score, dark }) => (
  <div className="w-full rounded-full h-1.5" style={{ background: dark ? '#2d3f52' : '#EEE' }}>
    <div className="h-1.5 rounded-full transition-all" style={{ width: `${score}%`, background: score >= 75 ? AM : score >= 50 ? SG : TC }} />
  </div>
);

export const RoleBadge = ({ role, lang }) => {
  const R = ROLES[role] || ROLES.user;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold"
      style={{ background: R.color + '22', color: R.color }}>
      {lang === 'hi' ? R.labelHi : R.label}
    </span>
  );
};

export const Spinner = ({ size = 20, color = TC }) => (
  <div style={{ width: size, height: size, border: `3px solid ${color}33`, borderTopColor: color, borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
);

export const StatusBadge = ({ status }) => {
  const map = {
    'In Progress': ['bg-amber-100 text-amber-700', '⚙️'],
    'Completed':   ['bg-green-100 text-green-700', '✓'],
    'Pending':     ['bg-red-50 text-red-600', '⏳'],
    'Approved':    ['bg-emerald-100 text-emerald-700', '✅'],
    'placed':      ['bg-blue-50 text-blue-600', '📦'],
    'confirmed':   ['bg-indigo-50 text-indigo-600', '✓'],
    'delivering':  ['bg-yellow-50 text-yellow-700', '🚴'],
    'delivered':   ['bg-green-100 text-green-700', '✅'],
    'cancelled':   ['bg-red-50 text-red-500', '✕'],
  };
  const [cls, icon] = map[status] || ['bg-gray-100 text-gray-600', '•'];
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${cls}`}>{icon} {status}</span>;
};

// Inline CSS for spinner (inject once)
if (typeof document !== 'undefined' && !document.getElementById('saheli-spin')) {
  const s = document.createElement('style');
  s.id = 'saheli-spin';
  s.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
  document.head.appendChild(s);
}
