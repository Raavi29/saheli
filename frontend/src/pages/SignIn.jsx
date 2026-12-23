import { useEffect, useState } from 'react';
import { get } from '../api';
import { useAction, useApp } from '../context';
import { BLOCKS, CATEGORIES, ROLES } from '../lists';
import { Field, Problem } from '../components/ui';
import { Controls } from '../App';

export default function SignIn() {
  const { t, name, signIn, register } = useApp();
  const [demo, setDemo] = useState([]);
  const [isNew, setIsNew] = useState(false);
  const [role, setRole] = useState('user');
  const { busy, error, run } = useAction();
  useEffect(() => { get('/auth/demo').then((d) => setDemo(d.accounts)).catch(() => {}); }, []);

  const submit = (e) => {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget));
    run(() => (isNew ? register({ ...form, role }) : signIn(form.email, form.password)));
  };

  return (
    <main className="signin">
      <div className="row corner"><Controls /></div>
      <section className="hello">
        <h1>{t('Saheli', 'सहेली')}</h1>
        <p>{t(
          'Factory work, shop orders and deliveries for women who work from home in Hope Town, Selaqui.',
          'होप टाउन, सेलाकुई में घर से काम करने वाली महिलाओं के लिए फैक्टरी का काम, दुकान के ऑर्डर और डिलीवरी।',
        )}</p>
        {demo.length > 0 && (
          <div className="stack">
            <h2>{t('Try it as', 'डेमो देखें')}</h2>
            <ul className="demo">
              {demo.map((a) => (
                <li key={a.email}>
                  <button disabled={busy} onClick={() => run(() => signIn(a.email, a.password))}>
                    <span aria-hidden>{ROLES[a.role].emoji}</span>
                    <span><b>{t(ROLES[a.role].label, ROLES[a.role].hi)}</b><br />{name(a)}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="quiet">{t('These are made-up people with made-up data.', 'ये लोग और आँकड़े असली नहीं हैं, सिर्फ़ डेमो के लिए हैं।')}</p>
          </div>
        )}
      </section>

      <form className="card stack" onSubmit={submit}>
        <h2>{isNew ? t('Join Saheli', 'सहेली से जुड़ें') : t('Sign in', 'लॉगिन करें')}</h2>
        {isNew && (
          <>
            <Field label={t('I am a', 'मैं हूँ')}>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="user">{t('Customer who wants to shop', 'ग्राहक, सामान खरीदना है')}</option>
                <option value="saheli">{t('Saheli who wants work', 'सहेली, काम चाहिए')}</option>
                <option value="business">{t('Shop owner', 'दुकान मालिक')}</option>
                <option value="factory">{t('Factory with work to give', 'फैक्टरी, काम देना है')}</option>
              </select>
            </Field>
            <Field label={t('Your name', 'आपका नाम')}><input name="name" required maxLength={120} autoComplete="name" /></Field>
            {role === 'business' && (
              <>
                <Field label={t('Shop name', 'दुकान का नाम')}><input name="shop_name" required maxLength={120} /></Field>
                <Field label={t('What you sell', 'क्या बेचते हैं')}>
                  <select name="category">{Object.entries(CATEGORIES).map(([en, hi]) => <option key={en} value={en}>{t(en, hi)}</option>)}</select>
                </Field>
              </>
            )}
            {role === 'factory' && <Field label={t('Company name', 'कंपनी का नाम')}><input name="company" required maxLength={120} /></Field>}
            <Field label={t('Area', 'इलाका')}><select name="area">{BLOCKS.map((b) => <option key={b}>{b}</option>)}</select></Field>
            <Field label={t('Phone (optional)', 'फ़ोन (ज़रूरी नहीं)')}><input name="phone" type="tel" maxLength={20} autoComplete="tel" /></Field>
          </>
        )}
        <Field label={t('Email', 'ईमेल')}><input name="email" type="email" required autoComplete="email" /></Field>
        <Field label={t('Password', 'पासवर्ड')}>
          <input name="password" type="password" required minLength={isNew ? 8 : 1} autoComplete={isNew ? 'new-password' : 'current-password'} />
        </Field>
        {isNew && <p className="quiet">{t('At least 8 letters or numbers.', 'कम से कम 8 अक्षर या अंक।')}</p>}
        <Problem>{error}</Problem>
        <div className="row">
          <button className="primary" disabled={busy}>{isNew ? t('Join', 'जुड़ें') : t('Sign in', 'लॉगिन')}</button>
          <button type="button" className="link" onClick={() => setIsNew(!isNew)}>
            {isNew ? t('I already have an account', 'मेरा खाता है') : t('Make an account', 'नया खाता बनाएं')}
          </button>
        </div>
      </form>
    </main>
  );
}
