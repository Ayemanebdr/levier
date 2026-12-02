// Suivi de progression, stocké dans le navigateur (localStorage).
import { todayISO } from './util.js';

const KEY = 'levier.v1';
const empty = () => ({
  subject: 'maths-fi',
  name: 'Ayemane',
  daily: {},       // dayISO -> { score, total }
  theme: null,
  read: {},        // sectionId -> date
  ex: {},          // "exoId#q" -> { status: 'ok'|'close'|'ko', tries, at, revealed }
  quiz: {},        // chapterId -> [{ score, total, at }]
  train: {},       // notionId -> { ok, total, last: [bool...] }
  cards: {},       // cardId -> { box: 1..5, due: ISO }
  exams: [],       // { at, score, total, note20, detail }
  plan: {},        // dayISO -> { taskId: true }
  activity: {},    // ISO -> nb d'actions
  created: todayISO(),
});

let state;
try { state = Object.assign(empty(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
catch { state = empty(); }

const listeners = new Set();
export const onChange = fn => { listeners.add(fn); return () => listeners.delete(fn); };

function save(meta = {}) {
  if (!meta.remote) state.updatedAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* stockage plein ou privé */ }
  listeners.forEach(fn => fn(state, meta));
}
function bump() {
  const d = todayISO();
  state.activity[d] = (state.activity[d] || 0) + 1;
}

export const store = {
  get: () => state,
  set(patch) { Object.assign(state, patch); save(); },

  markRead(sectionId, value = true) {
    if (value) state.read[sectionId] = todayISO(); else delete state.read[sectionId];
    bump(); save();
  },
  recordExercise(key, status, revealed = false) {
    const prev = state.ex[key] || { tries: 0 };
    // On garde le meilleur statut obtenu
    const rank = { ko: 0, close: 1, ok: 2 };
    const best = prev.status && rank[prev.status] > rank[status] ? prev.status : status;
    state.ex[key] = { status: best, tries: prev.tries + 1, at: todayISO(), revealed: prev.revealed || revealed };
    bump(); save();
  },
  markRevealed(key) {
    const prev = state.ex[key] || { tries: 0 };
    state.ex[key] = { ...prev, revealed: true, at: todayISO() };
    save();
  },
  recordQuiz(chapterId, score, total) {
    (state.quiz[chapterId] ||= []).push({ score, total, at: todayISO() });
    bump(); save();
  },
  recordTrain(notionId, ok) {
    const t = (state.train[notionId] ||= { ok: 0, total: 0, last: [] });
    t.total++; if (ok) t.ok++;
    t.last = [...t.last, !!ok].slice(-10);
    bump(); save();
  },
  recordCard(cardId, known) {
    const c = state.cards[cardId] || { box: 1 };
    c.box = known ? Math.min(5, c.box + 1) : 1;
    const gap = [0, 0, 1, 2, 4, 7][c.box];
    const d = new Date(); d.setDate(d.getDate() + gap);
    c.due = todayISO(d);
    state.cards[cardId] = c;
    bump(); save();
  },
  recordDaily(score, total) { state.daily[todayISO()] = { score, total }; bump(); save(); },
  recordExam(entry) { state.exams.push({ ...entry, at: todayISO() }); bump(); save(); },
  togglePlan(day, taskId) {
    const p = (state.plan[day] ||= {});
    p[taskId] = !p[taskId];
    save();
  },
  /** Remplace l'état par celui venu d'un autre appareil (sans le renvoyer) */
  replace(next, meta = { remote: true }) { const theme = state.theme; state = Object.assign(empty(), next, { theme }); save(meta); },
  /** Signale un changement hors du store (brouillon, calculatrice) */
  touch() { save(); },
  export() { return JSON.stringify(state, null, 2); },
  import(json) { state = Object.assign(empty(), JSON.parse(json)); save(); },
  reset() { const theme = state.theme; state = empty(); state.theme = theme; save(); },
};
