import { expect, it } from 'vitest';
import { understand } from '../src/voice';

const products = [{ name: 'Mustard Honey Jar', name_hi: 'सरसों का शहद' }, { name: 'Whole Wheat Bread', name_hi: 'गेहूं की ब्रेड' }];
const customer = ['shop', 'orders'];

it.each([
  ['order honey', { go: 'shop', search: 'honey' }],
  ['शहद ऑर्डर करो', { go: 'shop', search: 'शहद' }],
  ['show bakery', { go: 'shop', category: 'Bakery' }],
  ['बेकरी दिखाओ', { go: 'shop', category: 'Bakery' }],
  ['open cart', { go: 'shop', open: 'cart' }],
  ['टोकरी खोलो', { go: 'shop', open: 'cart' }],
  ['where is my order', { go: 'orders' }],
])('a customer says "%s"', (said, wish) => expect(understand(said, customer, products)).toEqual(wish));

it('never sends people to a page their account does not have', () => {
  expect(understand('काम दिखाओ', customer, products)).toBe(null);
  expect(understand('काम दिखाओ', ['saheli', 'shop'], products)).toEqual({ go: 'saheli' });
});

it('says when it did not understand', () => expect(understand('what is the weather', customer, products)).toBe(null));
