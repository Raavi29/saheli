// Talks to the Saheli server. Every call either gives back data or throws an Error with a message for the person.
const TOKEN = 'saheli_token';
export const hasToken = () => Boolean(localStorage.getItem(TOKEN));
export const setToken = (token) => (token ? localStorage.setItem(TOKEN, token) : localStorage.removeItem(TOKEN));

let onSignedOut = () => {};
export const whenSignedOut = (fn) => { onSignedOut = fn; };

async function call(method, path, body) {
  const headers = {};
  if (hasToken()) headers.Authorization = `Bearer ${localStorage.getItem(TOKEN)}`;
  if (body && !(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body instanceof FormData ? body : body && JSON.stringify(body) });
  } catch {
    throw new Error('Cannot reach the Saheli server. Check that it is running.');
  }
  if (res.headers.get('content-type')?.startsWith('image/')) return res.blob();
  const data = await res.json().catch(() => ({}));
  if (res.ok) return data;
  if (res.status === 401 && hasToken() && path !== '/auth/login') {
    setToken(null);
    onSignedOut();
  }
  throw new Error(data.error ?? `The server answered ${res.status}.`);
}

export const get = (path) => call('GET', path);
export const post = (path, body) => call('POST', path, body);
export const patch = (path, body) => call('PATCH', path, body);
export const del = (path) => call('DELETE', path);
