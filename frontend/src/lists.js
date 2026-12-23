export const HOPE_TOWN = [30.3165, 77.901];
export const CATEGORIES = { Bakery: 'बेकरी', Organic: 'ऑर्गेनिक', Clothing: 'कपड़े', 'Home Kitchen': 'घर का खाना' };
export const BLOCKS = ['Block A', 'Block B', 'Block C', 'Sector 1', 'Sector 2', 'Selaqui Chowk', 'Near Gate 1', 'Near Gate 2'];

export const ROLES = {
  admin: { label: 'Administrator', hi: 'प्रशासक', emoji: '🛡️' },
  business: { label: 'Local shop', hi: 'स्थानीय दुकान', emoji: '🏪' },
  factory: { label: 'Factory', hi: 'फैक्टरी', emoji: '🏭' },
  saheli: { label: 'Saheli', hi: 'सहेली', emoji: '👩' },
  user: { label: 'Customer', hi: 'ग्राहक', emoji: '🛒' },
};

export const STATUS = {
  placed: ['Waiting for the shop', 'दुकान के जवाब का इंतज़ार', 'wait'],
  confirmed: ['Being packed', 'पैक हो रहा है', 'move'],
  delivering: ['On the way', 'रास्ते में', 'move'],
  delivered: ['Delivered', 'पहुँच गया', 'done'],
  cancelled: ['Cancelled', 'रद्द', 'off'],
  open: ['Nobody has taken it yet', 'अभी किसी ने नहीं लिया', 'wait'],
  working: ['Being done', 'काम चल रहा है', 'move'],
  submitted: ['Photo to check', 'फोटो जाँचनी है', 'wait'],
  approved: ['Approved and paid', 'पास, पैसे मिले', 'done'],
};

export const rupees = (n) => `₹${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

/** Database times are UTC without saying so. */
export const when = (utc, lang) => new Date(`${utc.replace(' ', 'T')}Z`)
  .toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
export const day = (date, lang) => new Date(`${date}T00:00:00`)
  .toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short' });
