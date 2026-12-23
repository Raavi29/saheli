import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { post } from '../api';
import { useAction, useApp, useLoad } from '../context';
import { BLOCKS, CATEGORIES, rupees } from '../lists';
import { Field, Problem, Waiting } from '../components/ui';

const DELIVERY_FEE = 20;

function Quantity({ item, qty, change }) {
  const { t, name } = useApp();
  if (!qty) return <button onClick={() => change(item, 1)} aria-label={t(`Add ${item.name}`, `${name(item)} जोड़ें`)}><Plus size={16} aria-hidden /> {t('Add', 'जोड़ें')}</button>;
  return (
    <span className="quantity">
      <button className="square" onClick={() => change(item, -1)} aria-label={t(`One less ${item.name}`, `${name(item)} एक कम`)}><Minus size={16} aria-hidden /></button>
      <b>{qty}</b>
      <button className="square" onClick={() => change(item, 1)} aria-label={t(`One more ${item.name}`, `${name(item)} एक और`)}><Plus size={16} aria-hidden /></button>
    </span>
  );
}

export default function Shop({ cart, setCart, asked, onOrdered }) {
  const { t, name } = useApp();
  const { data, error, reload } = useLoad('/products');
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!asked) return;
    setPaying(asked.open === 'cart');
    setCategory(asked.category ?? '');
    setSearch(asked.search ?? '');
  }, [asked]);

  if (!data) return <Waiting error={error} reload={reload} />;

  const change = (item, by) => setCart((c) => {
    const qty = (c.find((x) => x.item.id === item.id)?.qty ?? 0) + by;
    const rest = c.filter((x) => x.item.id !== item.id);
    if (qty <= 0) return rest;
    return c.some((x) => x.item.id === item.id) ? c.map((x) => (x.item.id === item.id ? { item, qty } : x)) : [...rest, { item, qty }];
  });
  const count = cart.reduce((n, c) => n + c.qty, 0);
  const wanted = search.trim().toLowerCase();
  const shown = data.products.filter((p) => (!category || p.category === category)
    && (!wanted || `${p.name} ${p.name_hi} ${p.shop} ${p.shop_hi}`.toLowerCase().includes(wanted)));

  if (paying) return <Cart cart={cart} change={change} back={() => setPaying(false)} done={() => { setCart([]); onOrdered(); }} />;
  return (
    <>
      <div className="row">
        <h1 className="grow">{t('Shops in Hope Town', 'होप टाउन की दुकानें')}</h1>
        <button className="primary" onClick={() => setPaying(true)}><ShoppingCart size={18} aria-hidden /> {t('Cart', 'टोकरी')} ({count})</button>
      </div>
      <div className="row">
        <input className="search" type="search" aria-label={t('Search', 'खोजें')} placeholder={t('Search for bread, honey, kurti', 'ब्रेड, शहद, कुर्ती खोजें')} value={search} onChange={(e) => setSearch(e.target.value)} />
        <button aria-pressed={!category} onClick={() => setCategory('')}>{t('All', 'सब')}</button>
        {Object.entries(CATEGORIES).map(([en, hi]) => <button key={en} aria-pressed={category === en} onClick={() => setCategory(en)}>{t(en, hi)}</button>)}
      </div>
      {shown.length === 0 && <p className="quiet">{t('Nothing matches. Try another word.', 'कुछ नहीं मिला। दूसरा शब्द आज़माएं।')}</p>}
      <ul className="goods">
        {shown.map((p) => (
          <li key={p.id} className="card">
            <span className="picture" aria-hidden>{p.emoji}</span>
            <h2>{name(p)}</h2>
            <p>{name(p, 'shop')}</p>
            <p className="quiet">{p.description}</p>
            <div className="row foot"><b className="price">{rupees(p.price)}</b><Quantity item={p} qty={cart.find((c) => c.item.id === p.id)?.qty} change={change} /></div>
          </li>
        ))}
      </ul>
    </>
  );
}

function Cart({ cart, change, back, done }) {
  const { t, name, user } = useApp();
  const { busy, error, run } = useAction();
  const shops = new Set(cart.map((c) => c.item.business_id)).size;
  const goods = cart.reduce((n, c) => n + c.item.price * c.qty, 0);
  const block = BLOCKS.find((b) => user.area?.startsWith(b)) ?? BLOCKS[0];

  const order = async (e) => {
    e.preventDefault();
    const to = Object.fromEntries(new FormData(e.currentTarget));
    const items = cart.map((c) => ({ id: c.item.id, qty: c.qty }));
    if (await run(() => post('/orders', { ...to, items, ref: localStorage.getItem('saheli_ref') || undefined }))) done();
  };

  return (
    <>
      <div className="row"><h1 className="grow">{t('Your cart', 'आपकी टोकरी')}</h1><button onClick={back}>{t('Back to the shops', 'दुकानों पर वापस')}</button></div>
      {cart.length === 0 ? <p className="quiet">{t('Your cart is empty.', 'टोकरी खाली है।')}</p> : (
        <div className="split">
          <section className="card stack">
            <ul className="lines">
              {cart.map((c) => (
                <li key={c.item.id}>
                  <span className="grow"><b>{name(c.item)}</b><br />{name(c.item, 'shop')}</span>
                  <Quantity item={c.item} qty={c.qty} change={change} />
                  <b className="price">{rupees(c.item.price * c.qty)}</b>
                </li>
              ))}
            </ul>
            <dl className="sum">
              <dt>{t('Goods', 'सामान')}</dt><dd>{rupees(goods)}</dd>
              <dt>{shops > 1 ? t(`Delivery from ${shops} shops`, `${shops} दुकानों से डिलीवरी`) : t('Delivery', 'डिलीवरी')}</dt><dd>{rupees(shops * DELIVERY_FEE)}</dd>
              <dt><b>{t('Total', 'कुल')}</b></dt><dd><b>{rupees(goods + shops * DELIVERY_FEE)}</b></dd>
            </dl>
          </section>
          <form className="card stack" onSubmit={order}>
            <h2>{t('Where should it go?', 'कहाँ पहुँचाना है?')}</h2>
            <Field label={t('Name', 'नाम')}><input name="name" defaultValue={name(user)} required maxLength={120} autoComplete="name" /></Field>
            <Field label={t('Phone', 'फ़ोन')}><input name="phone" type="tel" defaultValue={user.phone} required autoComplete="tel" /></Field>
            <Field label={t('Block', 'ब्लॉक')}><select name="block" defaultValue={block}>{BLOCKS.map((b) => <option key={b}>{b}</option>)}</select></Field>
            <Field label={t('Landmark (optional)', 'पहचान की जगह (ज़रूरी नहीं)')}><input name="landmark" maxLength={120} /></Field>
            <Field label={t('Pay when it arrives', 'सामान आने पर भुगतान')}>
              <select name="pay_method"><option value="cash">{t('Cash', 'नकद')}</option><option value="upi">UPI</option></select>
            </Field>
            <Problem>{error}</Problem>
            <button className="primary" disabled={busy}>{t('Place order', 'ऑर्डर करें')}</button>
          </form>
        </div>
      )}
    </>
  );
}
