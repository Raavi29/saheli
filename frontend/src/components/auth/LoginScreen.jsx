// src/components/auth/LoginScreen.jsx
import { useState } from 'react';
import { Sparkles, Eye, EyeOff, Globe, Sun, Moon } from 'lucide-react';
import { Card } from '../ui/index';
import { DEMO_ACCOUNTS, ROLES, TC, NV, SG, AM } from '../../data/constants';
import { useAuth } from '../../context/index';

export default function LoginScreen({ dark, toggleDark, lang, setLang }) {
  const { login, demoLogin, loading, error, setError } = useAuth();
  const [email,  setEmail]  = useState('');
  const [pw,     setPw]     = useState('');
  const [showPw, setShowPw] = useState(false);

  const handleManual = async () => {
    if (!email || !pw) { setError('Enter email and password'); return; }
    await login(email, pw);
  };

  const handleDemo = (acc) => {
    // Try API login first; fall back to demo mode
    login(acc.email, acc.password).then(res => {
      if (!res.ok) demoLogin(acc); // API not running — use demo mode
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: dark ? 'linear-gradient(135deg,#0d1b2a,#1a2a3a)' : 'linear-gradient(135deg,#F8F3EE,#EDE7DD)' }}>

      {/* Top controls */}
      <div className="fixed top-4 right-4 flex gap-2 z-50">
        <button onClick={() => setLang(l => l === 'en' ? 'hi' : 'en')}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black shadow-lg"
          style={{ background: dark ? '#1e2d3d' : 'white', color: dark ? '#ddd' : NV, border: '1px solid #EDE7DE' }}>
          <Globe size={12} /> {lang === 'hi' ? 'EN' : 'हिं'}
        </button>
        <button onClick={toggleDark}
          className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg"
          style={{ background: dark ? '#1e2d3d' : 'white', border: '1px solid #EDE7DE' }}>
          {dark ? <Sun size={15} color={AM} /> : <Moon size={15} color={NV} />}
        </button>
      </div>

      <div className="w-full max-w-sm space-y-5">
        {/* Logo */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-xl"
            style={{ background: `linear-gradient(135deg,${TC},#a02418)` }}>
            <Sparkles size={28} color="white" />
          </div>
          <h1 className="text-3xl font-black" style={{ color: dark ? '#e8ddd0' : NV, fontFamily: 'Georgia,serif' }}>
            {lang === 'hi' ? 'सहेली' : 'Saheli'}
          </h1>
          <p className="text-sm" style={{ color: dark ? '#667788' : '#999' }}>
            {lang === 'hi' ? 'होप टाउन, सेलाकुई · पड़ोस की अर्थव्यवस्था' : 'Hope Town, Selaqui · Neighbourhood Economy'}
          </p>
        </div>

        {/* One-tap demo cards */}
        <Card dark={dark} className="p-4">
          <p className="text-xs font-bold mb-3 uppercase tracking-wider" style={{ color: dark ? '#667788' : '#999' }}>
            {lang === 'hi' ? 'डेमो खाते — एक क्लिक लॉगिन' : 'Demo Accounts — One-tap Login'}
          </p>
          <div className="space-y-2">
            {DEMO_ACCOUNTS.map(acc => {
              const R = ROLES[acc.role];
              const roleEmoji = { admin:'🛡️', business:'🏪', factory:'🏭', saheli:'👩', user:'🛒' }[acc.role];
              return (
                <button key={acc.id} onClick={() => handleDemo(acc)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all hover:scale-[1.01] active:scale-[0.99]"
                  style={{ background: dark ? '#253545' : '#F8F3EE', border: `1.5px solid ${R.color}33` }}>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 text-xl"
                    style={{ background: R.color + '22' }}>{roleEmoji}</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm" style={{ color: dark ? '#ddd' : NV }}>
                      {lang === 'hi' ? acc.name_hi : acc.name}
                    </div>
                    <div className="text-xs" style={{ color: R.color }}>{lang === 'hi' ? R.labelHi : R.label}</div>
                  </div>
                  <div className="text-xs font-mono shrink-0" style={{ color: dark ? '#445566' : '#CCC' }}>
                    {acc.password}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Manual form */}
        <Card dark={dark} className="p-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider" style={{ color: dark ? '#667788' : '#999' }}>
            {lang === 'hi' ? 'या मैन्युअल लॉगिन' : 'Or sign in manually'}
          </p>
          <div>
            <label className="text-xs font-bold block mb-1" style={{ color: dark ? '#889' : '#666' }}>Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)}
              className="w-full rounded-xl px-3 py-2.5 text-sm outline-none"
              style={{ background: dark ? '#253545' : '#F8F3EE', border: `1.5px solid ${dark ? '#2d3f52' : '#EDE7DE'}`, color: dark ? '#ddd' : NV }}
              placeholder="you@saheli.in" />
          </div>
          <div>
            <label className="text-xs font-bold block mb-1" style={{ color: dark ? '#889' : '#666' }}>Password</label>
            <div className="relative">
              <input value={pw} onChange={e => setPw(e.target.value)} type={showPw ? 'text' : 'password'}
                className="w-full rounded-xl px-3 py-2.5 text-sm outline-none pr-10"
                style={{ background: dark ? '#253545' : '#F8F3EE', border: `1.5px solid ${dark ? '#2d3f52' : '#EDE7DE'}`, color: dark ? '#ddd' : NV }}
                placeholder="••••••••" onKeyDown={e => e.key === 'Enter' && handleManual()} />
              <button onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2">
                {showPw ? <EyeOff size={14} color="#999" /> : <Eye size={14} color="#999" />}
              </button>
            </div>
          </div>
          {error && <div className="text-xs font-semibold px-3 py-2 rounded-lg" style={{ background: TC + '18', color: TC }}>{error}</div>}
          <button onClick={handleManual} disabled={loading}
            className="w-full py-3 rounded-xl font-black text-white text-sm"
            style={{ background: loading ? '#888' : `linear-gradient(135deg,${TC},#a02418)` }}>
            {loading ? '…' : (lang === 'hi' ? 'लॉगिन करें' : 'Sign In')}
          </button>
        </Card>

        <p className="text-center text-xs" style={{ color: dark ? '#334455' : '#CCC' }}>
          {lang === 'hi' ? 'बैकएंड बंद है? डेमो कार्ड ऑफलाइन काम करते हैं।' : 'Backend offline? Demo cards work without a server.'}
        </p>
      </div>
    </div>
  );
}
