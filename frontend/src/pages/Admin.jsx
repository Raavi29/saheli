import { useState } from 'react';
import { useApp, useLoad } from '../context';
import { CATEGORIES, ROLES, rupees, when } from '../lists';
import { Badge, Bars, Fact, Status, Waiting } from '../components/ui';
import ColonyMap from '../components/ColonyMap';

const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const VIEWS = { map: ['Map and Sahelis', 'नक्शा और सहेलियाँ'], money: ['Money', 'पैसा'], survey: ['Survey', 'सर्वे'], users: ['People', 'लोग'], tasks: ['Factory work', 'फैक्टरी का काम'] };

export default function Admin() {
  const { t } = useApp();
  const { data, error, reload } = useLoad('/admin/overview', 20);
  const [view, setView] = useState('map');
  if (!data) return <Waiting error={error} reload={reload} />;
  const { stats } = data;
  return (
    <>
      <h1>{t('Hope Town, Selaqui', 'होप टाउन, सेलाकुई')}</h1>
      {data.sample && <p className="sample">{t('This is sample data. The people, orders, earnings and survey answers are made up, except for what you add while trying the app.', 'यह डेमो का डेटा है। लोग, ऑर्डर, कमाई और सर्वे के जवाब असली नहीं हैं, सिवाय उसके जो आप खुद जोड़ें।')}</p>}
      <dl className="facts">
        <Fact label={t('Earned by Sahelis', 'सहेलियों की कमाई')} value={rupees(stats.paid_to_sahelis)} />
        <Fact label={t('Orders delivered', 'पहुँचे ऑर्डर')} value={stats.orders_delivered} note={t(`${stats.orders_waiting} in progress`, `${stats.orders_waiting} बाकी`)} />
        <Fact label={t('Factory jobs done', 'पूरे हुए काम')} value={stats.tasks_done} note={t(`${stats.tasks_waiting} still open`, `${stats.tasks_waiting} बाकी`)} />
        <Fact label={t('Shops', 'दुकानें')} value={stats.shops} note={t(`${stats.shops_subscribed} with a paid plan`, `${stats.shops_subscribed} प्लान वाली`)} />
      </dl>
      <nav className="row" aria-label={t('Dashboard', 'डैशबोर्ड')}>
        {Object.entries(VIEWS).map(([id, label]) => <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>{t(...label)}</button>)}
      </nav>
      {view === 'map' && <Overview data={data} />}
      {view === 'money' && <Money />}
      {view === 'survey' && <Survey />}
      {view === 'users' && <Users />}
      {view === 'tasks' && <Tasks />}
    </>
  );
}

function Overview({ data }) {
  const { t, name, lang } = useApp();
  return (
    <>
      <ColonyMap shops={data.shops} sahelis={data.sahelis} />
      <div className="split">
        <section className="card stack">
          <h2>{t('Sahelis by score', 'स्कोर के हिसाब से सहेलियाँ')}</h2>
          <ol className="lines">
            {data.sahelis.map((s) => (
              <li key={s.id}>
                <div className="grow"><b>{name(s)}</b><p>{t(`${count(s.tasks_done, 'job')}, ${count(s.orders_gen, 'order')} from her link, ${s.deliveries} deliver${s.deliveries === 1 ? 'y' : 'ies'}`, `${s.tasks_done} काम, ${s.orders_gen} ऑर्डर लाईं, ${s.deliveries} डिलीवरी`)}</p></div>
                <div className="end"><b className="price">{s.score}</b><Badge of={s.badge} /></div>
              </li>
            ))}
          </ol>
        </section>
        <section className="card stack">
          <h2>{t('What just happened', 'अभी क्या हुआ')}</h2>
          <ul className="lines">
            {data.activity.map((a) => <li key={a.id}><span className="grow">{name(a, 'message')}</span><span className="quiet">{when(a.created_at, lang)}</span></li>)}
          </ul>
        </section>
      </div>
    </>
  );
}

const MONEY = [['subscriptions', 'Shop plans', 'दुकान के प्लान'], ['commission', 'Shop commission', 'दुकान का कमीशन'], ['task_fees', 'Factory fee', 'फैक्टरी शुल्क'], ['delivery_fees', 'Delivery charge', 'डिलीवरी शुल्क']];

function Money() {
  const { t, lang } = useApp();
  const { data, error, reload } = useLoad('/admin/revenue');
  if (!data) return <Waiting error={error} reload={reload} />;
  const total = (m) => MONEY.reduce((n, [k]) => n + m[k], 0);
  const most = Math.max(1, ...data.monthly.map(total));
  const month = (m) => new Date(`${m}-01T00:00:00`).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { month: 'short' });
  const votes = data.ratings.reduce((n, r) => n + r.n, 0);
  const average = data.ratings.reduce((n, r) => n + r.n * r.stars, 0) / (votes || 1);
  return (
    <div className="split">
      <section className="card stack">
        <h2>{t('Money coming in, by month', 'हर महीने की आमदनी')}</h2>
        <ol className="months">
          {data.monthly.map((m) => (
            <li key={m.month}>
              <b>{rupees(Math.round(total(m)))}</b>
              <span className="pile" style={{ height: `${(total(m) / most) * 11}rem` }}>
                {MONEY.map(([k, en, hi]) => <span key={k} className={k} style={{ flexGrow: m[k] }} title={`${t(en, hi)}: ${rupees(Math.round(m[k]))}`} />)}
              </span>
              <span>{month(m.month)}</span>
            </li>
          ))}
        </ol>
        <ul className="legend">
          {MONEY.map(([k, en, hi]) => <li key={k}><span className={k} /> {t(en, hi)} <b>{rupees(Math.round(data.monthly.reduce((n, m) => n + m[k], 0)))}</b></li>)}
        </ul>
        <p className="quiet">{t(
          `Shops pay ₹${data.rules.SUBSCRIPTION} a month and ${data.rules.SHOP_COMMISSION * 100}% of each order. Factories pay ${data.rules.TASK_FEE * 100}% on top of the worker's pay. Customers pay ₹${data.rules.DELIVERY_FEE} for delivery, and the Saheli who brings it gets ₹${data.rules.DELIVERY_PAY}.`,
          `दुकानें हर महीने ₹${data.rules.SUBSCRIPTION} और हर ऑर्डर का ${data.rules.SHOP_COMMISSION * 100}% देती हैं। फैक्टरी मज़दूरी के ऊपर ${data.rules.TASK_FEE * 100}% देती है। ग्राहक डिलीवरी के ₹${data.rules.DELIVERY_FEE} देते हैं और पहुँचाने वाली सहेली को ₹${data.rules.DELIVERY_PAY} मिलते हैं।`,
        )}</p>
      </section>
      <section className="card stack">
        <h2>{t('Customer ratings', 'ग्राहकों की रेटिंग')}</h2>
        {votes === 0 ? <p className="quiet">{t('No ratings yet.', 'अभी कोई रेटिंग नहीं।')}</p> : (
          <>
            <p><b className="price">{average.toFixed(1)} / 5</b> {t(`from ${votes} orders`, `${votes} ऑर्डर से`)}</p>
            <Bars rows={[5, 4, 3, 2, 1].map((s) => ({ label: `${s} ★`, value: data.ratings.find((r) => r.stars === s)?.n ?? 0 }))} />
          </>
        )}
      </section>
    </div>
  );
}

const NEEDS = [['grocery', 'Groceries', 'किराना'], ['food', 'Home-cooked food', 'घर का खाना'], ['tailor', 'Tailoring', 'सिलाई'], ['organic', 'Organic goods', 'ऑर्गेनिक सामान']];
const SOLD_AS = { food: 'Home Kitchen', tailor: 'Clothing', organic: 'Organic' };

function Survey() {
  const { t } = useApp();
  const { data, error, reload } = useLoad('/admin/survey');
  if (!data) return <Waiting error={error} reload={reload} />;
  if (!data.total) return <p className="quiet">{t('Nobody has answered yet. Customers can answer on their My orders page.', 'अभी किसी ने जवाब नहीं दिया। ग्राहक अपने "मेरे ऑर्डर" पेज पर जवाब दे सकते हैं।')}</p>;
  return (
    <>
      <div className="split">
        <section className="card stack">
          <h2>{t(`What ${data.total} homes would buy nearby`, `${data.total} घर पास से क्या खरीदेंगे`)}</h2>
          <Bars max={100} show={(n) => `${n}%`} rows={NEEDS.map(([k, en, hi]) => ({ label: t(en, hi), value: data.overall[k] }))} />
          <p>{t(`They spend ${rupees(data.spend)} a month on average.`, `औसतन महीने का खर्च ${rupees(data.spend)} है।`)}</p>
          <h2>{t('What the shops offer today', 'दुकानों में आज क्या है')}</h2>
          <ul className="lines">
            {NEEDS.map(([k, en, hi]) => {
              const n = data.products[SOLD_AS[k]] ?? 0;
              return <li key={k}><span className="grow">{t(en, hi)}</span><b>{n ? t(`${n} products in ${SOLD_AS[k]}`, `${CATEGORIES[SOLD_AS[k]]} में ${n} सामान`) : t('No shop yet', 'अभी कोई दुकान नहीं')}</b></li>;
            })}
          </ul>
        </section>
        <section className="card stack">
          <h2>{t('Workshops people want', 'लोग कौन सी वर्कशॉप चाहते हैं')}</h2>
          <Bars rows={data.workshops.map((w) => ({ label: w.workshop, value: w.votes }))} />
        </section>
      </div>
      <section className="card stack scroll">
        <h2>{t('By block', 'ब्लॉक के हिसाब से')}</h2>
        <table>
          <thead><tr><th>{t('Block', 'ब्लॉक')}</th><th>{t('Homes', 'घर')}</th>{NEEDS.map(([k, en, hi]) => <th key={k}>{t(en, hi)}</th>)}</tr></thead>
          <tbody>{data.by_block.map((b) => <tr key={b.block}><th>{b.block}</th><td>{b.answers}</td>{NEEDS.map(([k]) => <td key={k}>{b[k]}%</td>)}</tr>)}</tbody>
        </table>
      </section>
    </>
  );
}

function Users() {
  const { t, name } = useApp();
  const { data, error, reload } = useLoad('/admin/users');
  if (!data) return <Waiting error={error} reload={reload} />;
  return (
    <section className="card scroll">
      <table>
        <thead><tr><th>{t('Name', 'नाम')}</th><th>{t('Role', 'भूमिका')}</th><th>{t('Area', 'इलाका')}</th><th>{t('Phone', 'फ़ोन')}</th><th>{t('Email', 'ईमेल')}</th></tr></thead>
        <tbody>{data.users.map((u) => <tr key={u.id}><th>{name(u)}</th><td>{t(ROLES[u.role].label, ROLES[u.role].hi)}{u.company && `, ${u.company}`}</td><td>{u.area}</td><td>{u.phone}</td><td>{u.email}</td></tr>)}</tbody>
      </table>
    </section>
  );
}

function Tasks() {
  const { t, name } = useApp();
  const { data, error, reload } = useLoad('/tasks');
  if (!data) return <Waiting error={error} reload={reload} />;
  return (
    <section className="card">
      <ul className="lines">
        {data.tasks.slice(0, 40).map((x) => (
          <li key={x.id}><div className="grow"><b>{x.company}</b><p>{t(`${x.task_name}, ${x.quantity} pieces`, `${x.task_hi || x.task_name}, ${x.quantity} पीस`)}{x.saheli && `, ${name(x, 'saheli')}`}</p></div>
            <div className="end"><b className="price">{rupees(x.pay)}</b><Status of={x.status} /></div></li>
        ))}
      </ul>
    </section>
  );
}
