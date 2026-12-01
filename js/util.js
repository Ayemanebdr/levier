// Utilitaires partagés : format français, aléatoire, rendu des maths, parsing des réponses.

/** Formate un nombre à la française : 10 648,89 */
export function fmt(x, d = 2) {
  if (x === null || x === undefined || Number.isNaN(x)) return '—';
  const s = Number(x).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
  return s.replace(/\u202f/g, '\u00a0');
}
/** Format « intelligent » : supprime les zéros inutiles */
export function num(x, d = 4) {
  if (!isFinite(x)) return '—';
  return Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace(/\u202f/g, '\u00a0');
}
/** Nombre pour LaTeX (virgule décimale protégée, espace fine pour les milliers) */
export function tex(x, d = 4) {
  const s = num(x, d).replace(/,/g, '{,}').replace(/[\u00a0\u202f]/g, '\\,');
  return s;
}
export function texf(x, d = 2) {
  return fmt(x, d).replace(/,/g, '{,}').replace(/[\u00a0\u202f]/g, '\\,');
}
/** Pourcentage depuis un taux décimal : 0.0652 → "6,52 %" */
export function pct(t, d = 2) { return fmt(t * 100, d) + '\u00a0%'; }
export function texpct(t, d = 2) { return texf(t * 100, d) + '\\,\\%'; }

/** Lit une réponse tapée : "10 648,89 €", "6,52%", "-1,5", "2/27" */
export function parseAnswer(str) {
  if (str == null) return NaN;
  let s = String(str).trim().replace(/[€%\s\u00a0\u202f]/g, '').replace(/,/g, '.');
  s = s.replace(/(ans?|mois|semestres?|trimestres?|euros?)$/i, '');
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(s)) {
    const [a, b] = s.split('/').map(Number);
    return a / b;
  }
  if (s === '' || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return NaN;
  return Number(s);
}

/**
 * Vérifie une réponse. Retourne 'ok' (exact à l'arrondi), 'close' (écart d'arrondi acceptable), 'ko'.
 * tol : tolérance absolue « exacte » (par défaut selon le nombre de décimales demandé).
 */
export function check(given, expected, { decimals = 2, rel = 0.004 } = {}) {
  if (!isFinite(given)) return 'ko';
  const absTol = 0.5 * Math.pow(10, -decimals) + 1e-9;
  const diff = Math.abs(given - expected);
  if (diff <= absTol * 1.01) return 'ok';
  const scale = Math.max(Math.abs(expected), 1e-9);
  if (diff / scale <= rel || diff <= absTol * 6) return 'close';
  return 'ko';
}

// --- Aléatoire reproductible ---
export function rng(seed = Date.now()) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
export function int(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
export function step(r, a, b, s) { return a + s * Math.floor(r() * (Math.round((b - a) / s) + 1)); }
export function shuffle(r, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// --- DOM ---
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
export function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** Rendu KaTeX de tous les $...$ et $$...$$ d'un élément */
export function renderMath(el) {
  if (!window.renderMathInElement) return;
  window.renderMathInElement(el, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
    ],
    throwOnError: false,
    strict: false,
    macros: { '\\R': '\\mathbb{R}' },
  });
}

export function todayISO(d = new Date()) {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
}
export function daysBetween(aISO, bISO) {
  return Math.round((new Date(bISO + 'T12:00:00') - new Date(aISO + 'T12:00:00')) / 86400000);
}
export function frDate(iso, opts = { weekday: 'long', day: 'numeric', month: 'long' }) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', opts);
}

/** Périodes par an pour chaque unité */
export const PER = { annuel: 1, semestriel: 2, trimestriel: 4, mensuel: 12 };
export const UNIT_NOUN = { annuel: 'années', semestriel: 'semestres', trimestriel: 'trimestres', mensuel: 'mois' };
export const UNIT_ONE = { annuel: 'an', semestriel: 'semestre', trimestriel: 'trimestre', mensuel: 'mois' };
export const UNIT_ADJ_F = { annuel: 'annuelle', semestriel: 'semestrielle', trimestriel: 'trimestrielle', mensuel: 'mensuelle' };
/** Taux équivalent : de l'unité u1 vers u2 */
export function eqRate(t, u1, u2) { return Math.pow(1 + t, PER[u1] / PER[u2]) - 1; }
/** Durée « x ans et y mois » → texte */
export function dureeTexte(ans, mois) {
  const parts = [];
  if (ans) parts.push(ans + (ans > 1 ? ' ans' : ' an'));
  if (mois) parts.push(mois + ' mois');
  return parts.join(' et ');
}
/** Convertit un nombre d'années décimal en « a ans et m mois (et j jours) » */
export function anneesEnTexte(n) {
  const a = Math.floor(n + 1e-9);
  const moisDec = (n - a) * 12;
  let m = Math.floor(moisDec + 1e-9);
  const j = Math.round((moisDec - m) * 30);
  let s = a + (a > 1 ? ' ans' : ' an');
  if (m) s += ' ' + m + ' mois';
  if (j) s += ' et ' + j + ' jour' + (j > 1 ? 's' : '');
  return s;
}
