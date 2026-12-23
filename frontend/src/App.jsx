import { useEffect, useState } from 'react';
import { LogOut, Moon, Sun } from 'lucide-react';
import { AppProvider, useApp } from './context';
import { get } from './api';
import { ROLES } from './lists';
import { understand } from './voice';
import VoiceBar from './components/VoiceBar';
import SignIn from './pages/SignIn';
import Admin from './pages/Admin';
import MyShops from './pages/MyShops';
import Factory from './pages/Factory';
import MyWork from './pages/MyWork';
import Shop from './pages/Shop';
import Orders from './pages/Orders';

const TABS = {
  admin: ['Dashboard', 'डैशबोर्ड'],
  business: ['My shops', 'मेरी दुकानें'],
  factory: ['Work orders', 'काम के ऑर्डर'],
  saheli: ['My work', 'मेरा काम'],
  shop: ['Shop', 'खरीदें'],
  orders: ['My orders', 'मेरे ऑर्डर'],
};
const PAGES = {
  admin: ['admin'], business: ['business', 'shop', 'orders'], factory: ['factory'], saheli: ['saheli', 'shop', 'orders'], user: ['shop', 'orders'],
};

export function Controls() {
  const { t, lang, toggleLang, dark, toggleDark } = useApp();
  return (
    <>
      <button onClick={toggleLang} lang={lang === 'hi' ? 'en' : 'hi'}>{lang === 'hi' ? 'English' : 'हिंदी'}</button>
      <button className="square" onClick={toggleDark} aria-label={dark ? t('Light colours', 'हल्के रंग') : t('Dark colours', 'गहरे रंग')}>
        {dark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
      </button>
    </>
  );
}

function Home() {
  const { user, t, name, signOut } = useApp();
  const tabs = PAGES[user.role];
  const [tab, setTab] = useState(tabs[0]);
  const [cart, setCart] = useState([]);
  const [asked, setAsked] = useState(null); // what the voice bar asked the shop to show
  const [products, setProducts] = useState([]);
  useEffect(() => { if (tabs.includes('shop')) get('/products').then((d) => setProducts(d.products)).catch(() => {}); }, [tabs]);

  const heard = (said) => {
    const wish = understand(said, tabs, products);
    if (!wish) return false;
    setTab(wish.go);
    setAsked(wish);
    return true;
  };

  return (
    <>
      <header className="top">
        <div className="wide row">
          <span className="logo">{t('Saheli', 'सहेली')}</span>
          <span className="who">{ROLES[user.role].emoji} {name(user)}, {t(ROLES[user.role].label, ROLES[user.role].hi)}</span>
          <Controls />
          <button onClick={signOut}><LogOut size={16} aria-hidden /> {t('Sign out', 'बाहर')}</button>
        </div>
        {tabs.length > 1 && (
          <div className="wide row">
            <nav aria-label={t('Pages', 'पेज')}>
              {tabs.map((id) => (
                <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => { setTab(id); setAsked(null); }}>{t(...TABS[id])}</button>
              ))}
            </nav>
            <VoiceBar onHeard={heard} />
          </div>
        )}
      </header>
      <main className="wide page">
        {tab === 'admin' && <Admin />}
        {tab === 'business' && <MyShops />}
        {tab === 'factory' && <Factory />}
        {tab === 'saheli' && <MyWork />}
        {tab === 'shop' && <Shop cart={cart} setCart={setCart} asked={asked} onOrdered={() => setTab('orders')} />}
        {tab === 'orders' && <Orders />}
      </main>
    </>
  );
}

function Pages() {
  const { user, ready, t } = useApp();
  if (!ready) return <main className="wide page"><p className="quiet">{t('Loading', 'लोड हो रहा है')}</p></main>;
  return user ? <Home key={user.id} /> : <SignIn />;
}

export default function App() {
  return <AppProvider><Pages /></AppProvider>;
}
