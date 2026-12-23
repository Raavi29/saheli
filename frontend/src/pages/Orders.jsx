import { useState } from 'react';
import { post } from '../api';
import { useAction, useApp, useLoad } from '../context';
import { BLOCKS, rupees, when } from '../lists';
import { Field, Problem, Status, Waiting } from '../components/ui';

export const Items = ({ of }) => {
  const { name } = useApp();
  return of.items.map((i) => `${i.qty} × ${name(i)}`).join(', ');
};

export default function Orders() {
  const { t, name, lang } = useApp();
  const { data, error, reload } = useLoad('/orders?bought=1', 10);
  const { busy, error: failed, run } = useAction(reload);
  if (!data) return <Waiting error={error} reload={reload} />;
  return (
    <>
      <h1>{t('My orders', 'मेरे ऑर्डर')}</h1>
      <Problem>{failed}</Problem>
      {data.orders.length === 0 && <p className="quiet">{t('You have not ordered anything yet.', 'आपने अभी कुछ ऑर्डर नहीं किया।')}</p>}
      <ul className="lines card">
        {data.orders.map((o) => (
          <li key={o.id}>
            <div className="grow">
              <b>{name(o, 'shop')}</b> <span className="quiet">#{o.id}, {when(o.placed_at, lang)}</span>
              <p><Items of={o} /></p>
              {o.carrier && o.status === 'delivering' && <p>{t(`${o.carrier} is bringing it.`, `${name(o, 'carrier')} ला रही हैं।`)}</p>}
              {o.status === 'delivered' && (
                <p className="stars" role="group" aria-label={t(`Rate order ${o.id}`, `ऑर्डर ${o.id} को अंक दें`)}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} disabled={busy} className={n <= o.rating ? 'on' : ''} aria-label={t(`${n} stars`, `${n} स्टार`)} aria-pressed={n === o.rating}
                      onClick={() => run(() => post(`/orders/${o.id}/rating`, { stars: n }))}>★</button>
                  ))}
                </p>
              )}
            </div>
            <div className="end">
              <b className="price">{rupees(o.total)}</b>
              <Status of={o.status} />
              {o.status === 'placed' && <button disabled={busy} onClick={() => run(() => post(`/orders/${o.id}/cancel`))}>{t('Cancel', 'रद्द करें')}</button>}
            </div>
          </li>
        ))}
      </ul>
      <Survey />
    </>
  );
}

const NEEDS = [['need_grocery', 'Groceries', 'किराना'], ['need_food', 'Home-cooked food', 'घर का खाना'], ['need_tailor', 'Tailoring', 'सिलाई'], ['need_organic', 'Organic goods', 'ऑर्गेनिक सामान']];

function Survey() {
  const { t } = useApp();
  const { data, reload } = useLoad('/survey');
  const [open, setOpen] = useState(false);
  const { busy, error, run } = useAction(reload);
  if (!data) return null;
  const send = async (e) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const answer = { block: f.get('block'), monthly_spend: f.get('monthly_spend'), workshop: f.get('workshop') };
    for (const [key] of NEEDS) answer[key] = f.get(key) === 'on';
    if (await run(() => post('/survey', answer))) setOpen(false);
  };
  return (
    <section className="card stack">
      <h2>{t('What does your home need?', 'आपके घर को क्या चाहिए?')}</h2>
      <p>{data.done
        ? t('Thank you, your answers are saved. You can change them.', 'धन्यवाद, आपके जवाब सेव हैं। आप इन्हें बदल सकते हैं।')
        : t('Five short questions. They help decide which shops and workshops to start next.', 'पाँच छोटे सवाल। इनसे तय होता है कि आगे कौन सी दुकान और वर्कशॉप शुरू हो।')}</p>
      {!open ? <div><button onClick={() => setOpen(true)}>{data.done ? t('Change my answers', 'जवाब बदलें') : t('Answer', 'जवाब दें')}</button></div> : (
        <form className="stack narrow" onSubmit={send}>
          <Field label={t('Block', 'ब्लॉक')}><select name="block">{BLOCKS.map((b) => <option key={b}>{b}</option>)}</select></Field>
          <fieldset><legend>{t('We would buy nearby', 'हम पास से खरीदेंगे')}</legend>
            {NEEDS.map(([key, en, hi]) => <label key={key} className="check"><input type="checkbox" name={key} /> {t(en, hi)}</label>)}
          </fieldset>
          <Field label={t('Spending on these in a month (₹)', 'इन पर महीने का खर्च (₹)')}><input name="monthly_spend" type="number" min="0" max="200000" required /></Field>
          <Field label={t('Workshop we would join', 'हम यह वर्कशॉप करेंगे')}><select name="workshop">{data.workshops.map((w) => <option key={w}>{w}</option>)}</select></Field>
          <Problem>{error}</Problem>
          <div className="row"><button className="primary" disabled={busy}>{t('Save answers', 'जवाब सेव करें')}</button><button type="button" onClick={() => setOpen(false)}>{t('Close', 'बंद करें')}</button></div>
        </form>
      )}
    </section>
  );
}
