import { useEffect, useState } from 'react';
import { del, get, post } from '../api';
import { useAction, useApp, useLoad } from '../context';
import { day, rupees } from '../lists';
import { Fact, Field, Problem, Status, Waiting } from '../components/ui';

export default function Factory() {
  const { t, name, user, lang } = useApp();
  const { data, error, reload } = useLoad('/tasks', 15);
  const { busy, error: failed, run } = useAction(reload);
  const [posting, setPosting] = useState(false);
  const [checking, setChecking] = useState(null);
  if (!data) return <Waiting error={error} reload={reload} />;

  const { tasks, fee } = data;
  const pay = tasks.filter((x) => x.status === 'approved').reduce((n, x) => n + x.pay, 0);
  const count = (status) => tasks.filter((x) => x.status === status).length;
  const save = async (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    if (await run(() => post('/tasks', form))) setPosting(false);
  };
  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <div className="row"><h1 className="grow">{user.company}</h1>{!posting && <button className="primary" onClick={() => setPosting(true)}>{t('Post work', 'काम डालें')}</button>}</div>
      <dl className="facts">
        <Fact label={t('Photos to check', 'जाँचने की फोटो')} value={count('submitted')} />
        <Fact label={t('Being done now', 'अभी हो रहा काम')} value={count('working')} />
        <Fact label={t('Waiting for someone', 'किसी के इंतज़ार में')} value={count('open')} />
        <Fact label={t('Paid to Sahelis', 'सहेलियों को दिए')} value={rupees(pay)} note={t(`plus ${rupees(pay * fee)} Saheli fee (${fee * 100}%)`, `और ${rupees(pay * fee)} सहेली शुल्क (${fee * 100}%)`)} />
      </dl>
      <Problem>{failed}</Problem>

      {posting && (
        <form className="card stack narrow" onSubmit={save}>
          <h2>{t('Post work', 'काम डालें')}</h2>
          <Field label={t('What needs doing?', 'क्या काम है?')}><input name="task_name" required maxLength={120} placeholder={t('Pen cap assembly', 'पेन कैप असेंबली')} /></Field>
          <Field label={t('In Hindi (optional)', 'हिंदी में (ज़रूरी नहीं)')}><input name="task_hi" maxLength={120} lang="hi" /></Field>
          <Field label={t('How many pieces?', 'कितने पीस?')}><input name="quantity" type="number" min="1" max="100000" required /></Field>
          <Field label={t('Pay for each piece (₹)', 'हर पीस के पैसे (₹)')}><input name="pay_per_pc" type="number" min="0.5" step="0.01" required /></Field>
          <Field label={t('Needed by', 'कब तक चाहिए')}><input name="deadline" type="date" min={today} required /></Field>
          <div className="row"><button className="primary" disabled={busy}>{t('Post work', 'काम डालें')}</button><button type="button" onClick={() => setPosting(false)}>{t('Close', 'बंद करें')}</button></div>
        </form>
      )}

      <section className="card stack">
        <h2>{t('Work orders', 'काम के ऑर्डर')}</h2>
        {tasks.length === 0 && <p className="quiet">{t('No work posted yet.', 'अभी कोई काम नहीं डाला।')}</p>}
        <ul className="lines">
          {tasks.map((x) => (
            <li key={x.id}>
              <div className="grow">
                <b>{t(x.task_name, x.task_hi || x.task_name)}</b>
                <p>{t(`${x.quantity} pieces at ${rupees(x.pay_per_pc)}, needed by ${day(x.deadline, lang)}`, `${x.quantity} पीस, हर पीस ${rupees(x.pay_per_pc)}, ${day(x.deadline, lang)} तक`)}</p>
                {x.saheli && <p>{name(x, 'saheli')}</p>}
                {checking === x.id && <Check task={x} run={run} busy={busy} close={() => setChecking(null)} />}
              </div>
              <div className="end">
                <b className="price">{rupees(x.pay)}</b>
                <Status of={x.status} />
                {x.status === 'submitted' && checking !== x.id && <button className="primary" onClick={() => setChecking(x.id)}>{t('Check photo', 'फोटो देखें')}</button>}
                {x.status === 'open' && <button disabled={busy} onClick={() => run(() => del(`/tasks/${x.id}`))}>{t('Remove', 'हटाएं')}</button>}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Check({ task, run, busy, close }) {
  const { t, name } = useApp();
  const [photo, setPhoto] = useState('');
  const [error, setError] = useState('');
  const [reason, setReason] = useState('');
  useEffect(() => {
    let url = '';
    get(`/tasks/${task.id}/proof`).then((blob) => { url = URL.createObjectURL(blob); setPhoto(url); }).catch((e) => setError(e.message));
    return () => URL.revokeObjectURL(url);
  }, [task.id]);
  return (
    <div className="stack check-photo">
      <Problem>{error}</Problem>
      {photo && <img src={photo} alt={t(`Photo from ${task.saheli}`, `${name(task, 'saheli')} की फोटो`)} />}
      <div className="row">
        <button className="primary" disabled={busy} onClick={async () => { if (await run(() => post(`/tasks/${task.id}/approve`))) close(); }}>{t(`Approve and pay ${rupees(task.pay)}`, `पास करें, ${rupees(task.pay)} दें`)}</button>
        <button onClick={close}>{t('Close', 'बंद करें')}</button>
      </div>
      <form className="row" onSubmit={async (e) => { e.preventDefault(); if (await run(() => post(`/tasks/${task.id}/send-back`, { reason }))) close(); }}>
        <input className="grow" required maxLength={200} value={reason} onChange={(e) => setReason(e.target.value)} aria-label={t('What needs fixing', 'क्या ठीक करना है')} placeholder={t('What needs fixing?', 'क्या ठीक करना है?')} />
        <button disabled={busy}>{t('Send back', 'वापस भेजें')}</button>
      </form>
    </div>
  );
}
