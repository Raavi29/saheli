import { useState } from 'react';
import { patch, post } from '../api';
import { useAction, useApp, useLoad } from '../context';
import { CATEGORIES, rupees, when } from '../lists';
import { Fact, Field, Problem, Status, Waiting } from '../components/ui';
import { Items } from './Orders';

export default function MyShops() {
  const { t, name, lang } = useApp();
  const shops = useLoad('/my/shops', 15);
  const orders = useLoad('/orders', 15);
  const [picked, setPicked] = useState(0);
  const reload = () => Promise.all([shops.reload(), orders.reload()]);
  const { busy, error, run } = useAction(reload);
  if (!shops.data || !orders.data) return <Waiting error={shops.error || orders.error} reload={reload} />;

  const shop = shops.data.shops[picked];
  const mine = orders.data.orders.filter((o) => o.business_id === shop.id);
  const waiting = mine.filter((o) => o.status === 'placed');
  return (
    <>
      <div className="row">
        <h1 className="grow">{name(shop)}</h1>
        {shops.data.shops.length > 1 && shops.data.shops.map((s, i) => <button key={s.id} aria-pressed={i === picked} onClick={() => setPicked(i)}>{name(s)}</button>)}
      </div>
      <dl className="facts">
        <Fact label={t('Orders today', 'आज के ऑर्डर')} value={shop.orders_today} />
        <Fact label={t('Sales in 30 days', '30 दिन की बिक्री')} value={rupees(shop.sales_30_days)} />
        <Fact label={t('Sahelis who brought orders', 'ऑर्डर लाने वाली सहेलियाँ')} value={shop.ambassadors} />
        <Fact label={t('Customer rating', 'ग्राहकों की रेटिंग')} value={shop.rating ? `${shop.rating} / 5` : t('None yet', 'अभी नहीं')} />
      </dl>
      <Problem>{error}</Problem>

      <section className="card stack">
        <h2>{t(`New orders (${waiting.length})`, `नए ऑर्डर (${waiting.length})`)}</h2>
        {waiting.length === 0 && <p className="quiet">{t('No new orders. This list updates by itself.', 'नया ऑर्डर नहीं है। यह सूची खुद बदलती है।')}</p>}
        <ul className="lines">
          {waiting.map((o) => (
            <li key={o.id}>
              <div className="grow"><b><Items of={o} /></b><p>#{o.id}, {o.name}, {o.block}, {when(o.placed_at, lang)}</p></div>
              <b className="price">{rupees(o.subtotal)}</b>
              <button className="primary" disabled={busy} onClick={() => run(() => post(`/orders/${o.id}/confirm`))}>{t('Accept', 'मंज़ूर')}</button>
              <button disabled={busy} onClick={() => run(() => post(`/orders/${o.id}/cancel`))}>{t('Refuse', 'मना करें')}</button>
            </li>
          ))}
        </ul>
      </section>

      <Products shop={shop} run={run} busy={busy} />

      <section className="card stack">
        <h2>{t('Earlier orders', 'पुराने ऑर्डर')}</h2>
        <ul className="lines">
          {mine.filter((o) => o.status !== 'placed').slice(0, 10).map((o) => (
            <li key={o.id}>
              <div className="grow"><Items of={o} /><p className="quiet">#{o.id}, {when(o.placed_at, lang)}{o.rating ? `, ${o.rating} ★` : ''}</p></div>
              <b className="price">{rupees(o.subtotal)}</b><Status of={o.status} />
            </li>
          ))}
        </ul>
      </section>

      <Plan shop={shop} price={shops.data.price} run={run} busy={busy} />
    </>
  );
}

function Products({ shop, run, busy }) {
  const { t, name } = useApp();
  const [draft, setDraft] = useState(null);
  const save = async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    if (await run(() => (draft.id ? patch(`/products/${draft.id}`, form) : post('/products', { ...form, business_id: shop.id })))) setDraft(null);
  };
  return (
    <section className="card stack">
      <div className="row"><h2 className="grow">{t('Products', 'सामान')}</h2>{!draft && <button onClick={() => setDraft({ category: shop.category, emoji: '📦' })}>{t('Add product', 'सामान जोड़ें')}</button>}</div>
      {draft && (
        <form key={draft.id ?? 'new'} className="stack narrow" onSubmit={save}>
          <Field label={t('Name', 'नाम')}><input name="name" defaultValue={draft.name} required maxLength={120} /></Field>
          <Field label={t('Name in Hindi (optional)', 'हिंदी नाम (ज़रूरी नहीं)')}><input name="name_hi" defaultValue={draft.name_hi} maxLength={120} lang="hi" /></Field>
          <Field label={t('Price (₹)', 'दाम (₹)')}><input name="price" type="number" min="1" step="any" defaultValue={draft.price} required /></Field>
          <Field label={t('Category', 'किस्म')}><select name="category" defaultValue={draft.category}>{Object.entries(CATEGORIES).map(([en, hi]) => <option key={en} value={en}>{t(en, hi)}</option>)}</select></Field>
          <Field label={t('Emoji picture', 'इमोजी')}><input name="emoji" defaultValue={draft.emoji} maxLength={8} /></Field>
          <Field label={t('Description (optional)', 'जानकारी (ज़रूरी नहीं)')}><input name="description" defaultValue={draft.description} maxLength={200} /></Field>
          <div className="row"><button className="primary" disabled={busy}>{t('Save product', 'सेव करें')}</button><button type="button" onClick={() => setDraft(null)}>{t('Close', 'बंद करें')}</button></div>
        </form>
      )}
      <ul className="lines">
        {shop.products.map((p) => (
          <li key={p.id} className={p.in_stock ? '' : 'faded'}>
            <span className="grow"><span aria-hidden>{p.emoji}</span> {name(p)}{!p.in_stock && ` (${t('out of stock', 'खत्म')})`}</span>
            <b className="price">{rupees(p.price)}</b>
            <button onClick={() => setDraft(p)} aria-label={t(`Edit ${p.name}`, `${name(p)} बदलें`)}>{t('Edit', 'बदलें')}</button>
            <button disabled={busy} onClick={() => run(() => patch(`/products/${p.id}`, { in_stock: !p.in_stock }))}>{p.in_stock ? t('Mark sold out', 'खत्म हो गया') : t('Back in stock', 'फिर से है')}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Plan({ shop, price, run, busy }) {
  const { t, lang } = useApp();
  return (
    <section className="card stack">
      <h2>{t('Monthly plan', 'महीने का प्लान')}</h2>
      <p>{shop.subscribed
        ? t(`Your plan is paid until ${when(shop.sub_expires, lang)}.`, `आपका प्लान ${when(shop.sub_expires, lang)} तक है।`)
        : t('This shop has no plan at the moment.', 'इस दुकान का अभी कोई प्लान नहीं है।')}</p>
      <p className="quiet">{t('This is a prototype. No payment company is connected and no money moves.', 'यह एक प्रोटोटाइप है। कोई पेमेंट कंपनी नहीं जुड़ी है और असली पैसे नहीं कटते।')}</p>
      <div><button disabled={busy} onClick={() => run(() => post(`/my/shops/${shop.id}/subscribe`))}>{t(`Pretend to pay ${rupees(price)} for one month`, `एक महीने के ${rupees(price)} देने का डेमो`)}</button></div>
    </section>
  );
}
