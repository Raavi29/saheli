import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context';

const CHAT = [
  ['bot', 'Namaste! 🙏 I am the Saheli bot. Would you like to join as a Saheli in Hope Town?', 'नमस्ते! 🙏 मैं सहेली बॉट हूँ। क्या आप होप टाउन की सहेली बनना चाहती हैं?'],
  ['me', 'Yes, I want to join', 'हाँ, मैं जुड़ना चाहती हूँ'],
  ['bot', 'Very good! 🌸 Send me your name and block.', 'बहुत अच्छा! 🌸 अपना नाम और ब्लॉक बताएं।'],
  ['me', 'Sunita Devi, Block A', 'सुनीता देवी, ब्लॉक A'],
  ['bot', '✅ Your account is ready. There is work today:\n🏭 Pen cap assembly, 200 pieces, ₹700\nReply YES or NO.', '✅ आपका खाता बन गया। आज एक काम है:\n🏭 पेन कैप असेंबली, 200 पीस, ₹700\nहाँ या नहीं लिखें।'],
  ['me', 'YES', 'हाँ'],
  ['bot', 'The work is yours. Send a photo when it is finished. 📸', 'काम आपका हुआ। पूरा होने पर फोटो भेजें। 📸'],
  ['me', '📷 Photo', '📷 फोटो'],
  ['bot', '🎉 The factory approved it. ₹700 added to your earnings.', '🎉 फैक्टरी ने पास कर दिया। ₹700 आपकी कमाई में जुड़ गए।'],
];

/** A scripted example, not a connected bot. */
export default function WhatsAppIdea() {
  const { t } = useApp();
  const [shown, setShown] = useState(0);
  const box = useRef(null);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
    if (shown === 0 || shown >= CHAT.length) return undefined;
    const id = setTimeout(() => setShown((n) => n + 1), 1200);
    return () => clearTimeout(id);
  }, [shown]);
  return (
    <section className="card stack">
      <h2>{t('Idea for later: the same steps on WhatsApp', 'आगे का विचार: यही सब WhatsApp पर')}</h2>
      <p>{t('This is a written example of how it could look. No WhatsApp account is connected.', 'यह सिर्फ़ एक लिखा हुआ उदाहरण है। अभी कोई WhatsApp खाता नहीं जुड़ा है।')}</p>
      {shown > 0 && (
        <ol className="chat" ref={box} aria-live="polite">
          {CHAT.slice(0, shown).map(([from, en, hi]) => <li key={en} className={from}>{t(en, hi)}</li>)}
        </ol>
      )}
      <div><button onClick={() => setShown(1)}>{shown ? t('Play again', 'फिर चलाएं') : t('Play the example', 'उदाहरण चलाएं')}</button></div>
    </section>
  );
}
