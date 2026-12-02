// src/data/constants.js
export const TC = '#C0392B';
export const NV = '#1A2A3A';
export const SG = '#6B8F6B';
export const AM = '#D4920A';
export const WA = '#25D366';
export const CATEGORIES = ['All','Bakery','Organic','Clothing','Home Kitchen'];

export const ROLES = {
  admin:    { label:'Administrator',   labelHi:'प्रशासक',           color:'#7C3AED' },
  business: { label:'Local Business',  labelHi:'स्थानीय व्यापार',    color:'#C0392B' },
  factory:  { label:'Factory/Company', labelHi:'कारखाना',            color:'#1A2A3A' },
  saheli:   { label:'Saheli Worker',   labelHi:'सहेली वर्कर',        color:'#6B8F6B' },
  user:     { label:'Customer',        labelHi:'ग्राहक',              color:'#D4920A' },
};

export const DEMO_ACCOUNTS = [
  { id:1, role:'admin',    name:'Parneet Kaur',  name_hi:'परनीत कौर',    email:'admin@saheli.in',   password:'admin123',   area:'Head Office, Dehradun' },
  { id:2, role:'business', name:'Rajesh Sharma', name_hi:'राजेश शर्मा',  email:'sharma@saheli.in',  password:'biz123',     area:'Hope Town Chowk, Selaqui' },
  { id:3, role:'factory',  name:'Vikram Mehta',  name_hi:'विक्रम मेहता',  email:'flair@saheli.in',   password:'factory123', area:'Selaqui Industrial Area' },
  { id:4, role:'saheli',   name:'Sunita Devi',   name_hi:'सुनीता देवी',  email:'sunita@saheli.in',  password:'saheli123',  area:'Block A, Hope Town' },
  { id:5, role:'user',     name:'Amit Verma',    name_hi:'अमित वर्मा',    email:'amit@saheli.in',    password:'user123',    area:'Sector 2, Hope Town' },
];

// Hope Town, Selaqui coordinates
export const HOPE_TOWN = { lat: 30.3165, lng: 77.9010 };

export const MAP_PINS = [
  { lat:30.3172, lng:77.9005, type:'biz',     label:"Sharma Ji Ki Bakery",      labelHi:'शर्मा जी की बेकरी',  color:TC },
  { lat:30.3158, lng:77.9025, type:'biz',     label:"Parvati Organics",         labelHi:'पार्वती ऑर्गेनिक्स', color:TC },
  { lat:30.3180, lng:77.9018, type:'biz',     label:"Ridhi Boutique",           labelHi:'रिधि बुटीक',         color:TC },
  { lat:30.3162, lng:77.8995, type:'biz',     label:"Himalayan Home Foods",     labelHi:'हिमालयन होम फूड्स',  color:TC },
  { lat:30.3165, lng:77.9000, type:'saheli',  label:"Sunita Devi (Gold 🥇)",    labelHi:'सुनीता देवी',        color:AM },
  { lat:30.3180, lng:77.9020, type:'saheli',  label:"Kavita Rawat (Silver 🥈)", labelHi:'कविता रावत',         color:SG },
  { lat:30.3150, lng:77.9010, type:'saheli',  label:"Rekha Negi (Gold 🥇)",     labelHi:'रेखा नेगी',          color:AM },
  { lat:30.3170, lng:77.8990, type:'saheli',  label:"Priya Sharma (Bronze 🥉)", labelHi:'प्रिया शर्मा',        color:'#CD7F32' },
  { lat:30.3190, lng:77.8980, type:'saheli',  label:"Anita Joshi (Bronze 🥉)",  labelHi:'अनिता जोशी',         color:'#CD7F32' },
  { lat:30.3155, lng:77.9035, type:'factory', label:"Selaqui Industrial Area",  labelHi:'सेलाकुई इंडस्ट्रियल', color:NV },
  { lat:30.3195, lng:77.9055, type:'gate',    label:"Selaqui Gate 1",           labelHi:'सेलाकुई गेट 1',       color:'#888' },
];

export const WA_FLOW = [
  { from:'bot',  en:"Namaste! 🙏 Saheli mein aapka swagat hai.\nMain aapki Saheli Bot hoon.\nKya aap Hope Town, Selaqui ki Saheli banna chahti hain?",                                      hi:"नमस्ते! 🙏 सहेली में आपका स्वागत है।\nमैं आपकी सहेली बॉट हूँ।\nक्या आप होप टाउन, सेलाकुई की सहेली बनना चाहती हैं?" },
  { from:'user', en:"Haan, main join karna chahti hoon",                                                                                                                                     hi:"हाँ, मैं join करना चाहती हूँ" },
  { from:'bot',  en:"Bahut accha! 🌸 Apna naam aur block batayein",                                                                                                                          hi:"बहुत अच्छा! 🌸 अपना नाम और ब्लॉक बताएं" },
  { from:'user', en:"Sunita Devi, Block A, Hope Town",                                                                                                                                       hi:"सुनीता देवी, ब्लॉक A, होप टाउन" },
  { from:'bot',  en:"✅ Sunita ji, aapka Saheli account ban gaya!\nScore: 0 (Bronze 🥉) | Area: Hope Town\n\nAaj ek Kaam uplabdh hai 👇",                                                   hi:"✅ सुनीता जी, आपका अकाउंट बन गया!\nस्कोर: 0 (Bronze 🥉)\n\nआज एक काम उपलब्ध है 👇" },
  { from:'bot',  en:"🏭 *Flair Pens — Pen Cap Assembly*\n500 pcs | ₹3.5/pc = ₹1,750\nPickup: Selaqui Gate 2 | Due: 28 Mar\n\nAccept? *HAAN* ya *NAHI*",                                    hi:"🏭 *फ्लेयर पेन्स — पेन कैप असेंबली*\n500 पीस | ₹3.5/पीस = ₹1,750\nPickup: सेलाकुई गेट 2\n\nAccept? *HAAN* या *NAHI*" },
  { from:'user', en:"HAAN",                                                                                                                                                                  hi:"हाँ" },
  { from:'bot',  en:"✅ Kaam assign! Kal 9am Gate 2 par saamaan lo.\nPayment weekly UPI par. 💰",                                                                                            hi:"✅ काम assign! कल 9 बजे गेट 2 पर सामान लो। Payment UPI पर 💰" },
  { from:'user', en:"[Photo submitted ✓]",                                                                                                                                                   hi:"[फोटो भेजी ✓]" },
  { from:'bot',  en:"📸 Proof received! Kavita ji verify karengi. ⏳",                                                                                                                       hi:"📸 प्रूफ मिला! कविता जी verify करेंगी। ⏳" },
  { from:'bot',  en:"🎉 Verified! ₹1,750 UPI par aa rahe hain.\nScore: 0 → *28* 🚀",                                                                                                        hi:"🎉 Verified! ₹1,750 UPI पर आ रहे हैं। स्कोर: 0 → *28* 🚀" },
  { from:'bot',  en:"🛍️ Sharma Ji Ki Bakery ki Ambassador banein?\nEarning: ₹15-40/order\n*HAAN* ya *NAHI*",                                                                                hi:"🛍️ शर्मा जी की बेकरी की Ambassador बनें?\nकमाई: ₹15-40/ऑर्डर\n*HAAN* या *NAHI*" },
  { from:'user', en:"HAAN",                                                                                                                                                                  hi:"हाँ" },
  { from:'bot',  en:"🌟 Ambassador ban gayi!\nhttps://saheli.in/r/sunita-hopetown\nWhatsApp Status par share karein! 💫",                                                                    hi:"🌟 Ambassador बन गईं!\nhttps://saheli.in/r/sunita-hopetown\nWhatsApp Status पर share करें! 💫" },
  { from:'bot',  en:"📦 Delivery ping! ₹25 milenge.\nPickup: Parvati Organics → Drop: C-12 Block B\n*DELIVER* ya *SKIP*",                                                                   hi:"📦 Delivery ping! ₹25 मिलेंगे। *DELIVER* या *SKIP*" },
  { from:'user', en:"DELIVER",                                                                                                                                                               hi:"DELIVER" },
  { from:'bot',  en:"👏 Shukriya! Earning: ₹25 ✅\nScore: 28 → *45* 🏆",                                                                                                                   hi:"👏 शुक्रिया! कमाई: ₹25 ✅ स्कोर: 28 → *45* 🏆" },
];

export const FALLBACK_REVENUE = [
  { month:'Oct', subscriptions:8970,  tasks:6800,  commissions:4200,  delivery:2100 },
  { month:'Nov', subscriptions:11940, tasks:8400,  commissions:5600,  delivery:2800 },
  { month:'Dec', subscriptions:14910, tasks:10200, commissions:7200,  delivery:3500 },
  { month:'Jan', subscriptions:18780, tasks:12800, commissions:9400,  delivery:4200 },
  { month:'Feb', subscriptions:22440, tasks:15600, commissions:11800, delivery:5100 },
  { month:'Mar', subscriptions:26100, tasks:18400, commissions:14200, delivery:6200 },
];

export const FALLBACK_PRODUCTS = [
  { id:1, name:'Butter Croissant', name_hi:'बटर क्रोइसां',   biz_name:'Sharma Ji Ki Bakery', biz_name_hi:'शर्मा जी की बेकरी',  price:120, category:'Bakery',       emoji:'🥐', business_id:1 },
  { id:2, name:'Whole Wheat Loaf', name_hi:'गेहूं की रोटी',   biz_name:'Sharma Ji Ki Bakery', biz_name_hi:'शर्मा जी की बेकरी',  price:180, category:'Bakery',       emoji:'🍞', business_id:1 },
  { id:3, name:'Mustard Honey Jar',name_hi:'सरसों-शहद जार',   biz_name:'Parvati Organics',    biz_name_hi:'पार्वती ऑर्गेनिक्स', price:280, category:'Organic',      emoji:'🍯', business_id:2 },
  { id:4, name:'Turmeric 500g',    name_hi:'हल्दी पाउडर',     biz_name:'Parvati Organics',    biz_name_hi:'पार्वती ऑर्गेनिक्स', price:160, category:'Organic',      emoji:'🌿', business_id:2 },
  { id:5, name:'Cotton Kurti (L)', name_hi:'कॉटन कुर्ती',      biz_name:'Ridhi Boutique',      biz_name_hi:'रिधि बुटीक',         price:650, category:'Clothing',     emoji:'👗', business_id:3 },
  { id:6, name:'Rajma Masala Pack',name_hi:'राजमा मसाला',      biz_name:'Himalayan Home Foods',biz_name_hi:'हिमालयन होम फूड्स',  price:140, category:'Home Kitchen', emoji:'🫘', business_id:4 },
  { id:7, name:'Pahadi Chips',     name_hi:'पहाड़ी चिप्स',     biz_name:'Himalayan Home Foods',biz_name_hi:'हिमालयन होम फूड्स',  price:80,  category:'Home Kitchen', emoji:'🥔', business_id:4 },
  { id:8, name:'Rose Face Pack',   name_hi:'गुलाब फेस पैक',   biz_name:'Parvati Organics',    biz_name_hi:'पार्वती ऑर्गेनिक्स', price:220, category:'Organic',      emoji:'🌹', business_id:2 },
];

export const FALLBACK_TASKS = [
  { id:1, company:'Flair Pens',            task_name:'Pen cap assembly', task_hi:'पेन कैप असेंबली', quantity:500, pay_per_pc:3.5, deadline:'28 Mar', saheli_name:'Sunita Devi',  status:'In Progress' },
  { id:2, company:'Bodycare International',task_name:'Lotion labelling', task_hi:'लोशन लेबलिंग',    quantity:300, pay_per_pc:4.0, deadline:'27 Mar', saheli_name:'Rekha Negi',   status:'Completed' },
  { id:3, company:'Fabco Bag',             task_name:'Stitching check',  task_hi:'सिलाई जांच',       quantity:150, pay_per_pc:6.0, deadline:'29 Mar', saheli_name:'Kavita Rawat', status:'Pending' },
  { id:4, company:'Numero Uno',            task_name:'Tag pinning',      task_hi:'टैग लगाना',         quantity:400, pay_per_pc:2.5, deadline:'30 Mar', saheli_name:'Priya Sharma', status:'In Progress' },
  { id:5, company:'Apache Footwear',       task_name:'Sole inspection',  task_hi:'सोल जांच',          quantity:200, pay_per_pc:5.0, deadline:'28 Mar', saheli_name:'Anita Joshi',  status:'Pending' },
];

export const FALLBACK_SAHELIS = [
  { id:1, name:'Sunita Devi',  name_hi:'सुनीता देवी',  score:84, badge:'Gold',   earnings:4200, tasks_done:12, orders_gen:28, deliveries:9,  area:'Block A',       lat:30.3165, lng:77.9000 },
  { id:2, name:'Kavita Rawat', name_hi:'कविता रावत',   score:71, badge:'Silver', earnings:3100, tasks_done:9,  orders_gen:19, deliveries:6,  area:'Gate 1',        lat:30.3180, lng:77.9020 },
  { id:3, name:'Meena Bisht',  name_hi:'मीना बिष्ट',   score:62, badge:'Silver', earnings:2400, tasks_done:7,  orders_gen:14, deliveries:4,  area:'Sector 2',      lat:30.3150, lng:77.9010 },
  { id:4, name:'Priya Sharma', name_hi:'प्रिया शर्मा',  score:45, badge:'Bronze', earnings:1200, tasks_done:4,  orders_gen:8,  deliveries:2,  area:'Lane 7',        lat:30.3170, lng:77.8990 },
  { id:5, name:'Rekha Negi',   name_hi:'रेखा नेगी',    score:88, badge:'Gold',   earnings:5600, tasks_done:15, orders_gen:33, deliveries:12, area:'Selaqui Chowk', lat:30.3155, lng:77.9035 },
  { id:6, name:'Anita Joshi',  name_hi:'अनिता जोशी',   score:55, badge:'Bronze', earnings:1800, tasks_done:5,  orders_gen:11, deliveries:3,  area:'Block C',       lat:30.3190, lng:77.8980 },
];

export const FALLBACK_ACTIVITY = [
  { id:1, type:'delivery', message:'Sunita delivered order #1042 at Selaqui Chowk',          message_hi:'सुनीता ने ऑर्डर #1042 सेलाकुई चौक पर डिलीवर किया', created_at:'2m ago' },
  { id:2, type:'task',     message:'Rekha submitted proof for Bodycare labelling (300 pcs)', message_hi:'रेखा ने बॉडीकेयर लेबलिंग का प्रूफ भेजा',               created_at:'5m ago' },
  { id:3, type:'commerce', message:"Priya's referral — ₹340 order at Sharma Ji Bakery",     message_hi:'प्रिया के रेफरल से ₹340 का ऑर्डर',                     created_at:'12m ago' },
  { id:4, type:'score',    message:"Kavita's Saheli Score rose to 71 — Silver badge 🥈",     message_hi:'कविता का स्कोर 71 हुआ — Silver बैज 🥈',                 created_at:'18m ago' },
  { id:5, type:'task',     message:'New task: Flair Pens — 500 pen caps @ ₹3.5/pc',          message_hi:'नया काम: फ्लेयर पेन्स — 500 पेन कैप',                  created_at:'24m ago' },
  { id:6, type:'delivery', message:'Meena completed a delivery — earned ₹25',                message_hi:'मीना ने डिलीवरी की — ₹25 मिली',                        created_at:'31m ago' },
  { id:7, type:'commerce', message:'Parvati Organics got 3 orders via Rekha WhatsApp',        message_hi:'पार्वती ऑर्गेनिक्स को रेखा के WhatsApp से 3 ऑर्डर',    created_at:'45m ago' },
];

export const FALLBACK_SURVEY = {
  byBlock: [
    { block:'Block A',       responses:48, grocery_pct:90, food_pct:78, tailor_pct:64, organic_pct:72, avg_spend:4200, premium_pct:66 },
    { block:'Block B',       responses:48, grocery_pct:86, food_pct:74, tailor_pct:60, organic_pct:68, avg_spend:3800, premium_pct:60 },
    { block:'Block C',       responses:48, grocery_pct:88, food_pct:76, tailor_pct:62, organic_pct:70, avg_spend:4000, premium_pct:64 },
    { block:'Sector 1',      responses:48, grocery_pct:84, food_pct:72, tailor_pct:58, organic_pct:66, avg_spend:3600, premium_pct:58 },
    { block:'Sector 2',      responses:48, grocery_pct:92, food_pct:80, tailor_pct:66, organic_pct:74, avg_spend:4400, premium_pct:68 },
    { block:'Selaqui Chowk', responses:48, grocery_pct:82, food_pct:70, tailor_pct:56, organic_pct:64, avg_spend:3400, premium_pct:56 },
  ],
  workshopInterest: [
    { subject:'Packaging Work',      interest:91 },
    { subject:'Stitching/Tailoring', interest:82 },
    { subject:'Cooking/Tiffin',      interest:78 },
    { subject:'WhatsApp Business',   interest:74 },
    { subject:'Digital Payments',    interest:67 },
  ],
  totalResponses: 288,
};
