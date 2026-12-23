// Works out what someone wants from what they said, in English, Hindi or a mix.
const RULES = [
  { words: ['cart', 'basket', 'checkout', 'टोकरी', 'कार्ट'], go: 'shop', open: 'cart' },
  { words: ['my order', 'track', 'where is', 'मेरे ऑर्डर', 'मेरा ऑर्डर', 'कहाँ है', 'कहां है'], go: 'orders' },
  { words: ['bakery', 'cake', 'बेकरी', 'केक'], go: 'shop', category: 'Bakery' },
  { words: ['organic', 'ऑर्गेनिक'], go: 'shop', category: 'Organic' },
  { words: ['clothes', 'clothing', 'कपड़े', 'कपडे'], go: 'shop', category: 'Clothing' },
  { words: ['kitchen', 'home food', 'घर का खाना'], go: 'shop', category: 'Home Kitchen' },
  { words: ['delivery', 'deliveries', 'डिलीवरी'], go: 'saheli' },
  { words: ['factory', 'work', 'kaam', 'फैक्टरी', 'काम'], go: 'saheli' },
  { words: ['shop', 'buy', 'order', 'दुकान', 'खरीद', 'ऑर्डर'], go: 'shop' },
];
const SMALL_WORDS = new Set(['the', 'and', 'for', 'show', 'open', 'order', 'buy', 'pack', 'jar', 'दिखाओ', 'खोलो', 'करो', 'की', 'का', 'के']);

/** `tabs` are the pages this person has, `products` the goods on sale. Gives null when nothing fits. */
export function understand(said, tabs, products = []) {
  const heard = said.toLowerCase();
  // "order honey" should find the honey jar before it means "open the shop".
  if (tabs.includes('shop')) {
    const words = heard.split(/[\s,.!?।]+/).filter((w) => w.length > 2 && !SMALL_WORDS.has(w));
    const word = words.find((w) => products.some((p) => `${p.name} ${p.name_hi}`.toLowerCase().split(/[\s()]+/).includes(w)));
    if (word) return { go: 'shop', search: word };
  }
  for (const { words, go, ...rest } of RULES) {
    if (tabs.includes(go) && words.some((w) => heard.includes(w))) return { go, ...rest };
  }
  return null;
}
