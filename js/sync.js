// Synchronisation PC ↔ téléphone via Firestore (projet Firebase de Fuzo).
// Un « code de synchronisation » secret identifie la progression : même code = même progression sur tous les appareils.
import { store, onChange } from './store.js';

const CONFIG = {
  apiKey: 'AIzaSyB2AhReHfMFb9GDqkKdpvr9m-6Sksg2b2s',
  authDomain: 'fuzo-855ba.firebaseapp.com',
  projectId: 'fuzo-855ba',
  storageBucket: 'fuzo-855ba.firebasestorage.app',
  messagingSenderId: '845332131475',
  appId: '1:845332131475:web:8d4b731c44ca70ca53a766',
};
const SKEY = 'levier.sync', NKEY = 'levier.notes', CKEY = 'levier.calc';
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // sans I, L, O, 0, 1 pour éviter les confusions

const ls = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* plein */ } },
};
let cfg = ls.get(SKEY, null);              // { code, device }
let F = null, db = null, ref = null, unsub = null, pushTimer = null;
let status = cfg ? 'connecting' : 'off';    // off | connecting | ok | offline | error
let lastSync = null;
const subs = new Set();
const emit = () => subs.forEach(fn => fn(info()));

export function onSync(fn) { subs.add(fn); return () => subs.delete(fn); }
export function info() { return { code: cfg?.code || null, status, lastSync }; }
export const formatCode = c => (c || '').replace(/(.{4})(?=.)/g, '$1-');
const normalize = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
function genCode() {
  const a = new Uint32Array(12); crypto.getRandomValues(a);
  return [...a].map(n => ALPHA[n % ALPHA.length]).join('');
}
const deviceId = () => (cfg?.device || (Math.random().toString(36).slice(2) + Date.now().toString(36)));

// ── Contenu synchronisé : progression + brouillons + historique de calcul
function payload() {
  const st = { ...store.get() }; delete st.theme;
  return { app: 'levier', v: 1, updatedAt: st.updatedAt || Date.now(), device: cfg.device, data: JSON.stringify({ state: st, notes: ls.get(NKEY, {}), calc: ls.get(CKEY, []) }) };
}
function applyRemote(remote) {
  const d = JSON.parse(remote.data);
  ls.set(NKEY, d.notes || {}); ls.set(CKEY, d.calc || []);
  store.replace({ ...d.state, updatedAt: remote.updatedAt });
  window.dispatchEvent(new CustomEvent('levier:remote-applied'));
}

// ── Fusion (première connexion d'un appareil qui avait déjà de la progression)
const rank = { ko: 0, close: 1, ok: 2 };
export function mergeStates(a, b) {
  const o = { ...a, ...b };
  o.name = b.name || a.name;
  o.read = { ...a.read, ...b.read };
  o.ex = { ...a.ex };
  for (const [k, v] of Object.entries(b.ex || {})) {
    const x = o.ex[k];
    o.ex[k] = !x ? v : { status: rank[v.status] >= rank[x.status] ? v.status : x.status, tries: Math.max(v.tries || 0, x.tries || 0), at: v.at > x.at ? v.at : x.at, revealed: !!(v.revealed || x.revealed) };
  }
  o.quiz = { ...a.quiz };
  for (const [k, arr] of Object.entries(b.quiz || {})) {
    const seen = new Set((o.quiz[k] || []).map(r => JSON.stringify(r)));
    o.quiz[k] = [...(o.quiz[k] || []), ...arr.filter(r => !seen.has(JSON.stringify(r)))];
  }
  o.train = { ...a.train };
  for (const [k, t] of Object.entries(b.train || {})) if (!o.train[k] || t.total > o.train[k].total) o.train[k] = t;
  o.cards = { ...a.cards };
  for (const [k, c] of Object.entries(b.cards || {})) if (!o.cards[k] || c.box > o.cards[k].box) o.cards[k] = c;
  const ex = new Set((a.exams || []).map(e => JSON.stringify(e)));
  o.exams = [...(a.exams || []), ...(b.exams || []).filter(e => !ex.has(JSON.stringify(e)))];
  o.plan = { ...a.plan };
  for (const [d, t] of Object.entries(b.plan || {})) { o.plan[d] = { ...(o.plan[d] || {}) }; for (const [id, v] of Object.entries(t)) o.plan[d][id] = !!(v || o.plan[d][id]); }
  o.activity = { ...a.activity };
  for (const [d, n] of Object.entries(b.activity || {})) o.activity[d] = Math.max(n, o.activity[d] || 0);
  o.examDates = { ...(a.examDates || {}), ...(b.examDates || {}) };
  o.daily = { ...a.daily };
  for (const [d, v] of Object.entries(b.daily || {})) if (!o.daily[d] || v.score > o.daily[d].score) o.daily[d] = v;
  o.created = [a.created, b.created].filter(Boolean).sort()[0];
  return o;
}
function mergeNotes(a, b) {
  const o = { ...a };
  for (const [k, v] of Object.entries(b)) if (!o[k] || v.length > o[k].length) o[k] = v;
  return o;
}

// ── Connexion
async function open(code) {
  if (!F) F = await import('../vendor/firebase.js?v=2');
  if (!db) {
    const app = F.initializeApp(CONFIG, 'levier');
    db = F.initializeFirestore(app, {});
  }
  // Les règles du projet autorisent users/{id} pour un identifiant secret de 16 caractères ou plus
  return F.doc(db, 'users', 'levier_' + code);
}
function listen() {
  unsub?.();
  unsub = F.onSnapshot(ref, { includeMetadataChanges: false }, snap => {
    status = 'ok'; lastSync = Date.now();
    const r = snap.data();
    if (r && !snap.metadata.hasPendingWrites && r.device !== cfg.device && (r.updatedAt || 0) > (store.get().updatedAt || 0)) applyRemote(r);
    emit();
  }, err => { console.warn('[sync]', err); status = navigator.onLine ? 'error' : 'offline'; emit(); });
}
function schedulePush() {
  if (!ref) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(async () => {
    try { await F.setDoc(ref, payload()); status = 'ok'; lastSync = Date.now(); }
    catch (e) { console.warn('[sync]', e); status = navigator.onLine ? 'error' : 'offline'; }
    emit();
  }, 1200);
}

/** Démarrage automatique si un code est déjà enregistré sur cet appareil */
export async function initSync() {
  onChange((_, meta) => { if (!meta.remote) schedulePush(); });
  window.addEventListener('levier:local-change', () => store.touch());
  window.addEventListener('online', () => { if (cfg) { status = 'connecting'; emit(); schedulePush(); } });
  window.addEventListener('offline', () => { if (cfg) { status = 'offline'; emit(); } });
  if (!cfg) return;
  try { ref = await open(cfg.code); listen(); } catch (e) { console.warn('[sync]', e); status = 'error'; emit(); }
}

/** Crée un nouveau code et envoie la progression de cet appareil */
export async function createCode() {
  const code = genCode();
  cfg = { code, device: deviceId() };
  status = 'connecting'; emit();
  ref = await open(code);
  await F.setDoc(ref, payload());
  ls.set(SKEY, cfg); listen();
  status = 'ok'; lastSync = Date.now(); emit();
  return code;
}

/** Rejoint un code existant : fusionne la progression locale avec celle en ligne */
export async function joinCode(input) {
  const code = normalize(input);
  if (code.length !== 12) throw new Error('Le code doit contenir 12 caractères.');
  status = 'connecting'; emit();
  const r = await open(code);
  const snap = await F.getDoc(r);
  const remote = snap.data();
  if (!snap.exists() || remote?.app !== 'levier') { status = cfg ? status : 'off'; emit(); throw new Error('Code introuvable. Vérifie les caractères.'); }
  cfg = { code, device: deviceId() }; ls.set(SKEY, cfg); ref = r;
  const d = JSON.parse(remote.data);
  const local = store.get();
  const hasLocal = Object.keys(local.ex || {}).length + Object.keys(local.read || {}).length > 0;
  ls.set(NKEY, mergeNotes(ls.get(NKEY, {}), d.notes || {}));
  const seen = new Set(); ls.set(CKEY, [...(d.calc || []), ...ls.get(CKEY, [])].filter(h => { const k = h.e + h.v; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 30));
  store.replace(hasLocal ? mergeStates(local, d.state) : d.state, { remote: false }); // horodaté → renvoyé fusionné
  window.dispatchEvent(new CustomEvent('levier:remote-applied'));
  listen();
  status = 'ok'; lastSync = Date.now(); emit();
}

/** Déconnecte cet appareil (la progression reste sur l'appareil et en ligne) */
export function leave() {
  unsub?.(); unsub = null; ref = null; cfg = null;
  try { localStorage.removeItem(SKEY); } catch { /* */ }
  status = 'off'; emit();
}

export function syncNow() { if (ref) { status = 'connecting'; emit(); store.touch(); } }
