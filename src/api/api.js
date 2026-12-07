// Saari backend calls yahin hain. BASE_URL khaali ho to data phone mein (mock) save hota hai.
// server ready hone par sirf BASE_URL bharna hai. Endpoints ki list API_CONTRACT.md mein hai.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HELPERS, SCHEMES, SATHI } from '../data';

export const BASE_URL = ''; // e.g. 'http://192.168.1.5:8000'
let token = null;

export async function request(path, method = 'GET', body) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(BASE_URL + path, {
      method, signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      let msg = 'Server mein dikkat (' + res.status + ')';
      try { msg = (await res.json()).message || msg; } catch {}
      throw new Error(msg);
    }
    return await res.json();
  } catch (e) {
    if (e.name === 'AbortError' || /network/i.test(e.message)) throw new Error('Internet ya server se connection nahi ho paya. Dobara koshish karein.');
    throw e;
  } finally { clearTimeout(timer); }
}

const read = async (k, d) => { try { return JSON.parse((await AsyncStorage.getItem(k)) || 'null') ?? d; } catch { return d; } };
const write = (k, v) => AsyncStorage.setItem(k, JSON.stringify(v));

const REMOTE = ['medicines', 'appointments', 'family', 'checkins', 'bookings'];
const remote = (k) => !!BASE_URL && REMOTE.includes(k);

export const store = {
  async list(k) { return remote(k) ? request('/' + k) : read(k, []); },
  async add(k, item) {
    if (remote(k)) { await request('/' + k, 'POST', item); return request('/' + k); }
    const n = [...(await read(k, [])), { id: Date.now().toString(), ...item }]; await write(k, n); return n;
  },
  async remove(k, id) {
    if (remote(k)) { await request(`/${k}/${id}`, 'DELETE'); return request('/' + k); }
    const n = (await read(k, [])).filter((i) => i.id !== id); await write(k, n); return n;
  },
  async update(k, id, patch) {
    if (remote(k)) { await request(`/${k}/${id}`, 'PATCH', patch); return request('/' + k); }
    const n = (await read(k, [])).map((i) => (i.id === id ? { ...i, ...patch } : i)); await write(k, n); return n;
  },
};

export const auth = {
  async signup(u) {
    if (BASE_URL) { const r = await request('/auth/signup', 'POST', u); token = r.token; return { ...r.user, token }; }
    const users = await read('users', []);
    if (users.find((x) => x.phone === u.phone)) throw new Error('Is number se account pehle se hai.');
    await write('users', [...users, u]); return u;
  },
  async login(phone, password) {
    if (BASE_URL) { const r = await request('/auth/login', 'POST', { phone, password }); token = r.token; return { ...r.user, token }; }
    const u = (await read('users', [])).find((x) => x.phone === phone && x.password === password);
    if (!u) throw new Error('Phone number ya password galat hai.');
    return u;
  },
  async updateProfile(u) {
    if (BASE_URL) { const r = await request('/profile', 'PUT', { name: u.name, age: u.age }); return { ...u, ...r.user }; }
    const users = (await read('users', [])).map((x) => (x.phone === u.phone ? { ...x, ...u } : x));
    await write('users', users); return u;
  },
  saveSession: (u) => write('session', u),
  async getSession() { const s = await read('session', null); if (s?.token) token = s.token; return s; },
  async clearSession() { token = null; await AsyncStorage.removeItem('session'); },
};

export async function sendSOS(contacts, mapLink) {
  if (BASE_URL) return request('/sos', 'POST', { contacts, mapLink, time: new Date().toISOString() });
  return { ok: true, notified: contacts.length };
}
export const getHelpers = async () => (BASE_URL ? request('/helpers') : HELPERS);
export const getSchemes = async () => (BASE_URL ? request('/schemes') : SCHEMES);
export const getSathi = async () => (BASE_URL ? request('/sathi') : SATHI);
