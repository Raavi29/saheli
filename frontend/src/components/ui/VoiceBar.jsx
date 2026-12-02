// src/components/ui/VoiceBar.jsx
import { useState, useRef, useCallback } from 'react';
import { Mic, MicOff, Globe } from 'lucide-react';
import { Card } from './index';
import { NV, TC, SG, AM } from '../../data/constants';

const COMMANDS = [
  { keys:['bakery','बेकरी','bread','रोटी'],       fn:(cb)=>cb('filter','Bakery'),    label:'🥐 Showing Bakery' },
  { keys:['organic','ऑर्गेनिक','honey','शहद'],    fn:(cb)=>cb('filter','Organic'),   label:'🌿 Showing Organic' },
  { keys:['kurti','कुर्ती','clothes','कपड़े'],      fn:(cb)=>cb('filter','Clothing'),  label:'👗 Showing Clothing' },
  { keys:['kitchen','rajma','chips','pahadi'],     fn:(cb)=>cb('filter','Home Kitchen'),label:'🍳 Showing Home Kitchen' },
  { keys:['cart','टोकरी','checkout','pay'],        fn:(cb)=>cb('cart'),              label:'🛒 Opening cart' },
  { keys:['order','ऑर्डर','shop','खरीद'],          fn:(cb)=>cb('shop'),              label:'🛍️ Opening shop' },
  { keys:['map','नक्शा','admin','dashboard'],       fn:(cb)=>cb('admin'),             label:'🗺️ Opening map' },
  { keys:['factory','kaam','काम'],                 fn:(cb)=>cb('factory'),           label:'🏭 Opening factory' },
];

export default function VoiceBar({ lang, dark, onCmd }) {
  const [listening, setListening] = useState(false);
  const [status,    setStatus]    = useState('idle');
  const [transcript,setTranscript]= useState('');
  const [result,    setResult]    = useState('');
  const recogRef = useRef(null);

  const process = useCallback((txt) => {
    const lower = txt.toLowerCase();
    for (const cmd of COMMANDS) {
      if (cmd.keys.some(k => lower.includes(k))) {
        cmd.fn(onCmd);
        setResult(cmd.label);
        setStatus('result');
        setTimeout(() => setStatus('idle'), 3000);
        return;
      }
    }
    setResult(`"${txt}" — no command matched`);
    setStatus('result');
    setTimeout(() => setStatus('idle'), 3000);
  }, [onCmd]);

  const start = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setResult('⚠️ Voice needs Chrome'); setStatus('result'); return; }
    const r = new SR();
    r.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    r.interimResults = true;
    recogRef.current = r;
    r.onstart  = () => { setListening(true); setStatus('listening'); setTranscript(''); };
    r.onresult = (e) => {
      let t = '';
      for (let i = e.resultIndex; i < e.results.length; i++) t += e.results[i][0].transcript;
      setTranscript(t);
      if (e.results[e.results.length - 1].isFinal) { setStatus('processing'); process(t); }
    };
    r.onerror  = () => { setResult("Didn't catch that"); setStatus('result'); setListening(false); };
    r.onend    = () => setListening(false);
    r.start();
  }, [lang, process]);

  const stop = () => { recogRef.current?.stop(); setListening(false); setStatus('idle'); };

  return (
    <Card dark={dark} className="flex items-center gap-3 px-3 py-2">
      <button onClick={listening ? stop : start}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-xs text-white shrink-0"
        style={{ background: listening ? TC : NV, minWidth: 105 }}>
        {listening
          ? <><MicOff size={13} /> {lang === 'hi' ? 'बंद करें' : 'Stop'}</>
          : <><Mic size={13} />    {lang === 'hi' ? 'बोलें'    : 'Voice'}</>}
      </button>

      {/* Waveform or hint */}
      <div className="flex-1 min-w-0 flex items-center gap-2">
        {status === 'listening' && (
          <>
            <span className="text-xs font-semibold shrink-0" style={{ color: TC }}>
              {lang === 'hi' ? 'सुन रहे हैं…' : 'Listening…'}
            </span>
            <div className="flex items-end gap-0.5 h-5">
              {[0,1,2,3,4].map(i => (
                <div key={i} className="w-1 rounded-full voice-bar"
                  style={{ height: 8 + i * 3, background: TC, animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
            {transcript && <span className="text-xs italic truncate" style={{ color: dark ? '#889' : '#888' }}>{transcript}</span>}
          </>
        )}
        {status === 'result'     && <span className="text-xs font-semibold" style={{ color: SG }}>{result}</span>}
        {status === 'processing' && <span className="text-xs" style={{ color: AM }}>⚙️ Processing…</span>}
        {status === 'idle'       && (
          <span className="text-xs truncate" style={{ color: dark ? '#556677' : '#BBB' }}>
            {lang === 'hi' ? "बोलें: 'order bread' या 'bakery दिखाओ'" : "Say: 'order bread' · 'show bakery' · 'open map'"}
          </span>
        )}
      </div>

      <Globe size={13} color={dark ? '#445566' : '#DDD'} className="shrink-0" />
      <span className="text-xs font-black px-2 py-0.5 rounded-full shrink-0"
        style={{ background: dark ? '#2d3f52' : '#EDE7DE', color: dark ? '#aabbcc' : '#666' }}>
        {lang === 'hi' ? 'हिं' : 'EN'}
      </span>
    </Card>
  );
}
