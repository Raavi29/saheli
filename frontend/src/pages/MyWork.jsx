import { useState } from 'react';
import { Camera } from 'lucide-react';
import { post } from '../api';
import { useAction, useApp, useLoad } from '../context';
import { day, rupees } from '../lists';
import { Badge, Bars, Fact, Problem, Status, Waiting } from '../components/ui';
import WhatsAppIdea from '../components/WhatsAppIdea';

export default function MyWork() {
  const { t, name, user, lang } = useApp();
  const me = useLoad('/my/work', 15);
  const tasks = useLoad('/tasks', 15);
  const jobs = useLoad('/deliveries', 10);
  const reload = () => Promise.all([me.reload(), tasks.reload(), jobs.reload()]);
  const { busy, error, run } = useAction(reload);
  const [copied, setCopied] = useState(false);
  if (!me.data || !tasks.data || !jobs.data) return <Waiting error={me.error || tasks.error || jobs.error} reload={reload} />;

  const m = me.data;
  const work = (status) => tasks.data.tasks.filter((x) => x.status === status);
  const deliveries = (status) => jobs.data.deliveries.filter((d) => d.status === status);
  const link = `${window.location.origin}/?ref=${m.ref_code}`;
  const share = async () => {
    const text = t('Order from shops in Hope Town with my link:', 'मेरे लिंक से होप टाउन की दुकानों से मंगाएं:');
    if (navigator.share) return navigator.share({ text, url: link }).catch(() => {});
    await navigator.clipboard.writeText(link);
    setCopied(true);
    return undefined;
  };
  const title = (x) => t(x.task_name, x.task_hi || x.task_name);
  const terms = (x) => t(`${x.company}, ${x.quantity} pieces, by ${day(x.deadline, lang)}`, `${x.company}, ${x.quantity} पीस, ${day(x.deadline, lang)} तक`);

  return (
    <>
      <section className="me">
        <div className="grow"><h1>{name(user)}</h1><p>{user.area}</p></div>
        <Badge of={m.badge} />
        <dl>
          <Fact label={t('Earned', 'कमाई')} value={rupees(m.earnings)} />
          <Fact label={t('Score', 'स्कोर')} value={`${m.score} / 100`} />
        </dl>
      </section>
      <Problem>{error}</Problem>

      <div className="split">
        <section className="card stack">
          <h2>{t('My factory work', 'मेरा फैक्टरी का काम')}</h2>
          {work('working').length + work('submitted').length === 0 && <p className="quiet">{t('Nothing at the moment. Take some work below.', 'अभी कुछ नहीं। नीचे से काम लें।')}</p>}
          <ul className="lines">
            {[...work('working'), ...work('submitted')].map((x) => (
              <li key={x.id}>
                <div className="grow">
                  <b>{title(x)}</b><p>{terms(x)}</p>
                  {x.sent_back && x.status === 'working' && <Problem>{t(`Sent back: ${x.sent_back}`, `वापस आया: ${x.sent_back}`)}</Problem>}
                  {x.status === 'working' && <Photo task={x} run={run} busy={busy} />}
                </div>
                <div className="end"><b className="price">{rupees(x.pay)}</b><Status of={x.status} /></div>
              </li>
            ))}
          </ul>
          <h2>{t('Work you can take', 'यह काम ले सकती हैं')}</h2>
          {work('open').length === 0 && <p className="quiet">{t('No new work right now.', 'अभी नया काम नहीं है।')}</p>}
          <ul className="lines">
            {work('open').map((x) => (
              <li key={x.id}>
                <div className="grow"><b>{title(x)}</b><p>{terms(x)}</p></div>
                <div className="end"><b className="price">{rupees(x.pay)}</b><button className="primary" disabled={busy} onClick={() => run(() => post(`/tasks/${x.id}/accept`))}>{t('Take it', 'ले लें')}</button></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card stack">
          <h2>{t(`Deliveries, ${rupees(jobs.data.pay)} each`, `डिलीवरी, हर एक के ${rupees(jobs.data.pay)}`)}</h2>
          {jobs.data.deliveries.length === 0 && <p className="quiet">{t('No deliveries right now. This list updates by itself.', 'अभी डिलीवरी नहीं है। यह सूची खुद बदलती है।')}</p>}
          <ul className="lines">
            {deliveries('accepted').map((d) => (
              <li key={d.id}>
                <div className="grow">
                  <b>{t(`${d.shop} to ${d.block}`, `${name(d, 'shop')} से ${d.block}`)}</b>
                  <p>{[d.customer, d.landmark].filter(Boolean).join(', ')}</p>
                  <p><a href={`tel:${d.phone}`}>{d.phone}</a></p>
                  <p>{t(`Collect ${rupees(d.collect)} by ${d.pay_method === 'upi' ? 'UPI' : 'cash'}`, `${rupees(d.collect)} ${d.pay_method === 'upi' ? 'UPI से' : 'नकद'} लें`)}</p>
                </div>
                <button className="primary" disabled={busy} onClick={() => run(() => post(`/deliveries/${d.id}/done`))}>{t('Delivered', 'पहुँचा दिया')}</button>
              </li>
            ))}
            {deliveries('open').map((d) => (
              <li key={d.id}>
                <div className="grow"><b>{t(`${d.shop} to ${d.block}`, `${name(d, 'shop')} से ${d.block}`)}</b><p>{t(`Pick up at ${d.pickup}`, `${d.pickup} से उठाएं`)}</p></div>
                <button disabled={busy} onClick={() => run(() => post(`/deliveries/${d.id}/accept`))}>{t('Accept', 'मंज़ूर')}</button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="split">
        <section className="card stack">
          <h2>{t('How your score adds up', 'आपका स्कोर कैसे बना')}</h2>
          <Bars max={100} rows={[
            { label: t(`${m.tasks_done} jobs, ${m.points.task} points each`, `${m.tasks_done} काम, हर एक के ${m.points.task}`), value: m.parts.tasks },
            { label: t(`${m.orders_gen} orders from your link, ${m.points.order} each`, `आपके लिंक से ${m.orders_gen} ऑर्डर, हर एक के ${m.points.order}`), value: m.parts.orders },
            { label: t(`${m.deliveries} deliveries, ${m.points.delivery} each`, `${m.deliveries} डिलीवरी, हर एक का ${m.points.delivery}`), value: m.parts.deliveries },
          ]} />
          {m.next && <p>{t(`${m.next.needs} more points for ${m.next.badge}.`, `${m.next.badge === 'Gold' ? 'गोल्ड' : 'सिल्वर'} के लिए ${m.next.needs} अंक और।`)}</p>}
        </section>
        <section className="card stack">
          <h2>{t('Your shop link', 'आपका दुकान लिंक')}</h2>
          <p>{t(`Share it on WhatsApp. You earn ${rupees(m.referral_pay)} when an order from it is delivered.`, `इसे WhatsApp पर भेजें। इससे आए हर ऑर्डर के पहुँचने पर ${rupees(m.referral_pay)} मिलेंगे।`)}</p>
          <p className="share">{link}</p>
          <div><button onClick={share}>{copied ? t('Link copied', 'लिंक कॉपी हुआ') : t('Share link', 'लिंक भेजें')}</button></div>
        </section>
      </div>
      <WhatsAppIdea />
    </>
  );
}

function Photo({ task, run, busy }) {
  const { t } = useApp();
  const send = (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    if (!file) return;
    const form = new FormData();
    form.append('photo', file);
    run(() => post(`/tasks/${task.id}/proof`, form));
  };
  return (
    <label className={`button ${busy ? 'busy' : ''}`}>
      <Camera size={16} aria-hidden /> {t('Send a photo of the finished work', 'पूरे काम की फोटो भेजें')}
      <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={send} />
    </label>
  );
}
