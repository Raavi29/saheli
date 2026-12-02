// src/components/dashboards/index.jsx
import { useState, useEffect, useRef } from 'react';
import {
  Shield, Store, Factory, Heart, ShoppingCart, Map, BarChart2,
  ClipboardList, Users, IndianRupee, Package, Clock, Plus, X,
  Camera, Search, Bike, ShoppingBag, Trash2, ChevronRight,
  Navigation, CheckCircle, TrendingUp, Star, Bell, RefreshCw,
  Download, FileText
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { Card, StatCard, BadgePill, StatusBadge, ScoreBar, Spinner } from '../ui/index';
import ColonyMap from '../map/ColonyMap';
import {
  TC, NV, SG, AM, WA, CATEGORIES, ROLES, DEMO_ACCOUNTS,
  FALLBACK_REVENUE, FALLBACK_PRODUCTS, FALLBACK_TASKS,
  FALLBACK_SAHELIS, FALLBACK_ACTIVITY, FALLBACK_SURVEY, WA_FLOW,
} from '../../data/constants';
import {
  adminAPI, sahelisAPI, activityAPI, tasksAPI,
  ordersAPI, productsAPI, businessesAPI,
} from '../../api';

// ── useApi hook — fetch with fallback ─────────────────────────
function useApi(apiFn, fallback, deps = []) {
  const [data,    setData]    = useState(fallback);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    apiFn().then(res => setData(res.data)).catch(() => {/* keep fallback */}).finally(() => setLoading(false));
  }, deps);
  return [data, loading];
}

// ════════════════════════════════════════════════════════════════
// ADMIN DASHBOARD
// ════════════════════════════════════════════════════════════════
export function AdminDash({ dark, lang }) {
  const [sub, setSub] = useState('map');
  const [sahelis]     = useApi(() => sahelisAPI.list().then(r => ({ data: r.data.sahelis })), FALLBACK_SAHELIS);
  const [activity]    = useApi(() => activityAPI.feed().then(r => ({ data: r.data.feed })),   FALLBACK_ACTIVITY);
  const [stats]       = useApi(() => adminAPI.stats().then(r => ({ data: r.data.stats })),    {
    totalUsers:6, activeSahelis:6, totalOrders:34, totalRevenue:64900, tasksDone:48, businesses:4, subscribedBiz:3
  });
  const [revenue]     = useApi(() => adminAPI.revenue().then(r => ({ data: r.data.monthly })), FALLBACK_REVENUE);
  const [survey]      = useApi(() => adminAPI.survey().then(r => ({ data: r.data })),          FALLBACK_SURVEY);

  const subTabs = [
    { id:'map',       label: lang==='hi'?'नक्शा'    :'Map',       icon:Map },
    { id:'analytics', label: lang==='hi'?'विश्लेषण' :'Analytics', icon:BarChart2 },
    { id:'survey',    label: lang==='hi'?'सर्वे'    :'Survey',    icon:ClipboardList },
    { id:'users',     label: lang==='hi'?'यूज़र्स'   :'Users',     icon:Users },
    { id:'revenue',   label: lang==='hi'?'राजस्व'   :'Revenue',   icon:IndianRupee },
  ];

  const t = (en, hi) => lang === 'hi' ? hi : en;

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div>
        <h2 className="text-2xl font-black" style={{ color: dark?'#e8ddd0':NV, fontFamily:'Georgia,serif' }}>
          {t('Admin Dashboard','प्रशासक डैशबोर्ड')}
        </h2>
        <p className="text-sm" style={{ color: dark?'#667788':'#888' }}>Hope Town, Selaqui · Saheli Platform</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard dark={dark} label={t('Platform Revenue','कुल राजस्व')}   value={`₹${(stats.totalRevenue||64900).toLocaleString()}`} sub="+18% vs Feb"   icon={IndianRupee} color={TC} />
        <StatCard dark={dark} label={t('Active Sahelis','सक्रिय सहेलियाँ')} value={stats.activeSahelis||6}     sub="Hope Town"      icon={Heart}       color={SG} />
        <StatCard dark={dark} label={t('Tasks Done','पूरे काम')}            value={stats.tasksDone||48}        sub="This month"     icon={Package}     color={AM} />
        <StatCard dark={dark} label={t('Businesses','व्यापार')}              value={stats.businesses||4}        sub={`${stats.subscribedBiz||3} subscribed`} icon={Store} color={NV} />
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {subTabs.map(st => (
          <button key={st.id} onClick={() => setSub(st.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap"
            style={{
              background: sub===st.id ? NV : dark?'#1e2d3d':'#F0E9E0',
              color: sub===st.id?'white':dark?'#889':'#666',
              border:`1.5px solid ${sub===st.id?NV:dark?'#2d3f52':'#EDE7DE'}`
            }}>
            <st.icon size={12} /> {st.label}
          </button>
        ))}
      </div>

      {sub==='map' && (
        <div className="space-y-4">
          <ColonyMap dark={dark} sahelis={Array.isArray(sahelis) ? sahelis : []} lang={lang} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card dark={dark} className="p-4">
              <h3 className="font-bold text-sm mb-3" style={{ color: dark?'#ccc':NV }}>{t('Block-wise Performance','ब्लॉक-वार प्रदर्शन')}</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={Array.isArray(survey?.byBlock) ? survey.byBlock : FALLBACK_SURVEY.byBlock}>
                  <CartesianGrid strokeDasharray="3 3" stroke={dark?'#2d3f52':'#F0EAE2'} />
                  <XAxis dataKey="block" tick={{fontSize:9,fill:dark?'#667':'#999'}}/>
                  <YAxis tick={{fontSize:9,fill:dark?'#667':'#999'}}/>
                  <Tooltip contentStyle={{background:dark?'#1e2d3d':'#fff',border:'none',borderRadius:8}}/>
                  <Bar dataKey="responses"   fill={TC} name="Responses"  radius={[3,3,0,0]}/>
                  <Bar dataKey="grocery_pct" fill={SG} name="Need Grocery%" radius={[3,3,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card dark={dark} className="p-4">
              <h3 className="font-bold text-sm mb-3" style={{ color: dark?'#ccc':NV }}>{t('Score Leaderboard','सहेली स्कोर लीडरबोर्ड')}</h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {(Array.isArray(sahelis)?sahelis:FALLBACK_SAHELIS).sort((a,b)=>b.score-a.score).map((w,i)=>(
                  <div key={w.id} className="flex items-center gap-3 p-2 rounded-xl"
                    style={{background:i===0?AM+'14':dark?'#253545':'#FDFAF7'}}>
                    <span className="text-xl w-7">{['🏆','🥈','🥉'][i]||`${i+1}`}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold truncate" style={{color:dark?'#ddd':NV}}>{lang==='hi'?w.name_hi||w.nameHi:w.name}</div>
                      <ScoreBar score={w.score} dark={dark}/>
                    </div>
                    <span className="text-sm font-black" style={{color:TC}}>{w.score}</span>
                    <BadgePill badge={w.badge}/>
                  </div>
                ))}
              </div>
            </Card>
          </div>
          <Card dark={dark} className="p-4">
            <h3 className="font-bold text-sm mb-3" style={{ color: dark?'#ccc':NV }}>{t('Live Activity','लाइव गतिविधि')}</h3>
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {(Array.isArray(activity)?activity:FALLBACK_ACTIVITY).map((a,i)=>(
                <div key={i} className="flex items-start gap-2 p-3 rounded-xl" style={{background:dark?'#253545':'#FDFAF7'}}>
                  <span className="text-base shrink-0">{a.type==='delivery'?'🚴':a.type==='task'?'📦':a.type==='score'?'⭐':'🛍️'}</span>
                  <div>
                    <p className="text-xs leading-snug" style={{color:dark?'#ccc':NV}}>{lang==='hi'?(a.message_hi||a.msgHi||a.message):(a.message||a.msg)}</p>
                    <p className="text-xs mt-0.5" style={{color:dark?'#445':'#BBB'}}>{a.created_at||'just now'}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {sub==='analytics' && <AnalyticsTab dark={dark} lang={lang} survey={survey} revenue={Array.isArray(revenue)?revenue:FALLBACK_REVENUE} sahelis={Array.isArray(sahelis)?sahelis:FALLBACK_SAHELIS}/>}
      {sub==='survey'    && <SurveyTab    dark={dark} lang={lang} survey={survey}/>}
      {sub==='users'     && <UsersTab     dark={dark} lang={lang}/>}
      {sub==='revenue'   && <RevenueTab   dark={dark} lang={lang} revenue={Array.isArray(revenue)?revenue:FALLBACK_REVENUE}/>}
    </div>
  );
}

function AnalyticsTab({ dark, lang, survey, revenue, sahelis }) {
  const incomeImpact = [
    {range:'₹0–500', before:38,after:4},{range:'₹500–1K',before:29,after:11},
    {range:'₹1K–2K', before:18,after:28},{range:'₹2K–4K', before:11,after:35},{range:'₹4K+',before:4,after:22},
  ];
  const satisfaction = [
    {metric:'Delivery Speed',score:4.2},{metric:'Product Quality',score:4.5},
    {metric:'Price Fairness',score:4.3},{metric:'Ambassador Trust',score:4.7},
    {metric:'App Ease',score:3.9},{metric:'Payment Safety',score:4.4},
  ];
  const t = (en,hi) => lang==='hi'?hi:en;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card dark={dark} className="p-4">
          <h3 className="font-bold text-sm mb-3" style={{color:dark?'#ccc':NV}}>{t('Monthly Order Growth','मासिक ऑर्डर वृद्धि')}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenue}>
              <defs>
                <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={TC} stopOpacity={0.35}/><stop offset="95%" stopColor={TC} stopOpacity={0}/></linearGradient>
                <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={SG} stopOpacity={0.25}/><stop offset="95%" stopColor={SG} stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={dark?'#2d3f52':'#F0EAE2'}/>
              <XAxis dataKey="month" tick={{fontSize:9,fill:dark?'#667':'#999'}}/>
              <YAxis tick={{fontSize:9,fill:dark?'#667':'#999'}} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`}/>
              <Tooltip contentStyle={{background:dark?'#1e2d3d':'#fff',border:'none',borderRadius:8}} formatter={v=>`₹${v.toLocaleString()}`}/>
              <Area type="monotone" dataKey="subscriptions" stroke={TC} fill="url(#ag)" name="Subscriptions"/>
              <Area type="monotone" dataKey="tasks"         stroke={SG} fill="url(#sg)" name="Task Fees"/>
              <Line type="monotone" dataKey="commissions"   stroke={AM} strokeWidth={2} dot={false} name="Commerce"/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>
        <Card dark={dark} className="p-4">
          <h3 className="font-bold text-sm mb-3" style={{color:dark?'#ccc':NV}}>{t('Income Impact — Before vs After','आय प्रभाव — सहेली से पहले vs बाद')}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={incomeImpact} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={dark?'#2d3f52':'#F0EAE2'}/>
              <XAxis type="number" tick={{fontSize:9,fill:dark?'#667':'#999'}} tickFormatter={v=>`${v}%`}/>
              <YAxis type="category" dataKey="range" tick={{fontSize:9,fill:dark?'#667':'#999'}} width={65}/>
              <Tooltip contentStyle={{background:dark?'#1e2d3d':'#fff',border:'none',borderRadius:8}}/>
              <Bar dataKey="before" fill={dark?'#2d3f52':'#d0d0d0'} name="Before" radius={[0,3,3,0]}/>
              <Bar dataKey="after"  fill={SG}                        name="After"  radius={[0,3,3,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card dark={dark} className="p-4">
        <h3 className="font-bold text-sm mb-3" style={{color:dark?'#ccc':NV}}>{t('Customer Satisfaction (out of 5)','ग्राहक संतुष्टि (5 में से)')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {satisfaction.map((s,i)=>(
            <div key={i}>
              <div className="flex justify-between text-xs mb-1">
                <span style={{color:dark?'#889':'#666'}}>{s.metric}</span>
                <span className="font-bold" style={{color:s.score>=4.5?SG:s.score>=4?AM:TC}}>{'★'.repeat(Math.round(s.score))} {s.score}</span>
              </div>
              <div className="w-full rounded-full h-1.5" style={{background:dark?'#2d3f52':'#EEE'}}>
                <div className="h-1.5 rounded-full" style={{width:`${(s.score/5)*100}%`,background:s.score>=4.5?SG:s.score>=4?AM:TC}}/>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 text-xs p-2 rounded-lg" style={{background:SG+'14',color:SG}}>✅ Ambassador Trust 4.7/5 — highest rated</div>
      </Card>
    </div>
  );
}

function SurveyTab({ dark, lang, survey }) {
  const s = survey || FALLBACK_SURVEY;
  const byBlock = Array.isArray(s?.byBlock) ? s.byBlock : FALLBACK_SURVEY.byBlock;
  const workshops = Array.isArray(s?.workshopInterest) ? s.workshopInterest : FALLBACK_SURVEY.workshopInterest;
  const t = (en,hi) => lang==='hi'?hi:en;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard dark={dark} label={t('Surveyed','सर्वेक्षण')}          value={s.totalResponses||288} sub="households"      icon={Users}       color={TC}/>
        <StatCard dark={dark} label={t('Avg Monthly Need','औसत मासिक जरूरत')} value="₹4,200"       sub="per household"  icon={IndianRupee} color={SG}/>
        <StatCard dark={dark} label={t('Pay Premium','प्रीमियम देंगे')}   value="64%"              sub="willing to pay" icon={TrendingUp}  color={AM}/>
        <StatCard dark={dark} label={t('Blocks Covered','ब्लॉक कवर')}    value={byBlock.length}    sub="Hope Town areas" icon={Map}         color={NV}/>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card dark={dark} className="p-4">
          <h3 className="font-bold text-sm mb-3" style={{color:dark?'#ccc':NV}}>{t('Household Needs by Block (%)','ब्लॉक-वार घरेलू जरूरतें (%)')}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byBlock}>
              <CartesianGrid strokeDasharray="3 3" stroke={dark?'#2d3f52':'#F0EAE2'}/>
              <XAxis dataKey="block" tick={{fontSize:8,fill:dark?'#667':'#999'}}/>
              <YAxis tick={{fontSize:9,fill:dark?'#667':'#999'}} tickFormatter={v=>`${v}%`}/>
              <Tooltip contentStyle={{background:dark?'#1e2d3d':'#fff',border:'none',borderRadius:8}}/>
              <Bar dataKey="grocery_pct" fill={TC} name="Grocery" stackId="a" radius={[0,0,3,3]}/>
              <Bar dataKey="food_pct"    fill={SG} name="Food"    stackId="b" radius={[3,3,0,0]}/>
              <Bar dataKey="organic_pct" fill={AM} name="Organic" stackId="c"/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card dark={dark} className="p-4">
          <h3 className="font-bold text-sm mb-3" style={{color:dark?'#ccc':NV}}>{t('Workshop Interest (%)','वर्कशॉप रुचि (%)')}</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={workshops} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={dark?'#2d3f52':'#F0EAE2'}/>
              <XAxis type="number" tick={{fontSize:9,fill:dark?'#667':'#999'}}/>
              <YAxis type="category" dataKey="subject" tick={{fontSize:8,fill:dark?'#667':'#999'}} width={100}/>
              <Tooltip contentStyle={{background:dark?'#1e2d3d':'#fff',border:'none',borderRadius:8}}/>
              <Bar dataKey="interest" fill={AM} radius={[0,3,3,0]} name="Interest %"/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
      <Card dark={dark} className="p-4">
        <h3 className="font-bold text-sm mb-3" style={{color:dark?'#ccc':NV}}>{t('Demand Gap Analysis','मांग अंतराल विश्लेषण')}</h3>
        <div className="space-y-3">
          {[
            {cat:'Dairy Products',  demand:95, supply:40, gap:55},
            {cat:'Medicines',       demand:68, supply:30, gap:38},
            {cat:'Home Kitchen',    demand:91, supply:55, gap:36},
            {cat:'Organic',         demand:74, supply:48, gap:26},
            {cat:'Bakery',          demand:87, supply:62, gap:25},
          ].map((d,i)=>(
            <div key={i}>
              <div className="flex justify-between text-xs mb-1">
                <span style={{color:dark?'#889':'#666'}}>{d.cat}</span>
                <span className="font-bold" style={{color:d.gap>40?TC:d.gap>25?AM:SG}}>+{d.gap}% gap</span>
              </div>
              <div className="w-full rounded-full h-2 relative" style={{background:dark?'#2d3f52':'#EEE'}}>
                <div className="h-2 rounded-full absolute left-0" style={{width:`${d.supply}%`,background:SG}}/>
                <div className="h-2 rounded-full absolute" style={{left:`${d.supply}%`,width:`${d.gap}%`,background:TC+'88'}}/>
              </div>
              <div className="flex justify-between text-xs mt-0.5" style={{color:dark?'#556':'#BBB'}}>
                <span>Supply {d.supply}%</span><span>Demand {d.demand}%</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function UsersTab({ dark, lang }) {
  return (
    <div className="space-y-3">
      <h3 className="font-bold text-sm" style={{color:dark?'#ccc':NV}}>
        {lang==='hi'?'सभी पंजीकृत उपयोगकर्ता':'All Registered Users'}
      </h3>
      {DEMO_ACCOUNTS.map(acc=>{
        const R=ROLES[acc.role];
        const emoji={admin:'🛡️',business:'🏪',factory:'🏭',saheli:'👩',user:'🛒'}[acc.role];
        return (
          <Card dark={dark} key={acc.id} className="p-4 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0" style={{background:R.color+'22'}}>{emoji}</div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-sm" style={{color:dark?'#ddd':NV}}>{lang==='hi'?acc.name_hi:acc.name}</div>
              <div className="text-xs truncate" style={{color:dark?'#556':'#AAA'}}>{acc.area}</div>
            </div>
            <span className="text-xs px-2 py-1 rounded-full font-bold shrink-0" style={{background:R.color+'22',color:R.color}}>
              {lang==='hi'?R.labelHi:R.label}
            </span>
            <span className="text-xs font-mono hidden md:block shrink-0" style={{color:dark?'#445':'#CCC'}}>{acc.email}</span>
          </Card>
        );
      })}
    </div>
  );
}

function RevenueTab({ dark, lang, revenue }) {
  const t=(en,hi)=>lang==='hi'?hi:en;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard dark={dark} label={t('Mar Subscriptions','सदस्यता')}  value="₹26,100" sub="40% of total" icon={Star}         color={TC}/>
        <StatCard dark={dark} label={t('Task Fees (8%)','कार्य शुल्क')} value="₹18,400" sub="28% of total" icon={Package}      color={SG}/>
        <StatCard dark={dark} label={t('Commerce (6%)','वाणिज्य')}      value="₹14,200" sub="22% of total" icon={ShoppingBag}  color={AM}/>
        <StatCard dark={dark} label={t('Delivery','डिलीवरी')}            value="₹6,200"  sub="10% of total" icon={Bike}         color={NV}/>
      </div>
      <Card dark={dark} className="p-4">
        <h3 className="font-bold text-sm mb-3" style={{color:dark?'#ccc':NV}}>Revenue Streams — March ₹64,900</h3>
        <div className="flex flex-col md:flex-row items-center gap-4">
          <ResponsiveContainer width={180} height={180}>
            <PieChart>
              <Pie data={[{v:26100},{v:18400},{v:14200},{v:6200}]} cx="50%" cy="50%" outerRadius={75} dataKey="v">
                {[TC,SG,AM,NV].map((c,i)=><Cell key={i} fill={c}/>)}
              </Pie>
              <Tooltip formatter={v=>`₹${v.toLocaleString()}`}/>
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-3 flex-1">
            {[
              {label:'Business Subscriptions',val:'₹26,100',color:TC,pct:'40%'},
              {label:'Task Fees (8%)',         val:'₹18,400',color:SG,pct:'28%'},
              {label:'Commerce (6%)',          val:'₹14,200',color:AM,pct:'22%'},
              {label:'Delivery Revenue',       val:'₹6,200', color:NV,pct:'10%'},
            ].map((s,i)=>(
              <div key={i} className="p-3 rounded-xl" style={{background:dark?'#253545':'#F8F3EE'}}>
                <div className="flex items-center gap-1.5 mb-1">
                  <div className="w-2 h-2 rounded-full" style={{background:s.color}}/>
                  <span className="text-xs" style={{color:dark?'#889':'#888'}}>{s.label}</span>
                </div>
                <div className="font-black text-base" style={{color:dark?'#ddd':NV}}>{s.val}</div>
                <div className="text-xs" style={{color:s.color}}>{s.pct}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>
      <Card dark={dark} className="p-4">
        <h3 className="font-bold text-sm mb-3" style={{color:dark?'#ccc':NV}}>6-Month Revenue Trend</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={revenue}>
            <defs>
              <linearGradient id="rt" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={TC} stopOpacity={0.3}/><stop offset="95%" stopColor={TC} stopOpacity={0}/></linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={dark?'#2d3f52':'#F0EAE2'}/>
            <XAxis dataKey="month" tick={{fontSize:10,fill:dark?'#667':'#999'}}/>
            <YAxis tick={{fontSize:10,fill:dark?'#667':'#999'}} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`}/>
            <Tooltip contentStyle={{background:dark?'#1e2d3d':'#fff',border:'none',borderRadius:8}} formatter={v=>`₹${v.toLocaleString()}`}/>
            <Area type="monotone" dataKey="subscriptions" stroke={TC} fill="url(#rt)" name="Subscriptions"/>
            <Area type="monotone" dataKey="tasks"         stroke={SG} fill="none"     name="Task Fees"/>
            <Area type="monotone" dataKey="commissions"   stroke={AM} fill="none"     name="Commerce"/>
          </AreaChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// BUSINESS DASHBOARD
// ════════════════════════════════════════════════════════════════
export function BusinessDash({ dark, lang }) {
  const [orders] = useApi(() => ordersAPI.list().then(r=>({data:r.data.orders})), [
    {id:1,uuid:'#1041',items:'Butter Croissant ×2',total:240,customer_name:'Amit Verma', placed_at:'10:24 AM',status:'delivered'},
    {id:2,uuid:'#1042',items:'Wheat Loaf ×1',      total:180,customer_name:'Neha Singh',  placed_at:'11:02 AM',status:'delivered'},
    {id:3,uuid:'#1043',items:'Cake Slice ×3',       total:360,customer_name:'Amit Verma', placed_at:'12:15 PM',status:'delivering'},
    {id:4,uuid:'#1044',items:'Pav Bhaji ×2',        total:200,customer_name:'Rahul Kumar',placed_at:'1:30 PM', status:'confirmed'},
  ]);
  const [showPay, setShowPay] = useState(false);
  const t=(en,hi)=>lang==='hi'?hi:en;
  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-black" style={{color:dark?'#e8ddd0':NV,fontFamily:'Georgia,serif'}}>
            {t('Sharma Ji Ki Bakery','शर्मा जी की बेकरी')}
          </h2>
          <p className="text-sm" style={{color:dark?'#667':'#888'}}>Hope Town Chowk, Selaqui</p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold" style={{background:SG+'22',color:SG}}>✓ Subscribed</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard dark={dark} label={t("Today's Orders",'आज के ऑर्डर')} value={Array.isArray(orders)?orders.length:4} sub="via Ambassadors" icon={ShoppingBag}  color={TC}/>
        <StatCard dark={dark} label={t('Monthly Revenue','मासिक राजस्व')} value="₹8,400"  sub="34 orders"        icon={IndianRupee} color={SG}/>
        <StatCard dark={dark} label="Ambassadors"                          value="2"        sub="Sunita, Priya"   icon={Users}       color={AM}/>
        <StatCard dark={dark} label={t('Products','उत्पाद')}              value="12"       sub="Active"           icon={Package}     color={NV}/>
      </div>
      <Card dark={dark} className="p-4 flex items-center justify-between">
        <div>
          <div className="font-black" style={{color:dark?'#e8ddd0':NV}}>Saheli Business Pro</div>
          <div className="text-sm mt-0.5" style={{color:dark?'#667':'#888'}}>Unlimited Ambassadors · Analytics · Priority Listing</div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-black" style={{color:dark?'#e8ddd0':NV}}>₹299<span className="text-sm font-normal">/mo</span></div>
          <button onClick={()=>setShowPay(true)} className="mt-1 px-3 py-1 rounded-lg text-xs font-black" style={{background:AM,color:NV}}>Manage</button>
        </div>
      </Card>
      <Card dark={dark} className="p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-sm" style={{color:dark?'#ccc':NV}}>{t('Live Order Feed','लाइव ऑर्डर')}</h3>
          <span className="flex items-center gap-1 text-xs font-semibold" style={{color:SG}}>
            <span className="w-2 h-2 rounded-full live-dot inline-block" style={{background:SG}}/> Live
          </span>
        </div>
        <div className="space-y-2">
          {(Array.isArray(orders)?orders:FALLBACK_TASKS).slice(0,5).map((o,i)=>(
            <div key={i} className="flex items-center justify-between p-3 rounded-xl" style={{background:dark?'#253545':'#F8F3EE'}}>
              <div>
                <div className="text-sm font-semibold" style={{color:dark?'#ddd':NV}}>{o.items||o.task_name||`Order #${o.id}`}</div>
                <div className="text-xs" style={{color:dark?'#556':'#888'}}>via Ambassador · {o.placed_at||'Today'}</div>
              </div>
              <div className="text-right">
                <div className="font-black text-sm" style={{color:TC}}>₹{o.total||o.pay_per_pc*o.quantity||0}</div>
                <StatusBadge status={o.status||'delivered'}/>
              </div>
            </div>
          ))}
        </div>
      </Card>
      {showPay&&(
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl p-6 w-full max-w-sm space-y-4" style={{background:dark?'#1e2d3d':'#fff'}}>
            <div className="flex justify-between items-center">
              <span className="font-black" style={{color:dark?'#e8ddd0':NV}}>Razorpay Checkout</span>
              <button onClick={()=>setShowPay(false)}><X size={18}/></button>
            </div>
            <div className="text-center py-3 rounded-xl" style={{background:dark?'#253545':'#f5f5f5'}}>
              <div className="text-2xl font-black" style={{color:dark?'#e8ddd0':NV}}>₹299</div>
              <div className="text-sm" style={{color:dark?'#667':'#999'}}>Saheli Business Pro · Monthly</div>
            </div>
            {['4111 1111 1111 1111','MM/YY','CVV'].map(p=>(
              <input key={p} className="w-full border rounded-xl px-3 py-2.5 text-sm" placeholder={p}
                style={{background:dark?'#253545':'#f8f8f8',borderColor:dark?'#2d3f52':'#EDE7DE',color:dark?'#ddd':'#333'}}/>
            ))}
            <button onClick={()=>setShowPay(false)} className="w-full py-3 rounded-xl font-black text-white" style={{background:'#2EB872'}}>Pay ₹299</button>
            <p className="text-center text-xs" style={{color:'#AAA'}}>Secured by Razorpay · PCI DSS Compliant</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// FACTORY DASHBOARD
// ════════════════════════════════════════════════════════════════
export function FactoryDash({ dark, lang }) {
  const [tasks, , refetch] = [FALLBACK_TASKS, false, ()=>{}];
  const [apiTasks] = useApi(()=>tasksAPI.list().then(r=>({data:r.data.tasks})), FALLBACK_TASKS);
  const allTasks = Array.isArray(apiTasks)&&apiTasks.length ? apiTasks : FALLBACK_TASKS;
  const [selected, setSelected] = useState(null);
  const [showPost, setShowPost] = useState(false);
  const [form, setForm] = useState({company:'Flair Pens',task_name:'',quantity:'',pay_per_pc:'',deadline:''});
  const t=(en,hi)=>lang==='hi'?hi:en;

  const submitTask = async () => {
    try { await tasksAPI.post(form); } catch {}
    setShowPost(false);
  };

  return (
    <div className="p-4 md:p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h2 className="text-xl font-black" style={{color:dark?'#e8ddd0':NV,fontFamily:'Georgia,serif'}}>Flair Pens Ltd.</h2>
          <p className="text-sm" style={{color:dark?'#667':'#888'}}>Selaqui Industrial Area, Dehradun</p>
        </div>
        <button onClick={()=>setShowPost(true)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-black text-white" style={{background:TC}}>
          <Plus size={14}/> {t('Post Kaam','काम पोस्ट करें')}
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard dark={dark} label={t('Active Tasks','सक्रिय काम')}  value={allTasks.length}                           sub="3 companies"  icon={Package}     color={TC}/>
        <StatCard dark={dark} label={t('Assigned','असाइन')}            value={allTasks.filter(t=>t.saheli_id||t.saheli_name).length} sub="Avg score 67" icon={Users}       color={SG}/>
        <StatCard dark={dark} label={t('Pending Approval','अनुमोदन')} value={allTasks.filter(t=>t.status==='Completed').length}  sub="needs approval" icon={Clock}       color={AM}/>
        <StatCard dark={dark} label={t('Weekly Payout','साप्ताहिक भुगतान')} value="₹9,450"                             sub="After 8% fee" icon={IndianRupee} color={NV}/>
      </div>
      <Card dark={dark} className="p-4">
        <h3 className="font-bold text-sm mb-3" style={{color:dark?'#ccc':NV}}>{t('Work Orders — Kaam List','काम सूची')}</h3>
        <div className="space-y-3">
          {allTasks.map(tk=>(
            <div key={tk.id} className="p-4 rounded-xl cursor-pointer"
              style={{background:dark?'#253545':'#F8F3EE',border:selected===tk.id?`2px solid ${TC}`:`1.5px solid ${dark?'#2d3f52':'#EDE7DE'}`}}
              onClick={()=>setSelected(selected===tk.id?null:tk.id)}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm" style={{color:dark?'#ddd':NV}}>{tk.company}</span>
                    <StatusBadge status={tk.status}/>
                  </div>
                  <div className="text-sm mt-1" style={{color:dark?'#889':'#555'}}>{lang==='hi'?(tk.task_hi||tk.taskHi||tk.task_name):(tk.task_name||tk.task)}</div>
                  <div className="text-xs mt-0.5" style={{color:dark?'#556':'#AAA'}}>{tk.quantity||tk.qty} pcs · ₹{tk.pay_per_pc||tk.pay}/pc = ₹{((tk.quantity||tk.qty)*(tk.pay_per_pc||tk.pay)).toFixed(0)}</div>
                </div>
                <div className="text-xs shrink-0" style={{color:dark?'#445':'#CCC'}}>Due: {tk.deadline}</div>
              </div>
              {selected===tk.id&&(
                <div className="mt-3 pt-3 border-t space-y-3" style={{borderColor:dark?'#2d3f52':'#EDE7DE'}}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-xl" style={{background:TC+'18'}}>👩</div>
                    <div>
                      <div className="font-bold text-sm" style={{color:dark?'#ddd':NV}}>{tk.saheli_name||'Assigned Saheli'}</div>
                      <BadgePill badge={(tk.saheli_score||tk.score||50)>=75?'Gold':(tk.saheli_score||tk.score||50)>=50?'Silver':'Bronze'}/>
                    </div>
                  </div>
                  {tk.status==='Completed'
                    ?<button onClick={()=>tasksAPI.update(tk.id,{status:'Approved'})} className="w-full py-2 rounded-xl text-sm font-black text-white" style={{background:SG}}>
                       ✓ Approve & Pay ₹{((tk.quantity||tk.qty)*(tk.pay_per_pc||tk.pay)).toFixed(0)}
                     </button>
                    :<div className="text-xs text-center py-2 rounded-xl" style={{background:AM+'14',color:AM}}>⏳ Waiting for photo proof</div>
                  }
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>
      {showPost&&(
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="rounded-2xl p-6 w-full max-w-sm space-y-3" style={{background:dark?'#1e2d3d':'#fff'}}>
            <div className="flex justify-between items-center">
              <span className="font-black" style={{color:dark?'#e8ddd0':NV}}>Post New Kaam</span>
              <button onClick={()=>setShowPost(false)}><X size={18}/></button>
            </div>
            {[
              {key:'company',   el:'select',   opts:['Flair Pens','Bodycare International','Fabco Bag','Numero Uno','Apache Footwear']},
              {key:'task_name', el:'input',    ph:'Task Description'},
              {key:'quantity',  el:'input',    ph:'Quantity (pcs)',    type:'number'},
              {key:'pay_per_pc',el:'input',    ph:'Pay per piece (₹)', type:'number'},
              {key:'deadline',  el:'input',    ph:'Deadline (e.g. 28 Mar)'},
            ].map(f=>(
              f.el==='select'
                ?<select key={f.key} value={form[f.key]} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))}
                   className="w-full border rounded-xl px-3 py-2.5 text-sm"
                   style={{background:dark?'#253545':'#f8f8f8',borderColor:dark?'#2d3f52':'#EDE7DE',color:dark?'#ddd':'#333'}}>
                   {f.opts.map(o=><option key={o}>{o}</option>)}
                 </select>
                :<input key={f.key} type={f.type||'text'} placeholder={f.ph} value={form[f.key]} onChange={e=>setForm(p=>({...p,[f.key]:e.target.value}))}
                   className="w-full border rounded-xl px-3 py-2.5 text-sm"
                   style={{background:dark?'#253545':'#f8f8f8',borderColor:dark?'#2d3f52':'#EDE7DE',color:dark?'#ddd':'#333'}}/>
            ))}
            <button onClick={submitTask} className="w-full py-2.5 rounded-xl font-black text-white" style={{background:TC}}>Post Kaam</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// SAHELI WORKER DASHBOARD
// ════════════════════════════════════════════════════════════════
export function SaheliDash({ dark, lang, user }) {
  const [profile] = useApi(()=>sahelisAPI.me().then(r=>({data:r.data})), {profile:{...FALLBACK_SAHELIS[0],...user},tasks:FALLBACK_TASKS.slice(0,2)});
  const w = profile?.profile || FALLBACK_SAHELIS[0];
  const myTasks = Array.isArray(profile?.tasks)&&profile.tasks.length ? profile.tasks : FALLBACK_TASKS.slice(0,2);
  const [msgs,   setMsgs]   = useState([]);
  const [idx,    setIdx]    = useState(0);
  const [botOn,  setBotOn]  = useState(false);
  const chatRef = useRef(null);
  const t=(en,hi)=>lang==='hi'?hi:en;

  useEffect(()=>{
    if(!botOn||idx>=WA_FLOW.length) return;
    const delay=idx===0?300:WA_FLOW[idx].from==='bot'?1100:700;
    const timer=setTimeout(()=>{ setMsgs(p=>[...p,WA_FLOW[idx]]); setIdx(p=>p+1); },delay);
    return ()=>clearTimeout(timer);
  },[botOn,idx]);
  useEffect(()=>{ if(chatRef.current) chatRef.current.scrollTop=chatRef.current.scrollHeight; },[msgs]);

  return (
    <div className="p-4 md:p-6 space-y-5">
      {/* Profile card */}
      <div className="rounded-2xl p-5 flex items-start gap-4" style={{background:`linear-gradient(135deg,${TC},#a02418)`}}>
        <div className="w-14 h-14 rounded-full flex items-center justify-center text-4xl shrink-0" style={{background:'rgba(255,255,255,0.18)'}}>👩</div>
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-xl font-black text-white" style={{fontFamily:'Georgia,serif'}}>{lang==='hi'?(w.name_hi||w.nameHi||w.name):w.name}</h2>
            <span className="px-2 py-0.5 rounded-full text-xs font-black" style={{background:AM,color:NV}}>🥇 Gold</span>
          </div>
          <div className="text-white/70 text-sm">{w.area} · Hope Town, Selaqui</div>
          <div className="mt-3 flex gap-5">
            {[{v:w.score||84,l:'Score'},{v:`₹${(w.earnings||4200).toLocaleString()}`,l:t('Earned','कमाई')},{v:w.tasks_done||w.tasks||12,l:t('Tasks','काम')}].map((s,i)=>(
              <div key={i} className="text-center">
                <div className="text-xl font-black text-white">{s.v}</div>
                <div className="text-xs text-white/60">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Score breakdown */}
      <Card dark={dark} className="p-4">
        <h3 className="font-bold text-sm mb-3" style={{color:dark?'#ccc':NV}}>{t('Score Breakdown','स्कोर विवरण')}</h3>
        {[
          {l:t('Task Accuracy','काम की सटीकता'),v:92,pts:28,c:TC},
          {l:t('Orders Generated','ऑर्डर जनरेट'),v:75,pts:33,c:AM},
          {l:t('Deliveries','डिलीवरी'),           v:68,pts:23,c:SG},
        ].map(s=>(
          <div key={s.l} className="mb-3">
            <div className="flex justify-between text-xs mb-1">
              <span style={{color:dark?'#889':'#666'}}>{s.l}</span>
              <span className="font-bold" style={{color:s.c}}>{s.pts} pts</span>
            </div>
            <div className="w-full rounded-full h-2" style={{background:dark?'#2d3f52':'#EEE'}}>
              <div className="h-2 rounded-full" style={{width:`${s.v}%`,background:s.c}}/>
            </div>
          </div>
        ))}
        <div className="mt-2 p-2 rounded-xl text-xs" style={{background:AM+'18',color:'#7A5800'}}>
          🚀 {t('16 more points to Gold Elite — microfinance unlocked!','16 और points से Gold Elite — माइक्रोफाइनेंस unlock!')}
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Active tasks */}
        <Card dark={dark} className="p-4">
          <h3 className="font-bold text-sm mb-3" style={{color:dark?'#ccc':NV}}>{t('Active Kaam','सक्रिय काम')}</h3>
          {myTasks.map(tk=>(
            <div key={tk.id} className="p-3 rounded-xl flex items-center justify-between mb-2" style={{background:dark?'#253545':'#F8F3EE'}}>
              <div>
                <div className="font-bold text-sm" style={{color:dark?'#ddd':NV}}>{tk.company}</div>
                <div className="text-xs" style={{color:dark?'#667':'#888'}}>{lang==='hi'?(tk.task_hi||tk.taskHi||tk.task_name):(tk.task_name||tk.task)} · {tk.quantity||tk.qty} pcs</div>
              </div>
              <div className="text-right">
                <div className="font-black text-sm" style={{color:TC}}>₹{((tk.quantity||tk.qty)*(tk.pay_per_pc||tk.pay)).toFixed(0)}</div>
                <StatusBadge status={tk.status}/>
              </div>
            </div>
          ))}
          <button className="w-full py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 mt-1" style={{background:TC+'14',color:TC}}>
            <Camera size={13}/> {t('Submit Photo Proof','फोटो प्रूफ भेजें')}
          </button>
        </Card>
        {/* Delivery pings */}
        <Card dark={dark} className="p-4">
          <h3 className="font-bold text-sm mb-3" style={{color:dark?'#ccc':NV}}>{t('Delivery Pings — ₹25 each','डिलीवरी पिंग — ₹25 प्रत्येक')}</h3>
          {[{id:'#D028',from:'Parvati Organics',to:'C-12 Block B'},{id:'#D029',from:'Sharma Bakery',to:'Near Hanuman Mandir'}].map(d=>(
            <div key={d.id} className="flex items-center justify-between p-3 rounded-xl mb-2" style={{background:dark?'#253545':'#F8F3EE'}}>
              <div>
                <div className="font-bold text-sm" style={{color:dark?'#ddd':NV}}>{d.from} → {d.to}</div>
                <div className="text-xs" style={{color:dark?'#556':'#AAA'}}>{d.id}</div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs" style={{color:SG}}>+₹25</span>
                <button className="px-3 py-1 rounded-lg text-xs font-black text-white" style={{background:SG}}>Accept</button>
              </div>
            </div>
          ))}
        </Card>
      </div>

      {/* WhatsApp bot */}
      <div className="rounded-2xl overflow-hidden" style={{border:`2.5px solid ${WA}`}}>
        <div className="flex items-center gap-3 p-3" style={{background:'#075E54'}}>
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-xl" style={{background:WA}}>🤖</div>
          <div>
            <div className="text-white font-black text-sm">Saheli WhatsApp Bot</div>
            <div className="text-green-200 text-xs">{t("Sunita's full journey — Hope Town, Selaqui","सुनीता की पूरी यात्रा — होप टाउन")}</div>
          </div>
          <button onClick={()=>{setBotOn(true);setMsgs([]);setIdx(0);}} className="ml-auto px-3 py-1.5 rounded-lg text-xs font-black text-white" style={{background:WA}}>
            {botOn?'↺ Replay':'▶ Play'}
          </button>
        </div>
        <div ref={chatRef} className="p-3 space-y-2 max-h-80 overflow-y-auto" style={{background:'#ECE5DD'}}>
          {!botOn&&<div className="text-center py-8 text-sm text-gray-400">{t('Press ▶ Play to see the journey','▶ Play दबाएं — सुनीता का पूरा सफर देखें')}</div>}
          {msgs.map((m,i)=>(
            <div key={i} className={`flex ${m.from==='user'?'justify-end':'justify-start'}`}>
              <div className="max-w-xs px-3 py-2 rounded-2xl text-sm shadow-sm whitespace-pre-wrap"
                style={{background:m.from==='user'?'#DCF8C6':'#fff',color:'#111',borderRadius:m.from==='user'?'18px 4px 18px 18px':'4px 18px 18px 18px'}}>
                {lang==='hi'?m.hi:m.en}
                <div className="text-right text-xs mt-0.5 opacity-40">{m.from==='user'?'Sunita ✓✓':'Bot'}</div>
              </div>
            </div>
          ))}
          {botOn&&idx<WA_FLOW.length&&(
            <div className="flex"><div className="px-4 py-2 rounded-2xl bg-white flex gap-1">
              {[0,1,2].map(i=><span key={i} className="w-1.5 h-1.5 rounded-full bg-gray-400 wa-dot inline-block" style={{animationDelay:`${i*0.15}s`}}/>)}
            </div></div>
          )}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════
// CUSTOMER SHOP
// ════════════════════════════════════════════════════════════════
export function CustomerDash({ dark, lang, voiceFilter, onVoiceHandled, user }) {
  const [products] = useApi(()=>productsAPI.list().then(r=>({data:r.data.products})), FALLBACK_PRODUCTS);
  const allProducts = Array.isArray(products)&&products.length ? products : FALLBACK_PRODUCTS;
  const [cart,      setCart]      = useState([]);
  const [filter,    setFilter]    = useState('All');
  const [search,    setSearch]    = useState('');
  const [step,      setStep]      = useState('browse');
  const [address,   setAddress]   = useState({name:user?.name||'',phone:'',block:'Block A',landmark:''});
  const [payMethod, setPayMethod] = useState('UPI');
  const [placing,   setPlacing]   = useState(false);
  const [orderId,   setOrderId]   = useState(null);
  const t=(en,hi)=>lang==='hi'?hi:en;

  useEffect(()=>{ if(voiceFilter){setFilter(voiceFilter);onVoiceHandled();} },[voiceFilter]);

  const filtered = allProducts.filter(p=>
    (filter==='All'||p.category===filter)&&
    (search===''||p.name.toLowerCase().includes(search.toLowerCase())||(p.name_hi||'').includes(search))
  );

  const addToCart = p => setCart(prev=>{ const ex=prev.find(c=>c.id===p.id); return ex?prev.map(c=>c.id===p.id?{...c,qty:c.qty+1}:c):[...prev,{...p,qty:1}]; });
  const updateQty = (id,d) => setCart(prev=>prev.map(c=>c.id===id?{...c,qty:Math.max(0,c.qty+d)}:c).filter(c=>c.qty>0));
  const cartTotal = cart.reduce((s,c)=>s+c.price*c.qty,0);
  const cartCount = cart.reduce((s,c)=>s+c.qty,0);

  const placeOrder = async () => {
    setPlacing(true);
    try {
      const res = await ordersAPI.place({
        items:       cart.map(c=>({id:c.id,qty:c.qty,price:c.price})),
        business_id: cart[0]?.business_id||1,
        address:     `${address.block}, ${address.landmark}`,
        block:       address.block,
        pay_method:  payMethod,
        total:       cartTotal+20,
      });
      setOrderId(res.data?.uuid||`#HT${Math.floor(1000+Math.random()*8999)}`);
    } catch {
      setOrderId(`#HT${Math.floor(1000+Math.random()*8999)}`);
    } finally { setPlacing(false); setStep('confirm'); }
  };

  // Confirm screen
  if(step==='confirm') return (
    <div className="p-6 flex flex-col items-center gap-5 text-center">
      <div className="w-20 h-20 rounded-full flex items-center justify-center text-5xl" style={{background:SG+'20'}}>✅</div>
      <div>
        <div className="text-2xl font-black" style={{color:dark?'#e8ddd0':NV,fontFamily:'Georgia,serif'}}>{t('Order Placed!','ऑर्डर हो गया!')}</div>
        <div className="text-base mt-1" style={{color:dark?'#667':'#666'}}>{t('Your order is confirmed.','आपका ऑर्डर confirm हो गया।')}</div>
      </div>
      <Card dark={dark} className="p-4 w-full">
        {cart.map(c=>(
          <div key={c.id} className="flex justify-between text-sm py-1.5 border-b" style={{borderColor:dark?'#2d3f52':'#F0EAE2'}}>
            <span style={{color:dark?'#bbb':'#555'}}>{lang==='hi'?(c.name_hi||c.nameHi):c.name} ×{c.qty}</span>
            <span className="font-black" style={{color:dark?'#e8ddd0':NV}}>₹{c.price*c.qty}</span>
          </div>
        ))}
        <div className="flex justify-between font-black mt-2">
          <span style={{color:dark?'#ccc':NV}}>Total</span><span style={{color:TC}}>₹{cartTotal+20}</span>
        </div>
      </Card>
      <Card dark={dark} className="p-3 w-full text-sm" style={{borderColor:AM+'50'}}>
        🚴 <strong style={{color:dark?'#e8ddd0':NV}}>Sunita Devi</strong>
        <span style={{color:dark?'#889':'#666'}}> {t('will deliver in 30–45 mins','30–45 मिनट में डिलीवरी होगी')}</span>
        <div className="text-xs mt-1" style={{color:dark?'#556':'#AAA'}}>Order ID: {orderId}</div>
      </Card>
      <button onClick={()=>{setStep('browse');setCart([]);}} className="px-6 py-2.5 rounded-xl font-black text-white" style={{background:NV}}>
        {t('Continue Shopping','खरीदारी जारी रखें')}
      </button>
    </div>
  );

  if(step==='payment') return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <button onClick={()=>setStep('address')} style={{color:dark?'#aaa':NV}}><ChevronRight size={18} className="rotate-180"/></button>
        <h3 className="font-black text-lg" style={{color:dark?'#e8ddd0':NV,fontFamily:'Georgia,serif'}}>{t('Payment','भुगतान')}</h3>
      </div>
      {[['UPI','📱 UPI / PhonePe / GPay'],['COD','💵 Cash on Delivery'],['Card','💳 Debit / Credit Card']].map(([v,l])=>(
        <label key={v} className="flex items-center gap-3 p-4 rounded-xl cursor-pointer"
          style={{background:payMethod===v?NV+'12':dark?'#253545':'#F8F3EE',border:`2px solid ${payMethod===v?NV:dark?'#2d3f52':'#EDE7DE'}`}}>
          <input type="radio" name="pay" checked={payMethod===v} onChange={()=>setPayMethod(v)}/>
          <span className="text-sm font-semibold" style={{color:dark?'#ddd':NV}}>{l}</span>
        </label>
      ))}
      {payMethod==='UPI'&&(
        <Card dark={dark} className="p-4 text-center">
          <div className="text-4xl mb-1">📲</div>
          <div className="font-black" style={{color:dark?'#e8ddd0':NV}}>saheli@ybl</div>
          <div className="text-xs" style={{color:dark?'#667':'#AAA'}}>Scan or pay via any UPI app</div>
        </Card>
      )}
      <Card dark={dark} className="p-3 flex justify-between font-black">
        <span style={{color:dark?'#ccc':NV}}>Total</span><span style={{color:TC}}>₹{cartTotal+20}</span>
      </Card>
      <button onClick={placeOrder} disabled={placing} className="w-full py-3 rounded-xl font-black text-white" style={{background:TC}}>
        {placing?<span className="flex items-center justify-center gap-2"><Spinner size={16} color="white"/> Processing…</span>:(lang==='hi'?`₹${cartTotal+20} का भुगतान`:`Pay ₹${cartTotal+20}`)}
      </button>
    </div>
  );

  if(step==='address') return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <button onClick={()=>setStep('cart')} style={{color:dark?'#aaa':NV}}><ChevronRight size={18} className="rotate-180"/></button>
        <h3 className="font-black text-lg" style={{color:dark?'#e8ddd0':NV,fontFamily:'Georgia,serif'}}>{t('Delivery Address','डिलीवरी पता')}</h3>
      </div>
      <Card dark={dark} className="p-3 flex items-center gap-2 text-sm" style={{borderColor:SG+'50'}}>
        <Navigation size={13} color={SG}/> <span style={{color:SG}}>Hope Town, Selaqui — Dehradun</span>
      </Card>
      {[{k:'name',l:t('Full Name','पूरा नाम'),p:'Amit Verma'},{k:'phone',l:t('Phone','फोन'),p:'98765XXXXX'},{k:'landmark',l:'Landmark',p:t('Near Hanuman Mandir','हनुमान मंदिर के पास')}].map(f=>(
        <div key={f.k}>
          <label className="text-xs font-bold block mb-1" style={{color:dark?'#889':'#666'}}>{f.l}</label>
          <input className="w-full border rounded-xl px-3 py-2.5 text-sm"
            style={{background:dark?'#253545':'#F8F3EE',borderColor:dark?'#2d3f52':'#EDE7DE',color:dark?'#ddd':'#333'}}
            placeholder={f.p} value={address[f.k]} onChange={e=>setAddress(a=>({...a,[f.k]:e.target.value}))}/>
        </div>
      ))}
      <div>
        <label className="text-xs font-bold block mb-1" style={{color:dark?'#889':'#666'}}>Block / Sector</label>
        <select className="w-full border rounded-xl px-3 py-2.5 text-sm"
          style={{background:dark?'#253545':'#F8F3EE',borderColor:dark?'#2d3f52':'#EDE7DE',color:dark?'#ddd':'#333'}}
          value={address.block} onChange={e=>setAddress(a=>({...a,block:e.target.value}))}>
          {['Block A','Block B','Block C','Sector 1','Sector 2','Selaqui Chowk','Near Gate 1','Near Gate 2'].map(b=><option key={b}>{b}</option>)}
        </select>
      </div>
      <button onClick={()=>setStep('payment')} className="w-full py-3 rounded-xl font-black text-white" style={{background:NV}}>
        {t('Proceed to Payment →','भुगतान पर जाएं →')}
      </button>
    </div>
  );

  if(step==='cart') return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <button onClick={()=>setStep('browse')} style={{color:dark?'#aaa':NV}}><ChevronRight size={18} className="rotate-180"/></button>
        <h3 className="font-black text-lg" style={{color:dark?'#e8ddd0':NV,fontFamily:'Georgia,serif'}}>{t('My Cart','मेरी टोकरी')}</h3>
        <span className="ml-auto text-xs" style={{color:dark?'#556':'#AAA'}}>{cartCount} items</span>
      </div>
      {cart.length===0
        ?<div className="text-center py-14"><div className="text-6xl mb-3">🧺</div><div style={{color:dark?'#556':'#AAA'}}>{t('Cart is empty','टोकरी खाली है')}</div></div>
        :<>
          {cart.map(c=>(
            <Card dark={dark} key={c.id} className="p-3 flex items-center gap-3">
              <div className="text-3xl w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{background:dark?'#253545':'#F8F3EE'}}>{c.emoji||'📦'}</div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm" style={{color:dark?'#ddd':NV}}>{lang==='hi'?(c.name_hi||c.nameHi):c.name}</div>
                <div className="text-xs" style={{color:dark?'#556':'#AAA'}}>{lang==='hi'?(c.biz_name_hi||c.bizHi):c.biz_name||c.biz}</div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={()=>updateQty(c.id,-1)} className="w-6 h-6 rounded-full text-xs font-black flex items-center justify-center" style={{background:dark?'#2d3f52':'#EEE'}}>−</button>
                <span className="w-5 text-center text-sm font-black" style={{color:dark?'#ddd':NV}}>{c.qty}</span>
                <button onClick={()=>updateQty(c.id,1)}  className="w-6 h-6 rounded-full text-xs font-black flex items-center justify-center text-white" style={{background:NV}}>+</button>
              </div>
              <div className="text-right shrink-0">
                <div className="font-black text-sm" style={{color:TC}}>₹{c.price*c.qty}</div>
                <button onClick={()=>setCart(p=>p.filter(x=>x.id!==c.id))}><Trash2 size={11} color="#CCC"/></button>
              </div>
            </Card>
          ))}
          <Card dark={dark} className="p-4 space-y-1.5">
            <div className="flex justify-between text-sm"><span style={{color:dark?'#889':'#666'}}>Subtotal</span><span style={{color:dark?'#ccc':NV}}>₹{cartTotal}</span></div>
            <div className="flex justify-between text-sm"><span style={{color:dark?'#889':'#666'}}>Delivery</span><span style={{color:SG}}>₹20</span></div>
            <div className="flex justify-between font-black"><span style={{color:dark?'#ccc':NV}}>Total</span><span style={{color:TC}}>₹{cartTotal+20}</span></div>
          </Card>
          <Card dark={dark} className="p-3 text-xs flex items-center gap-2" style={{borderColor:AM+'50'}}>
            <Bike size={13} color={AM}/><span style={{color:dark?'#bbb':'#666'}}>Delivered by <strong>Sunita Devi</strong>, Block A · Hope Town</span>
          </Card>
          <button onClick={()=>setStep('address')} className="w-full py-3 rounded-xl font-black text-white" style={{background:TC}}>
            {t('Place Order →','ऑर्डर दें →')}
          </button>
        </>
      }
    </div>
  );

  // Browse
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-black text-xl" style={{color:dark?'#e8ddd0':NV,fontFamily:'Georgia,serif'}}>{t('Shop · Hope Town','खरीदारी करें')}</h2>
        <button onClick={()=>setStep('cart')} className="relative flex items-center gap-1.5 px-3 py-2 rounded-xl font-black text-sm text-white" style={{background:SG}}>
          <ShoppingCart size={14}/> {t('Cart','टोकरी')}
          {cartCount>0&&<span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full text-xs flex items-center justify-center font-black" style={{background:TC,color:'white'}}>{cartCount}</span>}
        </button>
      </div>
      <Card dark={dark} className="flex items-center gap-2 px-3 py-2">
        <Search size={14} color={dark?'#556':'#CCC'}/>
        <input className="flex-1 text-sm outline-none bg-transparent" placeholder={t('Search products…','उत्पाद खोजें…')}
          style={{color:dark?'#ddd':'#333'}} value={search} onChange={e=>setSearch(e.target.value)}/>
        {search&&<button onClick={()=>setSearch('')}><X size={13}/></button>}
      </Card>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map(c=>(
          <button key={c} onClick={()=>setFilter(c)}
            className="px-3 py-1.5 rounded-full text-xs font-black whitespace-nowrap"
            style={{background:filter===c?NV:dark?'#1e2d3d':'#F0E9E0',color:filter===c?'white':dark?'#889':'#666',border:`1.5px solid ${filter===c?NV:dark?'#2d3f52':'#EDE7DE'}`}}>
            {c}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        {filtered.map(p=>{
          const inC=cart.find(c=>c.id===p.id);
          return (
            <Card dark={dark} key={p.id} className="overflow-hidden flex flex-col">
              <div className="h-24 flex items-center justify-center text-5xl" style={{background:dark?'#253545':'#F8F3EE'}}>{p.emoji||'📦'}</div>
              <div className="p-3 flex flex-col flex-1 gap-1">
                <div className="font-black text-sm leading-tight" style={{color:dark?'#ddd':NV}}>{lang==='hi'?(p.name_hi||p.nameHi):p.name}</div>
                <div className="text-xs" style={{color:dark?'#556':'#AAA'}}>{lang==='hi'?(p.biz_name_hi||p.bizHi):(p.biz_name||p.biz)}</div>
                <div className="mt-auto pt-2 flex items-center justify-between">
                  <span className="font-black text-base" style={{color:TC}}>₹{p.price}</span>
                  {inC
                    ?<div className="flex items-center gap-1">
                       <button onClick={()=>updateQty(p.id,-1)} className="w-6 h-6 rounded-full text-xs font-black flex items-center justify-center" style={{background:dark?'#2d3f52':'#EEE'}}>−</button>
                       <span className="w-5 text-center text-xs font-black" style={{color:dark?'#ddd':NV}}>{inC.qty}</span>
                       <button onClick={()=>updateQty(p.id,1)}  className="w-6 h-6 rounded-full text-xs font-black flex items-center justify-center text-white" style={{background:NV}}>+</button>
                     </div>
                    :<button onClick={()=>addToCart(p)} className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-black text-white" style={{background:SG}}>
                       <Plus size={10}/> {t('Add','जोड़ें')}
                     </button>
                  }
                </div>
                {(p.ambassador||p.biz_name)&&<div className="text-xs" style={{color:SG}}>🛍️ {p.ambassador||'Local Saheli'}</div>}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
