// Moteur de calcul sûr (pas d'eval) : nombres à la française, puissances, racines, ln, %, variables.
//   1,03^(1/6) - 1   ·   9 550 × 1,0404^2,75   ·   ln(2)/ln(1,03)   ·   √2   ·   5 %   ·   Vn = C*(1+t)^n

const FUNCS = {
  ln: Math.log, log: Math.log10, exp: Math.exp, sqrt: Math.sqrt, racine: Math.sqrt, abs: Math.abs,
};
const CONSTS = { e: Math.E, pi: Math.PI, 'π': Math.PI };

function tokenize(src) {
  const s = String(src)
    .replace(/(\d)[\s  ]+(?=\d{3}\b)/g, '$1') // 10 648,89 → 10648,89
    .replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/[÷:]/g, '/').replace(/\*\*/g, '^');
  const out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    const num = s.slice(i).match(/^(\d+([.,]\d+)?|[.,]\d+)(e[-+]?\d+)?/i);
    if (num) { out.push({ t: 'n', v: parseFloat(num[0].replace(',', '.')) }); i += num[0].length; continue; }
    const id = s.slice(i).match(/^[A-Za-zÀ-ÖØ-öø-ÿπ_][A-Za-z0-9À-ÖØ-öø-ÿ_']*/);
    if (id) { out.push({ t: 'id', v: id[0] }); i += id[0].length; continue; }
    if ('+-*/^()%²³√'.includes(c)) { out.push({ t: c }); i++; continue; }
    throw new Error('Caractère inattendu : ' + c);
  }
  return out;
}

export function evaluate(src, vars = {}) {
  const tk = tokenize(src);
  if (!tk.length) throw new Error('vide');
  let p = 0;
  const peek = () => tk[p], eat = t => (tk[p] && tk[p].t === t ? tk[p++] : null);
  const startsOperand = x => x && (x.t === 'n' || x.t === 'id' || x.t === '(' || x.t === '√');

  function expr() {
    let v = term();
    for (;;) { if (eat('+')) v += term(); else if (eat('-')) v -= term(); else return v; }
  }
  function term() {
    let v = unary();
    for (;;) {
      if (eat('*')) v *= unary();
      else if (eat('/')) v /= unary();
      else if (startsOperand(peek())) v *= unary(); // multiplication implicite : 2(1,05) ou 3ln(2)
      else return v;
    }
  }
  function unary() { if (eat('-')) return -unary(); if (eat('+')) return unary(); return power(); }
  function power() {
    const b = postfix();
    if (eat('^')) return Math.pow(b, unary());
    return b;
  }
  function postfix() {
    let v = primary();
    for (;;) {
      if (eat('%')) v /= 100;
      else if (eat('²')) v = v * v;
      else if (eat('³')) v = v * v * v;
      else return v;
    }
  }
  function primary() {
    const x = tk[p++];
    if (!x) throw new Error('Expression incomplète');
    if (x.t === 'n') return x.v;
    if (x.t === '(') { const v = expr(); eat(')'); return v; } // parenthèse fermante facultative en fin
    if (x.t === '√') return Math.sqrt(postfix());
    if (x.t === 'id') {
      const name = x.v, low = name.toLowerCase();
      if (FUNCS[low] && peek() && (peek().t === '(' || peek().t === 'n' || peek().t === 'id')) return FUNCS[low](postfix());
      if (name in vars) return vars[name];
      if (low === 'ans' && 'Ans' in vars) return vars.Ans;
      if (name in CONSTS) return CONSTS[name];
      throw new Error('Inconnu : ' + name);
    }
    throw new Error('Expression invalide');
  }
  const v = expr();
  if (p < tk.length) throw new Error('Expression invalide');
  return v;
}

/** Format d'affichage d'un résultat : jusqu'à 8 décimales significatives, à la française */
export function show(v) {
  if (!isFinite(v)) return 'Erreur';
  const a = Math.abs(v);
  const d = a >= 1e6 ? 2 : a >= 1000 ? 4 : a >= 1 ? 6 : 8;
  return Number(v.toFixed(d)).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace(/ /g, ' ');
}
/** Valeur prête à coller dans un champ réponse (sans séparateur de milliers) */
export function plain(v, d = 6) { return String(Number(v.toFixed(d))).replace('.', ','); }

/**
 * Évalue un brouillon ligne par ligne. Renvoie [{ value, name }] (value = null si la ligne est du texte).
 *   « ta = 1,02^2 - 1 »  → affecte ta    · « taux annuel = … » → calcule la partie droite
 *   « 1,05^7 - 1 »        → calcule       · « Résultat : 3 × 4 » → calcule après les deux-points
 */
export function evalSheet(text) {
  const vars = {};
  let last = null;
  return text.split('\n').map(raw => {
    const line = raw.replace(/\/\/.*$/, '').replace(/#.*$/, '').trim();
    if (!line) return { value: null };
    const ctx = { ...vars, Ans: last ?? 0 };
    const tryEval = s => { try { const v = evaluate(s, ctx); return isFinite(v) ? v : null; } catch { return null; } };
    let value = null, name = null;
    const eq = line.indexOf('=');
    if (eq > 0) {
      const left = line.slice(0, eq).trim(), right = line.slice(eq + 1).trim();
      if (right) value = tryEval(right.replace(/=.*$/, ''));
      if (/^[A-Za-zÀ-ÖØ-öø-ÿ_][A-Za-z0-9À-ÖØ-öø-ÿ_']*$/.test(left) && value !== null) { name = left; vars[left] = value; }
      else if (value === null && !right) value = tryEval(left);
    } else {
      value = tryEval(line);
      if (value === null && line.includes(':')) value = tryEval(line.slice(line.lastIndexOf(':') + 1));
      // une ligne qui n'est qu'un nombre n'a pas besoin de résultat
      if (value !== null && /^[-+]?[\d\s.,]+%?$/.test(line)) value = null;
    }
    if (value !== null) last = value;
    return { value, name };
  });
}
