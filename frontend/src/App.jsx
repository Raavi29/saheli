// src/App.jsx
import { useState } from 'react';
import { Sparkles, Sun, Moon, Globe, LogOut, Bell, Shield, Store, Factory, Heart, ShoppingCart } from 'lucide-react';

import { AuthProvider, LangProvider, ThemeProvider, useAuth, useLang, useTheme } from './context/index';
import LoginScreen from './components/auth/LoginScreen';
import VoiceBar from './components/ui/VoiceBar';
import { AdminDash, BusinessDash, FactoryDash, SaheliDash, CustomerDash } from './components/dashboards/index';
import { TC, NV, SG, AM, ROLES } from './data/constants';

const ROLE_TABS = {
  admin:    [{ id:'admin',    label:'Dashboard',   labelHi:'डैशबोर्ड',    icon:Shield }],
  business: [{ id:'business', label:'My Business', labelHi:'मेरा व्यापार', icon:Store  }, { id:'shop', label:'Shop', labelHi:'खरीदें', icon:ShoppingCart }],
  factory:  [{ id:'factory',  label:'Factory',     labelHi:'फैक्टरी',       icon:Factory }],
  saheli:   [{ id:'saheli',   label:'My Work',     labelHi:'मेरा काम',      icon:Heart  }, { id:'shop', label:'Shop', labelHi:'खरीदें', icon:ShoppingCart }],
  user:     [{ id:'shop',     label:'Shop',        labelHi:'खरीदें',        icon:ShoppingCart }],
};

function AppInner() {
  const { user, logout }   = useAuth();
  const { lang, setLang }  = useLang();
  const { dark, toggle }   = useTheme();
  const [activeTab,    setActiveTab]    = useState(null);
  const [voiceFilter,  setVoiceFilter]  = useState(null);

  // When user logs in, set default tab
  const prevUser = useState(null);
  if (user && !activeTab) {
    const defaults = { admin:'admin', business:'business', factory:'factory', saheli:'saheli', user:'shop' };
    setTimeout(() => setActiveTab(defaults[user.role]), 0);
  }

  const handleVoice = (cmd, val) => {
    if (cmd === 'filter') { setVoiceFilter(val); setActiveTab('shop'); }
    else if (cmd === 'cart')    setActiveTab('shop');
    else if (cmd === 'shop')    setActiveTab('shop');
    else if (cmd === 'admin')   setActiveTab('admin');
    else if (cmd === 'factory') setActiveTab('factory');
  };

  if (!user) {
    return <LoginScreen dark={dark} toggleDark={toggle} lang={lang} setLang={setLang} />;
  }

  const R    = ROLES[user.role] || ROLES.user;
  const tabs = ROLE_TABS[user.role] || [];
  const roleEmoji = { admin:'🛡️', business:'🏪', factory:'🏭', saheli:'👩', user:'🛒' }[user.role] || '👤';

  return (
    <div className="min-h-screen" style={{ background: dark ? '#0d1b2a' : '#F8F3EE', fontFamily:"'Palatino Linotype',Georgia,serif" }}>
      {/* ── Header ─────────────────────────────────────────────── */}
      <header style={{ background: dark ? '#0d1b2a' : NV, position:'sticky', top:0, zIndex:100, boxShadow:'0 2px 24px rgba(0,0,0,0.3)' }}>
        <div className="max-w-5xl mx-auto px-4 pt-3 pb-1 flex items-center gap-3">
          {/* Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: TC }}>
              <Sparkles size={17} color="white" />
            </div>
            <div className="hidden sm:block">
              <span className="text-white font-black text-lg leading-none">Saheli</span>
              <div className="text-white/40 text-xs">Hope Town, Selaqui</div>
            </div>
          </div>

          {/* Role pill — centre */}
          <div className="flex-1 flex justify-center">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold truncate max-w-xs"
              style={{ background: R.color + '30', color: R.color }}>
              {roleEmoji} {lang === 'hi' ? (user.name_hi || user.name) : user.name}
              <span className="opacity-60">·</span>
              <span>{lang === 'hi' ? R.labelHi : R.label}</span>
            </span>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={() => setLang(l => l === 'en' ? 'hi' : 'en')}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-black"
              style={{ background:'rgba(255,255,255,0.12)', color:'rgba(255,255,255,0.8)' }}>
              <Globe size={11} /> {lang === 'hi' ? 'EN' : 'हिं'}
            </button>
            <button onClick={toggle}
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background:'rgba(255,255,255,0.12)' }}>
              {dark ? <Sun size={14} color={AM} /> : <Moon size={14} color="rgba(255,255,255,0.8)" />}
            </button>
            <button onClick={() => { logout(); setActiveTab(null); }}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-black"
              style={{ background: TC+'44', color:'rgba(255,255,255,0.9)' }}>
              <LogOut size={11} /> {lang === 'hi' ? 'बाहर' : 'Exit'}
            </button>
          </div>
        </div>

        {/* Voice bar */}
        <div className="max-w-5xl mx-auto px-4 py-2">
          <VoiceBar lang={lang} dark={dark} onCmd={handleVoice} />
        </div>

        {/* Tab bar (only if >1 tab) */}
        {tabs.length > 1 && (
          <div className="max-w-5xl mx-auto px-2 flex gap-1 pb-2">
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap"
                style={{
                  background: activeTab === tab.id ? TC : 'rgba(255,255,255,0.1)',
                  color:      activeTab === tab.id ? 'white' : 'rgba(255,255,255,0.55)',
                }}>
                <tab.icon size={12} /> {lang === 'hi' ? tab.labelHi : tab.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* ── Main content ────────────────────────────────────────── */}
      <main className="max-w-5xl mx-auto pb-12">
        {activeTab === 'admin'    && <AdminDash    dark={dark} lang={lang} />}
        {activeTab === 'business' && <BusinessDash dark={dark} lang={lang} />}
        {activeTab === 'factory'  && <FactoryDash  dark={dark} lang={lang} />}
        {activeTab === 'saheli'   && <SaheliDash   dark={dark} lang={lang} user={user} />}
        {activeTab === 'shop'     && <CustomerDash dark={dark} lang={lang} user={user} voiceFilter={voiceFilter} onVoiceHandled={() => setVoiceFilter(null)} />}
        {!activeTab               && (
          <div className="flex items-center justify-center min-h-[60vh]">
            <div style={{ width:32, height:32, border:`3px solid ${TC}33`, borderTopColor:TC, borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
          </div>
        )}
      </main>

      <footer className="text-center py-5 text-xs" style={{ color: dark ? '#334455' : '#CCC' }}>
        Saheli Platform · Hope Town, Selaqui, Dehradun · Hackathon Prototype 2025
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LangProvider>
        <AuthProvider>
          <AppInner />
        </AuthProvider>
      </LangProvider>
    </ThemeProvider>
  );
}
