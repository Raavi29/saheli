import { useApp } from '../context';
import { STATUS } from '../lists';

export function Status({ of }) {
  const { t } = useApp();
  const [en, hi, tone] = STATUS[of];
  return <span className={`status ${tone}`}>{t(en, hi)}</span>;
}

const MEDALS = { Gold: ['🥇', 'गोल्ड'], Silver: ['🥈', 'सिल्वर'], Bronze: ['🥉', 'ब्रॉन्ज़'] };
export function Badge({ of }) {
  const { t } = useApp();
  return <span className="badge">{MEDALS[of][0]} {t(of, MEDALS[of][1])}</span>;
}

export const Problem = ({ children }) => (children ? <p className="problem" role="alert">{children}</p> : null);

/** What a page shows while loading, or when loading failed. */
export function Waiting({ error, reload }) {
  const { t } = useApp();
  if (!error) return <p className="quiet">{t('Loading', 'लोड हो रहा है')}</p>;
  return (
    <div className="stack">
      <Problem>{error}</Problem>
      <button onClick={reload}>{t('Try again', 'फिर कोशिश करें')}</button>
    </div>
  );
}

export const Fact = ({ label, value, note }) => (
  <div className="fact"><dt>{label}</dt><dd>{value}</dd>{note && <p>{note}</p>}</div>
);

/** Rows of label, bar and number. `max` is the length of a full bar. */
export function Bars({ rows, max, show = (n) => n }) {
  const top = max ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="bars">
      {rows.map((r) => (
        <li key={r.label}>
          <span>{r.label}</span>
          <span className="track"><span style={{ width: `${(r.value / top) * 100}%` }} /></span>
          <b>{show(r.value)}</b>
        </li>
      ))}
    </ul>
  );
}

export function Field({ label, children }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}
