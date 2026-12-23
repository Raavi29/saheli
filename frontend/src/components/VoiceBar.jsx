import { useEffect, useRef, useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { useApp } from '../context';

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

/** onHeard gets the words and says whether it understood them. */
export default function VoiceBar({ onHeard }) {
  const { t, lang } = useApp();
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState('');
  const mic = useRef(null);
  useEffect(() => () => mic.current?.abort(), []);
  if (!Recognition) return null;

  const listen = () => {
    const r = new Recognition();
    mic.current = r;
    r.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    r.interimResults = true;
    r.onstart = () => { setListening(true); setNote(''); };
    r.onend = () => setListening(false);
    r.onerror = (e) => {
      if (e.error === 'aborted') return;
      setNote(e.error === 'not-allowed'
        ? t('Allow the microphone in your browser to use voice.', 'आवाज़ के लिए ब्राउज़र में माइक्रोफ़ोन चालू करें।')
        : t('I did not catch that. Try again.', 'समझ नहीं आया। फिर से बोलें।'));
    };
    r.onresult = (e) => {
      const said = [...e.results].map((x) => x[0].transcript).join(' ');
      if (!e.results[e.results.length - 1].isFinal) return setNote(said);
      setNote(onHeard(said) ? `“${said}”` : t(`I do not know what to do with “${said}”.`, `“${said}” समझ नहीं आया।`));
    };
    r.start();
  };

  return (
    <div className="voice">
      <button className={listening ? 'primary' : ''} onClick={listening ? () => mic.current.stop() : listen}>
        {listening ? <Square size={16} aria-hidden /> : <Mic size={16} aria-hidden />}
        {listening ? t('Stop', 'रुकें') : t('Speak', 'बोलें')}
      </button>
      <span role="status">{note || (listening ? t('Listening', 'सुन रहे हैं') : t('Try “order honey” or “open cart”', '“शहद ऑर्डर करो” या “टोकरी खोलो” बोलें'))}</span>
    </div>
  );
}
