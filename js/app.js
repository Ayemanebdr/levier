// Levier — application de révision (routeur + vues)
import { subjects, upcoming } from '../content/registry.js';
import { store } from './store.js';
import { icon } from './icons.js';
import { mountWidgets } from './widgets.js';
import { mascot, sticker } from './art.js';
import { initWorkbench } from './workbench.js';
import { htmlToMd, askClaude } from './export.js';
import { viewToolsCompta } from './tools-compta.js';
import { viewToolsSap } from './tools-sap.js';
import { initSync, onSync, info as syncInfo, createCode, joinCode, leave as leaveSync, syncNow, formatCode } from './sync.js';
import {
  $, $$, h, esc, fmt, num, parseAnswer, check, rng, pick, shuffle, renderMath, todayISO, daysBetween, frDate,
  PER, UNIT_NOUN, UNIT_ONE, UNIT_ADJ_F, eqRate, anneesEnTexte,
} from './util.js';

const view = $('#view');
let S = subjects.find(s => s.id === store.get().subject) || subjects[0];
let cleanup = null;
let wb = null; // fonction de nettoyage de la vue courante (timers…)

// ════════════════════════════ Calculs de progression ════════════════════════════
const chap = id => S.chapters.find(c => c.id === id);
function exKey(exId, qi) { return `${S.id}:${exId}#${qi}`; }
function exStatus(ex) {
  const st = store.get().ex;
  const qs = ex.questions.map((_, i) => st[exKey(ex.id, i)]);
  const done = qs.filter(q => q && (q.status === 'ok' || q.status === 'close')).length;
  const tried = qs.some(Boolean);
  return { done, total: ex.questions.length, tried, complete: done === ex.questions.length };
}
function chapterStats(c) {
  const st = store.get();
  const secs = c.sections.length;
  const read = c.sections.filter(s => st.read[`${S.id}:${s.id}`]).length / secs;
  const exs = S.exercises.filter(e => e.chapter === c.id);
  const qTot = exs.reduce((a, e) => a + e.questions.length, 0);
  const qOk = exs.reduce((a, e) => a + exStatus(e).done, 0);
  const exr = qTot ? qOk / qTot : 0;
  const qz = (st.quiz[`${S.id}:${c.id}`] || []).reduce((m, r) => Math.max(m, r.score / r.total), 0);
  const ns = S.notions.filter(n => n.chapter === c.id);
  const tr = ns.length ? ns.reduce((a, n) => a + notionScore(n.id), 0) / ns.length : 0;
  // pondération renormalisée sur les composantes qui existent pour ce chapitre
  const parts = [[0.15, read, true], [0.35, exr, qTot > 0], [0.2, qz, (S.quiz[c.id] || []).length > 0], [0.3, tr, ns.length > 0]].filter(x => x[2]);
  const mastery = parts.reduce((a, x) => a + x[0] * x[1], 0) / parts.reduce((a, x) => a + x[0], 0);
  return { read, exr, qOk, qTot, qz, tr, mastery };
}
function notionScore(id) {
  const t = store.get().train[`${S.id}:${id}`];
  if (!t || !t.last.length) return 0;
  const acc = t.last.filter(Boolean).length / t.last.length;
  return acc * Math.min(1, t.last.length / 5);
}
function globalMastery() {
  let w = 0, s = 0;
  S.chapters.forEach(c => { const k = S.weights?.[c.id] || 1; w += k; s += k * chapterStats(c).mastery; });
  return w ? s / w : 0;
}
const pctTxt = x => Math.round(x * 100) + ' %';

// ════════════════════════════ Gamification ════════════════════════════
const mine = k => k.startsWith(S.id + ':');
function xpTotal() {
  const st = store.get(); let xp = 0;
  for (const [k, v] of Object.entries(st.ex)) if (mine(k) && (v.status === 'ok' || v.status === 'close')) xp += v.revealed ? 4 : 10;
  xp += Object.keys(st.read).filter(mine).length * 5;
  for (const [k, arr] of Object.entries(st.quiz)) if (mine(k)) xp += arr.reduce((m, r) => Math.max(m, r.score), 0) * 5;
  for (const [k, t] of Object.entries(st.train)) if (mine(k)) xp += t.ok * 8;
  for (const [k, c] of Object.entries(st.cards)) if (mine(k)) xp += (c.box - 1) * 3;
  xp += st.exams.filter(e => e.subject === S.id).reduce((a, e) => a + Math.round(e.note20 * 5), 0);
  xp += Object.values(st.daily || {}).reduce((a, d) => a + 15 + d.score * 5, 0);
  return xp;
}
function levelOf(xp) { const stepXp = 200; return { lvl: Math.floor(xp / stepXp) + 1, into: xp % stepXp, stepXp }; }
function streak() {
  const act = store.get().activity; const d = new Date(); let n = 0;
  if (!act[todayISO(d)]) d.setDate(d.getDate() - 1);
  while (act[todayISO(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function badgeList() {
  const st = store.get();
  const exOk = Object.entries(st.ex).filter(([k, v]) => mine(k) && v.status !== 'ko').length;
  const fullChap = S.chapters.some(c => c.sections.every(x => st.read[`${S.id}:${x.id}`]));
  const allRead = S.chapters.every(c => c.sections.every(x => st.read[`${S.id}:${x.id}`]));
  const perfect = Object.entries(st.quiz).some(([k, a]) => mine(k) && a.some(r => r.score === r.total));
  const tdDone = S.exercises.some(e => e.set === S.mainSet) && S.exercises.filter(e => e.set === S.mainSet).every(e => exStatus(e).complete);
  const trained = Object.entries(st.train).filter(([k]) => mine(k)).reduce((a, [, t]) => a + t.total, 0);
  const cards = Object.entries(st.cards).filter(([k, c]) => mine(k) && c.box >= 3).length;
  const best = st.exams.filter(e => e.subject === S.id).reduce((m, e) => Math.max(m, e.note20), 0);
  const dailies = Object.keys(st.daily || {}).length;
  return [
    { ic: 'rocket', t: 'Premier pas', d: '1 bonne réponse', on: exOk >= 1 },
    { ic: 'book-check', t: 'Lecteur', d: '1 chapitre lu', on: fullChap },
    { ic: 'flame', t: 'En série', d: '3 jours d\'affilée', on: streak() >= 3 },
    { ic: 'crown', t: 'Sans faute', d: 'Quiz à 100 %', on: perfect },
    { ic: 'swords', t: 'TD bouclé', d: 'TD I à IX réussis', on: tdDone },
    { ic: 'target', t: 'Machine', d: '50 entraînements', on: trained >= 50 },
    { ic: 'brain', t: 'Mémoire', d: '10 fiches acquises', on: cards >= 10 },
    { ic: 'zap', t: 'Défieur', d: '3 défis du jour', on: dailies >= 3 },
    { ic: 'medal', t: 'Tout le cours', d: 'Tout est lu', on: allRead },
    { ic: 'trophy', t: 'Prêt pour l\'éval', d: 'Examen blanc ≥ 14', on: best >= 14 },
  ];
}
function greet() { const hh = new Date().getHours(); return hh < 5 ? 'Bonne nuit' : hh < 12 ? 'Bonjour' : hh < 18 ? 'Bon après-midi' : 'Bonsoir'; }
function courseCard(c, extra = '') {
  const cs = chapterStats(c);
  return `<a class="course-card" href="#/cours/${c.id}"><div class="cc-top bg-${c.color}">${icon(c.icon, 'big-ic')}<span class="chip-n">Chapitre ${c.num}</span></div><div class="cc-body"><h3>${c.title}</h3><p>${c.subtitle}</p>${extra}<div class="cc-meta">${bar(cs.mastery)}${pctTxt(cs.mastery)}</div></div></a>`;
}

// ════════════════════════════ Composants ════════════════════════════
function ring(value, size = 120, label = '') {
  const r = size / 2 - 9, c = 2 * Math.PI * r;
  return `<div class="ring" style="--s:${size}px"><svg viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - value)}"/></svg><div class="ring-txt"><b>${Math.round(value * 100)}<small>%</small></b>${label ? `<span>${label}</span>` : ''}</div></div>`;
}
function bar(value, cls = '') { return `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, value * 100))}%"></i></div>`; }
function levelDots(n) { return `<span class="lvl" title="Difficulté ${n}/3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`; }
function toast(msg) {
  const t = h(`<div class="toast">${msg}</div>`);
  document.body.append(t); setTimeout(() => t.classList.add('out'), 2600); setTimeout(() => t.remove(), 3200);
}
/** Date d'évaluation : celle choisie par l'utilisateur, sinon celle de la matière (peut être absente) */
function examDate() { return store.get().examDates?.[S.id] || S.exam?.date || null; }
function examInfo() {
  const date = examDate();
  if (!date) return { d: null, date: null, label: 'Pas de date' };
  const d = daysBetween(todayISO(), date);
  return { d, date, label: d > 1 ? `J−${d}` : d === 1 ? 'Demain' : d === 0 ? "Aujourd'hui" : 'Passée' };
}

/**
 * Bloc question interactif (réponse, vérification, indice, correction pas à pas).
 * opts: { key, onResult(status, firstTry), exam (bool), number }
 */
function questionBlock(q, opts = {}) {
  const el = h(`<div class="q">
    <div class="q-label">${opts.number ? `<span class="q-n">${opts.number}</span>` : ''}<div>${q.label}</div></div>
    <div class="q-row">
      ${q.kind === 'ecriture' ? `<input type="hidden" class="js-val">${journalGrid(q)}` : q.kind === 'choice' ? `<div class="choices" role="radiogroup">${q.options.map((o, i) => `<button type="button" class="choice" data-c="${i}" role="radio" aria-checked="false">${o}</button>`).join('')}<input type="hidden"></div>`
      : `<div class="ans ${q.kind === 'compte' || q.kind === 'texte' ? 'acc' : ''}"><input type="text" inputmode="${q.kind === 'compte' ? 'numeric' : q.kind === 'texte' ? 'text' : 'decimal'}" autocapitalize="${q.kind === 'texte' ? 'characters' : 'off'}" autocomplete="off" spellcheck="false" placeholder="${q.kind === 'compte' ? 'N° de compte' : q.kind === 'texte' ? (q.placeholder || 'Code') : 'Ta réponse'}"><span class="unit">${esc(q.unit === '%' ? '%' : q.unit === '€' ? '€' : q.unit || '')}</span></div>`}
      ${opts.exam ? '' : `<button class="btn" data-a="check">${icon('check')}Vérifier</button>
      ${q.hint ? `<button class="btn ghost" data-a="hint">${icon('lightbulb')}Indice</button>` : ''}
      <button class="btn ghost" data-a="sol">${icon('eye')}Correction</button>`}
    </div>
    <div class="fb" aria-live="polite"></div>
    <div class="hint" hidden>${q.hint || ''}</div>
    <div class="sol" hidden><div class="sol-head">${icon('book-marked')}<b>Correction pas à pas</b><span class="sol-ctrl"><button class="btn sm ghost" data-a="next">Étape suivante</button><button class="btn sm ghost" data-a="all">Tout afficher</button></span></div><ol class="steps-list">${(q.steps || []).map(s => `<li hidden>${s}</li>`).join('')}</ol>
    ${q.kind === 'ecriture' ? `<div class="expected">Écriture attendue :${journalHTML(q.lines, q.date, q.libelle)}</div>` : `<p class="expected">Réponse attendue : <b>${fmtAnswer(q)}</b></p>`}</div>
  </div>`);
  const inp = q.kind === 'ecriture' ? $('.js-val', el) : $('input', el), fb = $('.fb', el);
  const grid = q.kind === 'ecriture' ? journalGridApi($('.jsaisie', el)) : null;
  let tries = 0, solved = false, revealed = false;
  const prev = opts.key && store.get().ex[opts.key];
  if (prev && !opts.fresh) { el.classList.add(prev.status === 'ok' || prev.status === 'close' ? 'was-ok' : 'was-ko'); }

  const showStep = (all) => {
    const hidden = $$('.steps-list li[hidden]', el);
    (all ? hidden : hidden.slice(0, 1)).forEach(li => li.hidden = false);
    if (!$$('.steps-list li[hidden]', el).length) { $('[data-a=next]', el).hidden = true; $('[data-a=all]', el).hidden = true; $('.expected', el).classList.add('show'); }
  };
  const reveal = () => {
    $('.sol', el).hidden = false;
    if (!revealed) { revealed = true; showStep(false); if (opts.key) store.markRevealed(opts.key); if (!solved && opts.onResult) opts.onResult('revealed', false); }
  };
  const doCheck = () => {
    let st;
    let detail = '';
    if (q.kind === 'ecriture') {
      const res = grid.check(q.lines);
      if (res.empty) { fb.className = 'fb warn'; fb.innerHTML = `${icon('info')}Remplis au moins une ligne : n° de compte, puis le montant au débit ou au crédit.`; return null; }
      st = res.status; detail = res.msg;
    } else if (q.kind === 'choice') {
      const v = parseInt(inp.value, 10);
      if (!isFinite(v)) { fb.className = 'fb warn'; fb.innerHTML = `${icon('info')}Choisis une réponse.`; return null; }
      st = v === q.answer ? 'ok' : 'ko';
    } else if (q.kind === 'texte') {
      const v = inp.value.trim();
      if (!v) { fb.className = 'fb warn'; fb.innerHTML = `${icon('info')}Tape ta réponse (ex. FB60).`; return null; }
      const norm = x => String(x).toUpperCase().replace(/[\s\-_./]/g, '');
      st = [].concat(q.answer).map(norm).includes(norm(v)) ? 'ok' : 'ko';
    } else if (q.kind === 'compte') {
      const v = inp.value.replace(/\D/g, '');
      if (!v) { fb.className = 'fb warn'; fb.innerHTML = `${icon('info')}Tape un numéro de compte (ex. 607 ou 607000).`; return null; }
      st = checkCompte(v, q.answer);
    } else {
      const v = parseAnswer(inp.value);
      if (!isFinite(v)) { fb.className = 'fb warn'; fb.innerHTML = `${icon('info')}Tape un nombre (ex. 6,52 ou 10648,89).`; return null; }
      st = check(v, q.answer, { decimals: q.decimals ?? 2, rel: q.rel ?? 0.004 });
    }
    tries++;
    if (opts.exam) return st;
    el.classList.remove('ok', 'close', 'ko'); el.classList.add(st);
    if (q.kind === 'ecriture') fb.innerHTML = `${icon(st === 'ko' ? 'circle-x' : 'circle-check')}<span><b>${st === 'ok' ? 'Écriture exacte !' : st === 'close' ? 'Presque : les montants sont bons' : 'Pas encore.'}</b> ${detail}</span>`;
    else if (st === 'ok') fb.innerHTML = `${icon('circle-check')}<span><b>Exact !</b> ${tries === 1 ? 'Du premier coup.' : ''}</span>`;
    else if (st === 'close') fb.innerHTML = q.kind === 'compte' ? `${icon('circle-check')}<span><b>Bonne famille de compte</b> — le compte précis attendu : ${fmtAnswer(q)}.</span>` : `${icon('circle-check')}<span><b>Juste</b> — petit écart d'arrondi. Valeur précise : ${fmtAnswer(q)}.</span>`;
    else fb.innerHTML = `${icon('circle-x')}<span><b>Pas encore.</b> ${tries >= 2 ? 'Regarde l\'indice ou la première étape de la correction.' : S.retryTip || 'Vérifie les unités (taux et durée) et réessaie.'}</span>`;
    fb.className = 'fb ' + st;
    if (opts.key) store.recordExercise(opts.key, st, revealed);
    if ((st === 'ok' || st === 'close') && !solved) { solved = true; if (!revealed) { const pop = h(`<span class="xp-pop">${icon('gem')}+${opts.key ? 10 : 8} XP</span>`); el.append(pop); setTimeout(() => pop.remove(), 1700); } opts.onResult && opts.onResult(st, tries === 1 && !revealed); }
    else if (st === 'ko' && tries === 1 && opts.onFirstFail) opts.onFirstFail();
    return st;
  };
  el.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'check') doCheck();
    if (a === 'hint') { $('.hint', el).hidden = !$('.hint', el).hidden; }
    if (a === 'sol') reveal();
    if (a === 'next') showStep(false);
    if (a === 'all') showStep(true);
  });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !opts.exam) doCheck(); });
  $$('.choice', el).forEach(b => b.addEventListener('click', () => {
    if (b.disabled) return;
    inp.value = b.dataset.c;
    $$('.choice', el).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
  }));
  el.api = { check: doCheck, reveal: () => { reveal(); showStep(true); }, value: () => grid ? grid.value() : inp.value, lock: () => { inp.disabled = true; grid?.lock(); $$('.choice', el).forEach(x => { x.disabled = true; if (+x.dataset.c === q.answer && q.kind === 'choice') x.classList.add('good'); }); } };
  return el;
}
/** Compare deux numéros de compte : 607000 = 607 ; un niveau de détail d'écart = « close » */
function checkCompte(given, expected) {
  const norm = x => String(x).replace(/\D/g, '').replace(/0+$/, '');
  const g = norm(given), list = [].concat(expected).map(norm);
  if (list.includes(g)) return 'ok';
  if (list.some(e => g.length >= 3 && (e.startsWith(g) || g.startsWith(e)))) return 'close';
  return 'ko';
}
function fmtAnswer(q) {
  if (q.kind === 'ecriture') return journalText(q.lines);
  if (q.kind === 'choice') return q.options[q.answer].replace(/<[^>]+>/g, '');
  if (q.kind === 'texte') return [].concat(q.answer)[0] + (q.answerNote ? ' — ' + q.answerNote : '');
  if (q.kind === 'compte') { const a = [].concat(q.answer)[0]; return a + (S.pcg?.[a] ? ' — ' + S.pcg[a] : ''); }
  const d = q.decimals ?? 2;
  const v = fmt(q.answer, d).replace(/,0+$/, d ? (q.unit === '€' && d === 2 ? ',00' : '') : '');
  return v + (q.unit === '%' ? ' %' : q.unit === '€' ? ' €' : q.unit ? ' ' + q.unit : '');
}

// ─────────── Saisie d'écritures comptables (question kind: 'ecriture')
// q.lines = [[compte | [comptes acceptés], débit, crédit], …] ; q.date / q.libelle facultatifs.
const fmtM = v => (v ? fmt(v, 2) : '');
const normAcc = x => String(x).replace(/\D/g, '');
/** Libellé PCG d'un numéro tapé : exact, sinon compte « famille » le plus proche */
function pcgLabel(code) {
  const pcg = S.pcg; const n = normAcc(code);
  if (!pcg || !n) return null;
  if (pcg[n]) return { lab: pcg[n], exact: true, acc: n };
  const z = n.replace(/0+$/, '');
  if (z && pcg[z]) return { lab: pcg[z], exact: true, acc: z };
  for (let k = z.length - 1; k >= 2; k--) if (pcg[z.slice(0, k)]) return { lab: pcg[z.slice(0, k)], exact: false, acc: z.slice(0, k) };
  return { lab: null };
}
function journalHTML(lines, date, lib) {
  const acc = c => [].concat(c)[0];
  return `<table class="jnl"><thead><tr><th colspan="3">${date || 'Journal'}</th><th>Débit</th><th>Crédit</th></tr></thead><tbody>${lines.map(([c, d, cr]) => { const a = acc(c), l = S.pcg?.[a] || pcgLabel(a)?.lab || ''; return `<tr><td class="cd">${d ? a : ''}</td><td class="cc">${d ? '' : a}</td><td class="${d ? '' : 'lc'}">${esc(l)}</td><td class="m">${fmtM(d)}</td><td class="m">${fmtM(cr)}</td></tr>`; }).join('')}${lib ? `<tr class="lib"><td></td><td></td><td colspan="3">« ${lib} »</td></tr>` : ''}</tbody></table>`;
}
function journalText(lines) {
  return lines.map(([c, d, cr]) => { const a = [].concat(c)[0]; return `${d ? 'Débit ' : 'Crédit'} ${a} ${S.pcg?.[a] || pcgLabel(a)?.lab || ''} : ${fmt(d || cr, 2)} €`; }).join(' ; ');
}
function journalGrid(q) {
  const n = Math.max(2, Math.min(3, q.lines.length));
  return `<div class="jsaisie">${q.date || q.libelle ? `<div class="js-cap">${q.date ? `<b>${q.date}</b>` : ''}${q.libelle ? `<span>« ${q.libelle} »</span>` : ''}</div>` : ''}
    <div class="js-head"><span>Compte</span><span>Libellé</span><span>Débit</span><span>Crédit</span><span></span></div>
    <div class="js-rows">${Array.from({ length: n }, () => journalRow()).join('')}</div>
    <div class="js-foot"><button type="button" class="btn sm ghost" data-j="add">${icon('plus')}Ligne</button><span class="js-tot"></span></div></div>`;
}
function journalRow() {
  return `<div class="js-row"><input class="js-acc" inputmode="numeric" autocomplete="off" placeholder="N°" aria-label="Numéro de compte"><span class="js-lab"></span><input class="js-amt js-d" inputmode="decimal" autocomplete="off" placeholder="Débit" aria-label="Débit"><input class="js-amt js-c" inputmode="decimal" autocomplete="off" placeholder="Crédit" aria-label="Crédit"><button type="button" class="js-del" data-j="del" title="Supprimer la ligne" aria-label="Supprimer la ligne">${icon('x')}</button></div>`;
}
function journalGridApi(box) {
  const rowsEl = $('.js-rows', box), tot = $('.js-tot', box);
  const rows = () => $$('.js-row', box);
  const read = () => rows().map(r => ({ r, acc: normAcc($('.js-acc', r).value), d: parseAnswer($('.js-d', r).value) || 0, c: parseAnswer($('.js-c', r).value) || 0 }))
    .filter(x => x.acc || x.d || x.c);
  const label = r => {
    const v = $('.js-acc', r).value, L = pcgLabel(v), lab = $('.js-lab', r);
    lab.className = 'js-lab' + (L && !L.exact && L.lab ? ' approx' : '') + (L && !L.lab ? ' unk' : '');
    lab.textContent = !v ? '' : !L ? '' : L.lab ? (L.exact ? L.lab : `${L.acc} · ${L.lab}`) : 'Compte introuvable';
  };
  const totals = () => {
    const l = read(), D = l.reduce((a, x) => a + x.d, 0), C = l.reduce((a, x) => a + x.c, 0);
    const bal = Math.abs(D - C) < 0.005;
    tot.className = 'js-tot' + (D || C ? (bal ? ' bal' : ' unbal') : '');
    tot.innerHTML = D || C ? `Débit <b>${fmt(D, 2)}</b> · Crédit <b>${fmt(C, 2)}</b>${bal ? ` ${icon('check')}équilibrée` : ` · écart ${fmt(Math.abs(D - C), 2)}`}` : '';
  };
  box.addEventListener('input', e => {
    const r = e.target.closest('.js-row'); if (!r) return;
    if (e.target.classList.contains('js-acc')) label(r);
    // un montant au débit vide le crédit de la même ligne, et inversement
    if (e.target.classList.contains('js-d') && e.target.value) $('.js-c', r).value = '';
    if (e.target.classList.contains('js-c') && e.target.value) $('.js-d', r).value = '';
    rows().forEach(x => x.classList.remove('ok', 'close', 'ko'));
    if (r === rows().at(-1) && e.target.value) rowsEl.insertAdjacentHTML('beforeend', journalRow());
    totals();
  });
  box.addEventListener('click', e => {
    const j = e.target.closest('[data-j]')?.dataset.j; if (!j || box.classList.contains('locked')) return;
    if (j === 'add') { rowsEl.insertAdjacentHTML('beforeend', journalRow()); $('.js-row:last-child .js-acc', box).focus(); }
    if (j === 'del') { const r = e.target.closest('.js-row'); if (rows().length > 1) r.remove(); else $$('input', r).forEach(i => { i.value = ''; }), label(r); totals(); }
  });
  box.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const ins = $$('input', box), i = ins.indexOf(e.target);
    if (ins[i + 1]) ins[i + 1].focus(); else box.closest('.q')?.querySelector('[data-a=check]')?.click();
  });
  return {
    value: () => (read().length ? 'saisie' : ''),
    lock: () => { box.classList.add('locked'); $$('input', box).forEach(i => { i.disabled = true; }); },
    check(expected) {
      const given = read();
      if (!given.length) return { empty: true };
      const exp = expected.map(([c, d, cr]) => ({ accs: [].concat(c).map(String), side: d ? 'd' : 'c', amt: d || cr, used: false }));
      const same = (a, b) => Math.abs(a - b) < 0.015;
      given.forEach(g => { g.side = g.d && !g.c ? 'd' : g.c && !g.d ? 'c' : null; g.amt = g.d || g.c; g.res = 'ko'; g.why = ''; });
      // 1) compte exact + bon sens + bon montant, 2) même chose avec un compte « famille »
      for (const pass of ['ok', 'close']) given.filter(g => g.res === 'ko').forEach(g => {
        const e = exp.find(x => !x.used && x.side === g.side && same(x.amt, g.amt) && x.accs.some(a => checkCompte(g.acc, a) === pass));
        if (e) { e.used = true; g.res = pass; }
      });
      // explications pour les lignes fausses
      given.filter(g => g.res === 'ko').forEach(g => {
        const left = exp.filter(x => !x.used);
        if (!g.acc) g.why = 'numéro de compte manquant';
        else if (!g.side) g.why = 'mets le montant au débit OU au crédit';
        else if (left.some(x => x.accs.some(a => checkCompte(g.acc, a) !== 'ko') && x.side !== g.side)) g.why = 'bon compte, mais pas du bon côté';
        else if (left.some(x => x.accs.some(a => checkCompte(g.acc, a) !== 'ko'))) g.why = 'bon compte, montant à revoir';
        else if (left.some(x => x.side === g.side && same(x.amt, g.amt))) g.why = 'bon montant, mais pas le bon compte';
        else g.why = 'ligne inattendue';
      });
      rows().forEach(r => r.classList.remove('ok', 'close', 'ko'));
      given.forEach(g => { g.r.classList.add(g.res); g.r.title = g.why; });
      const okN = given.filter(g => g.res !== 'ko').length, missing = exp.filter(x => !x.used).length;
      const D = given.reduce((a, x) => a + x.d, 0), C = given.reduce((a, x) => a + x.c, 0);
      let status = !missing && okN === given.length ? (given.some(g => g.res === 'close') ? 'close' : 'ok') : 'ko';
      const parts = [];
      if (status === 'ok') parts.push(`${exp.length} lignes justes, débit = crédit = ${fmt(D, 2)} €.`);
      if (status === 'close') parts.push('Un compte est juste mais pas assez précis (compte « famille ») : regarde la correction.');
      if (status === 'ko') {
        parts.push(`${okN} ligne${okN > 1 ? 's' : ''} juste${okN > 1 ? 's' : ''} sur ${exp.length}.`);
        const bad = given.filter(g => g.res === 'ko' && g.why).map(g => `<b>${g.acc || '?'}</b> : ${g.why}`);
        if (bad.length) parts.push(bad.join(' · ') + '.');
        if (missing && okN === given.length) parts.push(`Il manque ${missing} ligne${missing > 1 ? 's' : ''}.`);
        if (Math.abs(D - C) >= 0.005) parts.push(`Ton écriture n'est pas équilibrée (écart ${fmt(Math.abs(D - C), 2)} €).`);
      }
      return { status, msg: parts.join(' ') };
    },
  };
}

// ─────────── « Demander à Claude » : exercice + correction en texte, en une action
function journalMd(lines) {
  return ['| Compte | Libellé | Débit | Crédit |', '| --- | --- | ---: | ---: |', ...lines.map(([c, d, cr]) => { const a = [].concat(c)[0]; return `| ${a} | ${S.pcg?.[a] || pcgLabel(a)?.lab || ''} | ${fmtM(d)} | ${fmtM(cr)} |`; })].join('\n');
}
function exerciseMd({ what, title, chapter, statement, questions }) {
  const c = chapter && chap(chapter);
  let t = `Je révise « ${S.name} » (${S.school || 'M1'})${c ? `, chapitre ${c.num} : ${c.title}` : ''}. Voici ${what}, avec sa correction. J'ai une question dessus (en bas).\n\n# ${htmlToMd(title)}\n\n## Énoncé\n\n${htmlToMd(statement)}`;
  questions.forEach((q, i) => {
    t += `\n\n## ${questions.length > 1 ? `Question ${i + 1}` : 'Question'}\n\n${htmlToMd(q.label)}`;
    if (q.kind === 'choice') t += '\n\n' + q.options.map((o, k) => `${String.fromCharCode(65 + k)}. ${htmlToMd(o)}`).join('\n');
    if (q.steps?.length) t += '\n\n**Correction :**\n\n' + q.steps.map((x, k) => `${k + 1}. ${htmlToMd(x)}`).join('\n');
    t += q.kind === 'ecriture' ? `\n\n**Écriture attendue${q.date ? ` (${q.date})` : ''} :**\n\n${journalMd(q.lines)}` : `\n\n**Réponse attendue :** ${fmtAnswer(q)}`;
  });
  return t;
}
const askBtn = (label = 'Demander à Claude') => `<button type="button" class="btn sm ghost ask-btn" data-ask>${icon('message-circle')}${label}</button>`;

// ════════════════════════════ Vues ════════════════════════════
const routes = {
  '': viewHome,
  cours: viewCourse,
  exercices: viewExercises,
  entrainement: viewTraining,
  quiz: viewQuiz,
  fiches: viewCards,
  outils: viewTools,
  examen: viewExam,
  suivi: viewProgress,
  defi: () => runTraining(S.notions.map(n => n.id), 5, 'daily'),
  matieres: viewSubjects,
};

function render() {
  if (cleanup) { cleanup(); cleanup = null; }
  // les paramètres (?chap=…, ?set=…) sont lus par les vues : on les retire pour trouver la page
  const parts = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean).map(decodeURIComponent);
  const fn = routes[parts[0] || ''] || viewHome;
  view.innerHTML = '';
  view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
  fn(...parts.slice(1));
  $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === (parts[0] || '')));
  // Calculatrice + brouillon : disponibles là où l'on calcule
  const r0 = parts[0] || '', ex = r0 === 'exercices' && parts[1] && S.exercises.find(x => x.id === parts[1].split('?')[0]);
  const enabled = !!(ex || ['entrainement', 'defi', 'examen'].includes(r0) || (r0 === 'quiz' && parts[1]) || (r0 === 'cours' && parts[1]));
  const key = ex ? `${S.id}:ex:${ex.id}` : r0 === 'cours' ? `${S.id}:cours:${parts[1]}` : `${S.id}:${r0}`;
  const label = ex ? `${S.sets[ex.set].short} ${ex.num}` : r0 === 'cours' ? (chap(parts[1])?.title || '') : r0 === 'examen' ? 'Examen blanc' : r0 === 'quiz' ? 'Quiz' : 'Entraînement';
  if (wb && wb.subj !== S.id) { wb.setSubject(S.templates, S.sheetHint); wb.subj = S.id; }
  wb?.setContext(key, label, enabled);
  $('#more-btn')?.classList.toggle('active', ['fiches', 'quiz', 'examen', 'outils', 'suivi', 'matieres'].includes(parts[0]));
  renderMath(view);
  mountWidgets(view);
  if (!location.hash.includes('#sec-')) window.scrollTo({ top: 0 });
  updateChrome();
}
function updateChrome() {
  const e = examInfo();
  $$('.exam-chip').forEach(c => { c.innerHTML = e.date ? `${icon('calendar-days')}<b>${e.label}</b><span>Éval ${frDate(e.date, { day: 'numeric', month: 'short' })}</span>` : `${icon('calendar-days')}<b>${S.short}</b><span>Date d'éval à fixer</span>`; c.onclick = () => { location.hash = '#/suivi/date'; }; c.style.cursor = 'pointer'; c.title = "Changer la date d'évaluation"; });
  const xp = xpTotal(), L = levelOf(xp);
  $$('.me-name').forEach(n => n.textContent = store.get().name || 'Toi');
  const si = syncInfo();
  const sIc = !si.code ? '' : si.status === 'ok' ? `<span class="sync-ic ok" title="Synchronisé">${icon('cloud-check')}</span>` : si.status === 'connecting' ? `<span class="sync-ic" title="Synchronisation…">${icon('cloud')}</span>` : `<span class="sync-ic off" title="Hors ligne : la synchro reprendra">${icon('cloud-off')}</span>`;
  $$('.me-lvl').forEach(n => n.innerHTML = `${icon('star')}Niveau ${L.lvl} · ${S.short}${sIc}`);
  $$('.topbar .stat.gem').forEach(n => n.innerHTML = `${icon('gem')}${xp}`);
  $$('[data-mascot]').forEach(n => { if (!n.firstChild) n.innerHTML = mascot(+n.dataset.mascot); });
}

// ─────────── Accueil
function viewHome() {
  const st = store.get();
  const g = globalMastery(), e = examInfo(), xp = xpTotal(), L = levelOf(xp), sk = streak();
  const plan = buildPlan(), today = todayISO();
  const todayPlan = plan.find(p => p.day === today) || plan.find(p => p.day > today);
  const weak = S.notions.map(n => ({ ...n, s: notionScore(n.id), t: st.train[`${S.id}:${n.id}`] })).sort((a, b) => a.s - b.s).slice(0, 4);
  const next = nextAction();
  const daily = (st.daily || {})[today];
  const secs = S.chapters.reduce((a, c) => a + c.sections.length, 0), read = Object.keys(st.read).filter(mine).length;
  const exDone = S.exercises.filter(x => exStatus(x).complete).length;
  const quizDone = Object.keys(st.quiz).filter(mine).length;
  const bdg = badgeList();
  view.innerHTML = `
  <div class="hello">${mascot(58)}<div><small>${greet()} ${esc(st.name || '')} !</small><h1>On avance aujourd'hui ?</h1></div>
    <div class="stats"><span class="stat fire" title="Jours d'affilée">${icon('flame')}${sk} j</span><span class="stat gem" title="Points d'expérience">${icon('gem')}${xp} XP</span><span class="stat lvlp">${icon('star')}Niveau ${L.lvl}</span></div></div>

  ${syncInfo().code ? '' : `<a class="sync-hint" href="#/suivi">${icon('refresh-ccw')}<span><b>Relie ton PC et ton téléphone</b> pour garder la même progression partout</span>${icon('chevron-right')}</a>`}
  <div class="bento">
    <div class="hero">
      <span class="pillbar">${icon('calendar-days')}${e.d == null ? "Date d'évaluation à fixer" : e.d > 1 ? `Évaluation dans ${e.d} jours` : e.d === 1 ? 'Évaluation demain' : e.d === 0 ? "C'est le jour J" : 'Évaluation passée'}</span>
      <h2>${S.name}</h2>
      <p>${e.d >= 0 && e.d != null ? frDate(e.date).replace(/^./, m => m.toUpperCase()) + ' · ' : ''}${S.chapters.length} chapitres, ${S.exercises.length} exercices corrigés</p>
      <div class="hero-foot"><a class="btn lime" href="${next.href}">${icon(next.icon)}${next.label}</a><div class="hero-prog">${bar(g)}${pctTxt(g)}</div></div>
      ${sticker('lunettes')}
    </div>
    <div class="tiles-wrap">
      <div class="tiles">
        <a class="tile bg-violet" href="#/cours"><span class="ti">${icon('book-open')}</span><span>Cours</span><small>${read}/${secs} parties</small></a>
        <a class="tile bg-green" href="#/exercices"><span class="ti">${icon('pencil-line')}</span><span>Exercices</span><small>${exDone}/${S.exercises.length} réussis</small></a>
        <a class="tile bg-coral" href="#/quiz"><span class="ti">${icon('circle-help')}</span><span>Quiz</span><small>${quizDone}/${S.chapters.length} faits</small></a>
      </div>
      <div class="card plan-mini"><div class="card-h"><h2>${icon('calendar-days')}Au programme</h2><a href="#/suivi" class="more">Plan</a></div>${todayPlan ? planDay(todayPlan, true) : '<p class="muted">Plan terminé.</p>'}</div>
    </div>
  </div>

  <div class="daily ${daily ? 'done-today' : ''}"><div><h2>${daily ? 'Défi relevé !' : 'Défi du jour'}</h2><p>${daily ? `${daily.score}/${daily.total} aujourd'hui. Nouveau défi demain.` : '5 questions mélangées, nouveaux nombres à chaque fois'}</p><a class="btn" href="#/defi">${icon(daily ? 'refresh-cw' : 'play')}${daily ? 'Rejouer' : 'Relever le défi'}</a></div>${sticker(daily ? 'victoire' : 'idee')}</div>

  <section><div class="sec-h"><h2>Continuer l'apprentissage</h2><a class="more" href="#/cours">Tout voir${icon('chevron-right')}</a></div>
    <div class="row-scroll">${S.chapters.map(c => courseCard(c)).join('')}</div></section>

  <section class="grid-2">
    <div class="card"><div class="card-h"><h2>${icon('target')}À renforcer</h2><a href="#/entrainement" class="more">S'entraîner</a></div>
      <ul class="weak">${weak.map(n => `<li><a href="#/entrainement/${n.id}"><span>${n.label}</span>${bar(n.s, n.s < .4 ? 'low' : n.s < .75 ? 'mid' : 'high')}<em>${n.t ? `${n.t.last.filter(Boolean).length}/${n.t.last.length} justes` : 'à découvrir'}</em></a></li>`).join('')}</ul></div>
    <div class="card"><div class="card-h"><h2>${icon('trophy')}Badges</h2><span class="more">${bdg.filter(b => b.on).length}/${bdg.length}</span></div>
      <div class="badges">${bdg.slice(0, 6).map(badgeHtml).join('')}</div></div>
  </section>`;
}
function badgeHtml(b) { return `<div class="badge ${b.on ? 'on' : ''}" title="${b.d}"><span class="bi">${icon(b.ic)}</span>${b.t}<small>${b.d}</small></div>`; }
function nextAction() {
  const st = store.get();
  for (const c of S.chapters) {
    const unread = c.sections.find(s => !st.read[`${S.id}:${s.id}`]);
    const cs = chapterStats(c);
    if (unread && cs.read < 1) return { href: `#/cours/${c.id}/${unread.id}`, label: `Reprendre : ${unread.title}`, icon: 'book-open' };
  }
  const ex = S.exercises.find(e => e.set === S.mainSet && !exStatus(e).complete) || S.exercises.find(e => !exStatus(e).complete);
  if (ex) return { href: `#/exercices/${ex.id}`, label: `${S.sets[ex.set].short} ${ex.num} — ${ex.title}`, icon: 'pencil-line' };
  return { href: '#/entrainement', label: 'Entraînement ciblé', icon: 'target' };
}

// Plan de révision jusqu'à l'évaluation
function buildPlan() {
  const tasks = S.plan || [];
  const today = todayISO();
  const date = examDate();
  const left = date ? daysBetween(today, date) : 10;
  if (left <= 0 || !tasks.length) return [];
  const start = new Date(today + 'T12:00:00');
  const plan = [];
  // On répartit les blocs sur les jours disponibles (avant le jour J, ou sur 10 jours sans date)
  for (let i = 0; i < Math.min(Math.max(1, left), 14); i++) {
    const d = new Date(start); d.setDate(d.getDate() + i);
    plan.push({ day: todayISO(d), blocks: [] });
  }
  tasks.forEach((t, i) => { const idx = Math.min(plan.length - 1, Math.floor(i * plan.length / tasks.length)); plan[idx].blocks.push(t); });
  if (date && S.dayJ) plan.push({ day: date, blocks: [{ id: 'tJ', title: 'Jour J', items: S.dayJ }] });
  return plan.filter(p => p.blocks.length);
}
function planDay(p, compact = false) {
  const done = store.get().plan[p.day] || {};
  const isToday = p.day === todayISO();
  return `<div class="plan-day ${isToday ? 'today' : ''}"><h3>${isToday ? "Aujourd'hui" : frDate(p.day)}${!compact || !isToday ? '' : ` <span class="muted">· ${frDate(p.day, { weekday: 'long', day: 'numeric', month: 'long' })}</span>`}</h3>
  ${p.blocks.map(b => `<div class="plan-block"><h4>${b.title}</h4><ul>${b.items.map((it, k) => { const id = b.id + '-' + k; return `<li class="${done[id] ? 'done' : ''}"><button class="tick" data-plan="${p.day}|${id}" aria-label="Cocher">${icon(done[id] ? 'square-check' : 'square')}</button><a href="${it[1]}">${it[0]}</a></li>`; }).join('')}</ul></div>`).join('')}</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-plan]');
  if (!b) return;
  const [d, id] = b.dataset.plan.split('|');
  store.togglePlan(d, id);
  const li = b.closest('li'); const on = !!store.get().plan[d]?.[id];
  li.classList.toggle('done', on); b.innerHTML = icon(on ? 'square-check' : 'square');
});

// ─────────── Cours
function viewCourse(chapId, secId) {
  const st = store.get();
  if (!chapId) {
    view.innerHTML = `<header class="page-h"><div><h1>Le cours, en clair</h1><p class="lead">Chaque notion réexpliquée, avec des exemples résolus pas à pas et des schémas à manipuler.</p></div>${sticker('lit')}</header>
    <div class="chapters">${S.chapters.map(c => courseCard(c, `<ul class="toc-mini">${c.sections.map(s => `<li class="${st.read[`${S.id}:${s.id}`] ? 'read' : ''}">${s.title}</li>`).join('')}</ul>`)).join('')}</div>`;
    return;
  }
  const c = chap(chapId); if (!c) return viewCourse();
  const idx = S.chapters.indexOf(c);
  const prev = S.chapters[idx - 1], next = S.chapters[idx + 1];
  const exs = S.exercises.filter(e => e.chapter === c.id);
  view.innerHTML = `
  <div class="course">
    <aside class="toc"><a href="#/cours" class="back">${icon('chevron-left')}Tous les chapitres</a>
      <ol>${c.sections.map(s => `<li><a href="#/cours/${c.id}/${s.id}" data-sec="${s.id}" class="${st.read[`${S.id}:${s.id}`] ? 'read' : ''}">${icon(st.read[`${S.id}:${s.id}`] ? 'circle-check' : 'chevron-right')}<span>${s.title}</span></a></li>`).join('')}</ol>
      <div class="toc-cta"><a class="btn sm violet" href="#/quiz/${c.id}">${icon('circle-help')}Quiz du chapitre</a>${exs.length ? `<a class="btn sm ghost" href="#/exercices?chap=${c.id}">${icon('pencil-line')}${exs.length} exercices</a>` : ''}</div>
    </aside>
    <article class="lesson">
      <header class="lesson-hero bg-${c.color}">${icon(c.icon, 'big-ic')}<span class="chip-n">Chapitre ${c.num}</span><h1>${c.title}</h1><p>${c.subtitle} · ${c.source}</p></header>
      ${c.sections.map((s, i) => `<section class="lsec" id="sec-${s.id}"><div class="lsec-h"><span class="lsec-n">${c.num}.${i + 1}</span><h2>${s.title}</h2></div>${s.html}
        <div class="lsec-foot"><button type="button" class="btn sm ghost ask-btn" data-asksec="${s.id}">${icon('message-circle')}Une question sur cette partie ?</button>
        <button class="btn sm ${st.read[`${S.id}:${s.id}`] ? 'done' : 'ghost'} mark" data-read="${s.id}">${icon(st.read[`${S.id}:${s.id}`] ? 'circle-check' : 'check')}${st.read[`${S.id}:${s.id}`] ? 'Compris' : "J'ai compris  ·  +5 XP"}</button></div></section>`).join('')}
      <nav class="pager">${prev ? `<a href="#/cours/${prev.id}">${icon('chevron-left')}<span><small>Précédent</small>${prev.title}</span></a>` : '<span></span>'}${next ? `<a href="#/cours/${next.id}" class="nx"><span><small>Suivant</small>${next.title}</span>${icon('chevron-right')}</a>` : `<a href="#/exercices" class="nx"><span><small>Ensuite</small>Les exercices</span>${icon('chevron-right')}</a>`}</nav>
    </article>
  </div>`;
  // « Demander à Claude » : un exemple (avec ses données et toutes ses étapes) ou une partie entière
  const ctxMd = (sec) => `Je révise « ${S.name} » (${S.school || 'M1'}), chapitre ${c.num} : ${c.title}, partie « ${sec.querySelector('h2')?.textContent || ''} ».`;
  $$('.exemple', view).forEach(ex => {
    const b = h(`<button type="button" class="ask-mini" title="Copier l'exemple et sa solution pour poser une question à Claude">${icon('message-circle')}<span>Demander à Claude</span></button>`);
    ex.prepend(b);
    b.onclick = () => {
      // données de l'exemple : les paragraphes et tableaux juste avant lui
      const before = []; let p = ex.previousElementSibling;
      while (p && before.length < 4 && !p.matches('.exemple, .box, .lsec-h, .lsec-foot, h2, h3')) { before.unshift(p); p = p.previousElementSibling; }
      const sec = ex.closest('.lsec');
      askClaude(`${ctxMd(sec)} Voici un exemple résolu du cours. J'ai une question dessus (en bas).\n\n${before.map(x => htmlToMd(x)).join('\n\n')}\n\n${htmlToMd(ex)}`, { toast, title: "Demander à Claude sur l'exemple" });
    };
  });
  $$('[data-asksec]', view).forEach(b => b.onclick = () => {
    const sec = b.closest('.lsec'), clone = sec.cloneNode(true);
    clone.querySelectorAll('.lsec-foot, .lsec-n, .ask-mini, .ex-ctrl').forEach(x => x.remove());
    askClaude(`${ctxMd(sec)} Voici cette partie du cours. J'ai une question dessus (en bas).\n\n${htmlToMd(clone)}`, { toast, title: 'Demander à Claude sur cette partie' });
  });
  // Exemples résolus : révélation étape par étape
  $$('.exemple', view).forEach(ex => {
    const steps = $$('.steps > li', ex);
    if (!steps.length) return;
    steps.forEach((li, i) => { if (i) li.hidden = true; });
    const ctrl = h(`<div class="ex-ctrl"><button class="btn sm ghost" data-x="n">${icon('play')}Étape suivante</button><button class="btn sm ghost" data-x="a">Tout voir</button><span class="muted small">Essaie de deviner l'étape avant de la dévoiler.</span></div>`);
    ex.append(ctrl);
    const upd = () => { if (!steps.some(s => s.hidden)) ctrl.remove(); };
    ctrl.addEventListener('click', e => {
      const x = e.target.closest('[data-x]')?.dataset.x; if (!x) return;
      const hid = steps.filter(s => s.hidden);
      (x === 'a' ? hid : hid.slice(0, 1)).forEach(s => s.hidden = false); upd();
    });
  });
  $$('[data-read]', view).forEach(b => b.onclick = () => {
    const id = b.dataset.read, k = `${S.id}:${id}`, on = !store.get().read[k];
    store.markRead(k, on);
    b.className = `btn sm ${on ? 'done' : 'ghost'} mark`; b.innerHTML = `${icon(on ? 'circle-check' : 'check')}${on ? 'Compris' : "J'ai compris  ·  +5 XP"}`; updateChrome();
    const a = $(`.toc a[data-sec="${id}"]`, view); a.classList.toggle('read', on); a.firstElementChild.outerHTML = icon(on ? 'circle-check' : 'chevron-right');
    if (on) toast(`${icon('gem')}+5 XP · partie comprise`);
  });
  // Défilement vers la section + surlignage du sommaire
  if (secId) setTimeout(() => $('#sec-' + secId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { $$('.toc a', view).forEach(a => a.classList.toggle('cur', a.dataset.sec === en.target.id.slice(4))); } }), { rootMargin: '-30% 0px -60% 0px' });
  $$('.lsec', view).forEach(s => io.observe(s));
  cleanup = () => io.disconnect();
}

// ─────────── Exercices
function viewExercises(id) {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  if (id && !id.includes('?')) return viewExercise(id.split('?')[0]);
  const set = q.get('set') || 'all', ch = q.get('chap') || 'all';
  const list = S.exercises.filter(e => (set === 'all' || e.set === set) && (ch === 'all' || e.chapter === ch));
  const order = Object.keys(S.sets);
  const chF = ch !== 'all' && chap(ch);
  view.innerHTML = `${chF ? `<a href="#/cours/${chF.id}" class="back">${icon('chevron-left')}Retour au chapitre ${chF.num} : ${chF.title}</a>` : ''}<header class="page-h"><div><h1>${chF ? `Exercices du chapitre ${chF.num}` : 'Exercices corrigés'}</h1><p class="lead">${S.exLead || 'Ton TD, les rappels et des bonus au format éval.'} Tape ta réponse : vérification, indice, puis correction pas à pas.</p></div>${sticker('ordi')}</header>
  <div class="filters">${[['all', 'Tous'], ...order.map(k => [k, S.sets[k].short])].map(([k, l]) => `<a class="pill ${set === k ? 'on' : ''}" href="#/exercices?set=${k}${ch !== 'all' ? '&chap=' + ch : ''}">${l}</a>`).join('')}
  <span class="sep"></span>${[['all', 'Tous chapitres'], ...S.chapters.map(c => [c.id, c.title])].map(([k, l]) => `<a class="pill ${ch === k ? 'on' : ''}" href="#/exercices?chap=${k}${set !== 'all' ? '&set=' + set : ''}">${l}</a>`).join('')}</div>
  ${order.filter(k => list.some(e => e.set === k)).map(k => `<section><div class="sec-h"><h2>${S.sets[k].label}</h2></div><div class="ex-list">${list.filter(e => e.set === k).map(e => { const s = exStatus(e); return `
    <a class="ex-item ${s.complete ? 'complete' : s.tried ? 'started' : ''}" href="#/exercices/${e.id}"><span class="ex-num ${chap(e.chapter).color}">${e.num}</span><span class="ex-t"><b>${e.title}</b><small>${chap(e.chapter).title} · ${e.questions.length} question${e.questions.length > 1 ? 's' : ''}</small></span>${levelDots(e.level)}<span class="ex-st">${s.complete ? icon('circle-check') : `${s.done}/${s.total}`}</span></a>`; }).join('')}</div></section>`).join('')}`;
}
function viewExercise(id) {
  const e = S.exercises.find(x => x.id === id);
  if (!e) return viewExercises();
  const same = S.exercises.filter(x => x.set === e.set);
  const i = same.indexOf(e), prev = same[i - 1], next = same[i + 1];
  view.innerHTML = `<div class="ex-page">
    <a href="#/exercices?set=${e.set}" class="back">${icon('chevron-left')}${S.sets[e.set].label}</a>
    <header class="ex-head"><span class="ex-big bg-${chap(e.chapter).color}">${e.num}</span><div><div class="meta"><span class="tag ${chap(e.chapter).color}" style="margin:0">${S.sets[e.set].short}</span>${chap(e.chapter).title} ${levelDots(e.level)}</div><h1>${e.title}</h1></div></header>
    <div class="statement">${e.statement}</div>
    <div class="qs"></div>
    <div class="ex-foot">${askBtn('Une question ? Demander à Claude')}<a class="btn ghost" href="#/cours/${e.chapter}">${icon('book-open')}Revoir le cours</a>${e.notions[0] && S.generators[e.notions[0]] ? `<a class="btn ghost" href="#/entrainement/${e.notions[0]}">${icon('shuffle')}Exercices similaires</a>` : ''}</div>
    <nav class="pager">${prev ? `<a href="#/exercices/${prev.id}">${icon('chevron-left')}<span><small>Précédent</small>${prev.num} · ${prev.title}</span></a>` : '<span></span>'}${next ? `<a class="nx" href="#/exercices/${next.id}"><span><small>Suivant</small>${next.num} · ${next.title}</span>${icon('chevron-right')}</a>` : ''}</nav>
  </div>`;
  const qs = $('.qs', view);
  e.questions.forEach((q, k) => qs.append(questionBlock(q, { key: exKey(e.id, k), number: e.questions.length > 1 ? k + 1 : '' })));
  $('[data-ask]', view).onclick = () => askClaude(exerciseMd({ what: `l'exercice ${S.sets[e.set].short} ${e.num}`, title: e.title, chapter: e.chapter, statement: e.statement, questions: e.questions }), { toast });
}

// ─────────── Entraînement (exercices générés)
function viewTraining(preset) {
  const st = store.get();
  const chosen = new Set(preset && S.generators[preset] ? [preset] : []);
  view.innerHTML = `<header class="page-h"><div><h1>Des exercices à l'infini</h1><p class="lead">Nouveaux nombres à chaque question, correction détaillée. Choisis tes notions ou cible tes points faibles.</p></div>${sticker('reflechit')}</header>
  <div class="card train-setup">
    <h2>${icon('target')}Notions</h2>
    <div class="notion-grid">${S.notions.map(n => { const s = notionScore(n.id), t = st.train[`${S.id}:${n.id}`]; return `<button type="button" class="notion ${chosen.has(n.id) ? 'on' : ''}" data-n="${n.id}"><span>${n.label}</span><small>${chap(n.chapter).title}</small>${bar(s, s < .4 ? 'low' : s < .75 ? 'mid' : 'high')}<em>${t ? t.ok + '/' + t.total : 'nouveau'}</em></button>`; }).join('')}</div>
    <div class="setup-row"><button class="btn ghost sm" data-q="weak">${icon('wand-sparkles')}Cibler mes points faibles</button>${S.focus ? `<button class="btn ghost sm" data-q="ic">${S.focus.label}</button>` : ''}<button class="btn ghost sm" data-q="all">Tout</button><button class="btn ghost sm" data-q="none">Aucune</button></div>
    <div class="setup-row"><span>Nombre de questions</span>${[5, 10, 20].map(n => `<label class="radio"><input type="radio" name="cnt" value="${n}" ${n === 10 ? 'checked' : ''}><span>${n}</span></label>`).join('')}<button class="btn big" id="go">${icon('play')}Commencer</button></div>
  </div>`;
  const sync = () => $$('.notion', view).forEach(b => b.classList.toggle('on', chosen.has(b.dataset.n)));
  view.addEventListener('click', e => {
    const b = e.target.closest('.notion'); if (b) { chosen.has(b.dataset.n) ? chosen.delete(b.dataset.n) : chosen.add(b.dataset.n); sync(); }
    const qk = e.target.closest('[data-q]')?.dataset.q;
    if (qk) {
      chosen.clear();
      if (qk === 'weak') S.notions.slice().sort((a, b) => notionScore(a.id) - notionScore(b.id)).slice(0, 4).forEach(n => chosen.add(n.id));
      if (qk === 'ic') S.notions.filter(n => S.focus.chapters.includes(n.chapter)).forEach(n => chosen.add(n.id));
      if (qk === 'all') S.notions.forEach(n => chosen.add(n.id));
      sync();
    }
  });
  $('#go', view).onclick = () => {
    if (!chosen.size) S.notions.filter(n => !S.focus || S.focus.chapters.includes(n.chapter)).forEach(n => chosen.add(n.id));
    runTraining([...chosen], +$('input[name=cnt]:checked', view).value);
  };
}
function runTraining(ids, count, mode) {
  const r = rng();
  let i = 0, score = 0; const log = [];
  const nextQ = () => {
    if (i >= count) return finish();
    const nid = ids[Math.floor(r() * ids.length)];
    const gen = S.generators[nid](r);
    const n = S.notions.find(x => x.id === nid);
    let firstOk = null, counted = false;
    view.innerHTML = `<div class="train-run"><div class="run-top"><a href="${mode === 'daily' ? '#/' : '#/entrainement'}" class="back">${icon('x')}${mode === 'daily' ? 'Quitter' : 'Arrêter'}</a><div class="run-prog">${bar(i / count)}<span>${i + 1} / ${count}</span></div><span class="score">${icon('circle-check')}${score}</span></div>
      <div class="card run-card"><span class="tag ${chap(n.chapter).color}">${n.label}</span><div class="statement">${gen.statement}</div><div class="qs"></div>
      <div class="run-next">${askBtn()}<button class="btn big" id="nx" disabled>Question suivante${icon('arrow-right')}</button></div></div></div>`;
    const qs = $('.qs', view);
    let remaining = gen.questions.length;
    const done = (ok) => {
      if (counted) return;
      if (firstOk === null) firstOk = ok;
      remaining--;
      if (remaining <= 0 || !ok) {
        counted = true;
        store.recordTrain(`${S.id}:${nid}`, firstOk);
        if (firstOk) score++;
        log.push({ label: n.label, ok: firstOk });
        $('#nx', view).disabled = false; $('#nx', view).focus();
      }
    };
    gen.questions.forEach((q, k) => qs.append(questionBlock(q, {
      fresh: true, number: gen.questions.length > 1 ? k + 1 : '',
      onResult: (stt, first) => done(first && stt !== 'revealed'),
      onFirstFail: () => { if (firstOk === null) firstOk = false; },
    })));
    $('#nx', view).onclick = () => { i++; nextQ(); };
    $('[data-ask]', view).onclick = () => askClaude(exerciseMd({ what: `un exercice d'entraînement (${n.label})`, title: n.label, chapter: n.chapter, statement: gen.statement, questions: gen.questions }), { toast });
    renderMath(view);
    $('input', view)?.focus();
  };
  const finish = () => {
    if (mode === 'daily') store.recordDaily(score, count);
    updateChrome();
    const r = score / count;
    view.innerHTML = `<div class="train-run"><div class="card result">${sticker(r >= .8 ? 'victoire' : r >= .5 ? 'pouce' : 'triste')}<h2>${score} / ${count} du premier coup</h2><p class="tag violet">${icon('gem')}+${score * 8 + (mode === 'daily' ? 15 + score * 5 : 0)} XP</p><p class="muted">${score / count >= .8 ? 'Excellent, ces notions sont solides.' : score / count >= .5 ? 'Bonne base. Refais une série sur les notions ratées.' : 'Ça vient. Relis la méthode dans le cours, puis recommence.'}</p>
      <ul class="res-log">${log.map(l => `<li class="${l.ok ? 'ok' : 'ko'}">${icon(l.ok ? 'circle-check' : 'circle-x')}${l.label}</li>`).join('')}</ul>
      <div class="ex-foot" style="justify-content:center"><button class="btn big" id="again">${icon('refresh-cw')}Nouvelle série</button><a class="btn ghost" href="#/">Accueil</a></div></div></div>`;
    $('#again', view).onclick = () => runTraining(ids, count);
  };
  nextQ();
}

// ─────────── Quiz
function viewQuiz(chapId) {
  const st = store.get();
  if (!chapId) {
    view.innerHTML = `<header class="page-h"><div><h1>Vérifie ta compréhension</h1><p class="lead">Des QCM rapides pour tester tes réflexes et repérer les pièges.</p></div>${sticker('question')}</header>
    <div class="quiz-list">${S.chapters.map(c => { const h2 = st.quiz[`${S.id}:${c.id}`] || []; const best = h2.reduce((m, r) => Math.max(m, r.score / r.total), 0); return `<a class="quiz-item bg-${c.color}" href="#/quiz/${c.id}"><span class="qi">${icon(c.icon)}</span><h3>${c.title}</h3><p>${(S.quiz[c.id] || []).length} questions · ${h2.length ? `record ${pctTxt(best)}` : 'pas encore fait'}</p></a>`; }).join('')}
    <a class="quiz-item bg-yellow" href="#/quiz/tout"><span class="qi">${icon('shuffle')}</span><h3>Quiz mélangé</h3><p>12 questions, tous chapitres</p></a></div>`;
    return;
  }
  const r = rng();
  const pool = chapId === 'tout' ? shuffle(r, Object.entries(S.quiz).flatMap(([c, qs]) => qs.map(q => ({ ...q, c })))).slice(0, 12) : shuffle(r, (S.quiz[chapId] || []).map(q => ({ ...q, c: chapId })));
  const c0 = chapId !== 'tout' ? chap(chapId) : null, nEx = c0 ? S.exercises.filter(e => e.chapter === c0.id).length : 0;
  let i = 0, score = 0;
  const show = () => {
    if (i >= pool.length) {
      store.recordQuiz(`${S.id}:${chapId}`, score, pool.length);
      updateChrome();
      view.innerHTML = `<div class="train-run"><div class="card result">${sticker(score === pool.length ? 'victoire' : score / pool.length >= .6 ? 'pouce' : 'reflechit')}<h2>${score} / ${pool.length}</h2><p class="muted">${score === pool.length ? 'Sans faute !' : 'Relis les explications des questions ratées : ce sont souvent des pièges d\'examen.'}</p><div class="ex-foot" style="justify-content:center">${c0 ? `<a class="btn big" href="#/cours/${c0.id}">${icon('book-open')}Retour au chapitre</a>${nEx ? `<a class="btn big violet" href="#/exercices?chap=${c0.id}">${icon('pencil-line')}Faire les ${nEx} exercices</a>` : ''}` : ''}<a class="btn ${c0 ? 'ghost' : 'big'}" href="#/quiz/${chapId}">${icon('refresh-cw')}Recommencer</a><a class="btn ghost" href="#/quiz">Autres quiz</a></div></div></div>`;
      return;
    }
    const q = pool[i];
    const order = shuffle(r, q.opts.map((o, k) => ({ o, k })));
    view.innerHTML = `<div class="train-run"><div class="run-top"><a href="${c0 ? '#/cours/' + c0.id : '#/quiz'}" class="back">${icon('x')}Quitter</a><div class="run-prog">${bar(i / pool.length)}<span>${i + 1} / ${pool.length}</span></div><span class="score">${icon('circle-check')}${score}</span></div>
    <div class="card run-card quiz-card">${sticker('question', 'qstk')}<span class="tag ${chap(q.c)?.color || ''}">${chap(q.c)?.title || ''}</span><h2 class="qq">${q.q}</h2><div class="opts">${order.map(({ o, k }, j) => `<button class="opt" data-k="${k}"><span class="opt-l">${'ABCD'[j]}</span><span>${o}</span></button>`).join('')}</div><div class="exp" hidden></div><div class="run-next"><button class="btn big" id="nx" hidden>Suivante${icon('arrow-right')}</button></div></div></div>`;
    renderMath(view);
    $$('.opt', view).forEach(b => b.onclick = () => {
      if (view.querySelector('.opt.locked')) return;
      const ok = +b.dataset.k === q.ans; if (ok) score++;
      $$('.opt', view).forEach(o => { o.classList.add('locked'); if (+o.dataset.k === q.ans) o.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      const ex = $('.exp', view); ex.hidden = false; ex.innerHTML = `${icon(ok ? 'circle-check' : 'info')}<div><b>${ok ? 'Bien vu.' : 'Explication.'}</b> ${q.exp}</div>`; renderMath(ex);
      $('#nx', view).hidden = false; $('#nx', view).focus();
    });
    $('#nx', view).onclick = () => { i++; show(); };
  };
  show();
}

// ─────────── Fiches mémo & formulaire
function viewCards(mode) {
  const st = store.get();
  const tabs = `<div class="filters"><a class="pill ${mode !== 'formulaire' ? 'on' : ''}" href="#/fiches">${icon('layers')}Cartes mémo</a><a class="pill ${mode === 'formulaire' ? 'on' : ''}" href="#/fiches/formulaire">${icon('book-marked')}Formulaire</a></div>`;
  if (mode === 'formulaire') {
    view.innerHTML = `<header class="page-h"><div><h1>Toutes les formules sur une page</h1><p class="lead">À relire la veille et le matin de l'évaluation. Imprimable.</p></div>${sticker('livres')}</header>${tabs}<div class="actions"><button class="btn ghost sm" onclick="window.print()">${icon('printer')}Imprimer</button></div>
    <div class="formulaire">${S.chapters.map(c => `<section class="card"><h2>${icon(c.icon)}${c.title}</h2><dl>${S.cards.filter(k => k.chapter === c.id).map(k => `<dt>${k.front}</dt><dd>${k.back}</dd>`).join('')}</dl></section>`).join('')}</div>`;
    return;
  }
  const today = todayISO();
  const due = S.cards.filter(c => { const s = st.cards[`${S.id}:${c.id}`]; return !s || s.due <= today; });
  const mastered = S.cards.filter(c => (st.cards[`${S.id}:${c.id}`]?.box || 0) >= 4).length;
  view.innerHTML = `<header class="page-h"><div><h1>Cartes mémo</h1><p class="lead">Réponds dans ta tête, retourne la carte. Celles que tu connais reviennent moins souvent.</p></div>${sticker('livres')}</header>${tabs}
  <div class="kpis"><div><span>À revoir aujourd'hui</span><b>${due.length}</b></div><div><span>Maîtrisées</span><b>${mastered} / ${S.cards.length}</b></div></div>
  <div class="filters">${[['due', 'À revoir'], ['all', 'Toutes'], ...S.chapters.map(c => [c.id, c.title])].map(([k, l], j) => `<button class="pill ${j === 0 ? 'on' : ''}" data-deck="${k}">${l}</button>`).join('')}</div>
  <div id="deck"></div>`;
  const play = (deckId) => {
    const r = rng();
    let cards = deckId === 'due' ? due : deckId === 'all' ? S.cards : S.cards.filter(c => c.chapter === deckId);
    cards = shuffle(r, cards);
    let i = 0;
    const box = $('#deck', view);
    const show = () => {
      if (!cards.length || i >= cards.length) { box.innerHTML = `<div class="card result">${sticker(cards.length ? 'fier' : 'dort')}<h2>${cards.length ? 'Paquet terminé' : 'Rien à revoir pour le moment'}</h2><p class="muted">Reviens demain, ou révise un autre paquet.</p></div>`; return; }
      const c = cards[i], s = st.cards[`${S.id}:${c.id}`];
      box.innerHTML = `<div class="flash-wrap"><div class="run-prog">${bar(i / cards.length)}<span>${i + 1} / ${cards.length}</span></div>
      <button class="flash" aria-label="Retourner la carte"><div class="face front"><span class="tag">${chap(c.chapter).title}${s ? ` · boîte ${s.box}` : ''}</span><div>${c.front}</div><small>Touche pour retourner</small></div><div class="face back"><div>${c.back}</div></div></button>
      <div class="flash-btns" hidden><button class="btn ghost" data-k="0">${icon('rotate-ccw')}À revoir</button><button class="btn" data-k="1">${icon('check')}Je savais</button></div></div>`;
      renderMath(box);
      const fl = $('.flash', box);
      fl.onclick = () => { fl.classList.toggle('flipped'); $('.flash-btns', box).hidden = false; };
      $$('[data-k]', box).forEach(b => b.onclick = () => { store.recordCard(`${S.id}:${c.id}`, b.dataset.k === '1'); i++; show(); });
    };
    show();
  };
  $$('[data-deck]', view).forEach(b => b.onclick = () => { $$('[data-deck]', view).forEach(x => x.classList.toggle('on', x === b)); play(b.dataset.deck); });
  play('due');
}

// ─────────── Outils (calculatrice financière)
function viewTools() {
  if (S.tools === 'compta') return viewToolsCompta(view, S, toast);
  if (S.tools === 'sap') return viewToolsSap(view, S, toast);
  view.innerHTML = `<header class="page-h"><div><h1>Calculatrice financière</h1><p class="lead">Vérifie tes résultats : chaque calcul affiche la formule, comme sur ta copie.</p></div>${sticker('graphique')}</header>
  <div class="card tool">
    <h2>${icon('calculator')}Intérêts composés : trouver l'inconnue</h2>
    <div class="seg" id="unk">${[['Vn', 'Valeur acquise Vn'], ['C', 'Capital C'], ['t', 'Taux t'], ['n', 'Durée n']].map(([k, l], j) => `<button class="${j === 0 ? 'on' : ''}" data-u="${k}">${l}</button>`).join('')}</div>
    <div class="tool-grid">
      <label data-f="C">Capital C (€)<input id="fC" type="text" inputmode="decimal" value="5000"></label>
      <label data-f="Vn">Valeur acquise Vn (€)<input id="fVn" type="text" inputmode="decimal" value="10000"></label>
      <label data-f="t">Taux (%)<span class="two"><input id="ft" type="text" inputmode="decimal" value="3"><select id="ftu">${Object.keys(PER).map(u => `<option ${u === 'semestriel' ? 'selected' : ''}>${u}</option>`).join('')}</select></span></label>
      <label data-f="n">Durée<span class="two"><input id="fa" type="text" inputmode="decimal" value="5" title="années"><em>ans</em><input id="fm" type="text" inputmode="decimal" value="3" title="mois"><em>mois</em></span></label>
      <label>Capitalisation<select id="fcap">${Object.keys(PER).map(u => `<option ${u === 'mensuel' ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
    </div>
    <div id="tout" class="w-steps"></div>
  </div>
  <div class="card tool"><h2>${icon('clock')}Convertisseur de durées</h2>
    <div class="tool-grid"><label>Années<input id="da" type="text" inputmode="decimal" value="6"></label><label>Mois<input id="dm" type="text" inputmode="decimal" value="9"></label></div><div id="dout"></div></div>
  <div data-widget="converter"></div>
  <div data-widget="chain"></div>
  <div data-widget="delta"></div>`;
  let unk = 'Vn';
  const v = id => parseAnswer($('#' + id, view).value);
  const calc = () => {
    $$('[data-f]', view).forEach(l => l.classList.toggle('dis', l.dataset.f === unk));
    const cap = $('#fcap', view).value, tu = $('#ftu', view).value;
    const C = v('fC'), Vn = v('fVn'), t = v('ft') / 100, mois = (v('fa') || 0) * 12 + (v('fm') || 0);
    const per = 12 / PER[cap];
    const n = mois / per;
    const tc = eqRate(t, tu, cap);
    const out = $('#tout', view);
    let s = `<p>Capitalisation ${UNIT_ADJ_F[cap]} ⇒ on travaille en <b>${UNIT_NOUN[cap]}</b>.</p>`;
    if (unk !== 't' && tu !== cap) s += `<p>Taux ${cap} équivalent : $(1 + ${num(t, 6).replace(',', '{,}')})^{${PER[tu]}/${PER[cap]}} - 1 = ${num(tc * 100, 5).replace(',', '{,}')}\\,\\%$</p>`;
    if (unk !== 'n') s += `<p>Durée : ${mois} mois $= ${num(n, 4).replace(',', '{,}')}$ ${UNIT_NOUN[cap]}.</p>`;
    let res = '';
    if (unk === 'Vn') { const r = C * Math.pow(1 + tc, n); s += `<p>$V_n = C(1+t)^n = ${fmt(C).replace(',', '{,}').replace(/\s/g, '\\,')} \\times ${num(1 + tc, 6).replace(',', '{,}')}^{${num(n, 4).replace(',', '{,}')}}$</p>`; res = `Vn = ${fmt(r)} € · intérêts ${fmt(r - C)} €`; }
    if (unk === 'C') { const r = Vn * Math.pow(1 + tc, -n); s += `<p>$C = V_n(1+t)^{-n}$</p>`; res = `C = ${fmt(r)} €`; }
    if (unk === 't') { const r = Math.pow(Vn / C, 1 / n) - 1; s += `<p>$t = \\left(\\dfrac{V_n}{C}\\right)^{\\frac{1}{n}} - 1$ avec $n = ${num(n, 4).replace(',', '{,}')}$ ${UNIT_NOUN[cap]}</p>`; res = `t = ${fmt(r * 100, 4)} % par ${UNIT_ONE[cap]} · soit ${fmt(eqRate(r, cap, 'annuel') * 100, 3)} % annuel`; }
    if (unk === 'n') { const r = Math.log(Vn / C) / Math.log(1 + tc); s += `<p>$n = \\dfrac{\\ln(V_n/C)}{\\ln(1+t)}$</p>`; res = `n = ${fmt(r, 3)} ${UNIT_NOUN[cap]} ≈ ${anneesEnTexte(r / PER[cap])}`; }
    s += `<p class="big"><strong>${isFinite(parseFloat(res.split('=')[1])) || res.includes('€') ? res : 'Complète les champs'}</strong></p>`;
    out.innerHTML = s; renderMath(out);
  };
  $('#unk', view).onclick = e => { const b = e.target.closest('[data-u]'); if (!b) return; unk = b.dataset.u; $$('#unk button', view).forEach(x => x.classList.toggle('on', x === b)); calc(); };
  $$('.tool input, .tool select', view).forEach(i => i.addEventListener('input', calc));
  const dcalc = () => { const m = (parseAnswer($('#da', view).value) || 0) * 12 + (parseAnswer($('#dm', view).value) || 0); $('#dout', view).innerHTML = `<div class="kpis">${[['mois', m], ['trimestres', m / 3], ['semestres', m / 6], ['années', m / 12]].map(([l, x]) => `<div><span>${l}</span><b>${num(x, 4)}</b></div>`).join('')}</div>`; };
  $('#da', view).oninput = dcalc; $('#dm', view).oninput = dcalc;
  calc(); dcalc();
}

// ─────────── Examen blanc
function viewExam() {
  const hist = store.get().exams.filter(x => x.subject === S.id);
  view.innerHTML = `<header class="page-h"><div><h1>Examen blanc</h1><p class="lead">8 exercices au format éval, sans indice. À la fin : ta note sur 20 et toutes les corrections.</p></div>${sticker('diplome')}</header>
  <div class="grid-2"><div class="card"><h2>${icon('timer')}Règles</h2><ul class="rules">${(S.examRules || []).map(x => `<li>${x}</li>`).join('')}</ul><button class="btn big" id="start">${icon('play')}Lancer l'examen</button></div>
  <div class="card"><h2>${icon('chart-column')}Tes examens blancs</h2>${hist.length ? `<ul class="exam-hist">${hist.slice().reverse().map(x => `<li><span>${frDate(x.at, { day: 'numeric', month: 'short' })}</span>${bar(x.note20 / 20)}<b>${fmt(x.note20, 1)} / 20</b></li>`).join('')}</ul>` : '<p class="muted">Aucun pour l\'instant. Idéal : un premier maintenant pour te situer, un second la veille.</p>'}</div></div>`;
  $('#start', view).onclick = startExam;
}
function startExam() {
  const r = rng();
  const blueprint = S.examBlueprint(r);
  const items = blueprint.map(id => ({ id, gen: S.generators[id](r) }));
  const t0 = Date.now(), LIMIT = 60 * 60;
  view.innerHTML = `<div class="exam"><div class="exam-bar"><b>Examen blanc</b><span class="timer" id="tm">60:00</span><button class="btn" id="submit">${icon('flag')}Rendre la copie</button></div>
  ${items.map((it, k) => `<section class="card exam-q" data-k="${k}"><span class="tag violet">Exercice ${k + 1} · ${S.notions.find(n => n.id === it.id).label}</span><div class="statement">${it.gen.statement}</div><div class="qs"></div></section>`).join('')}
  <div class="run-next"><button class="btn big" id="submit2">${icon('flag')}Rendre la copie</button></div></div>`;
  const blocks = [];
  items.forEach((it, k) => { const qs = $(`.exam-q[data-k="${k}"] .qs`, view); it.gen.questions.forEach((q, j) => { const b = questionBlock(q, { exam: true, fresh: true, number: it.gen.questions.length > 1 ? j + 1 : '' }); qs.append(b); blocks.push({ b, k, id: it.id }); }); });
  renderMath(view);
  const tick = setInterval(() => {
    const left = LIMIT - Math.floor((Date.now() - t0) / 1000);
    const tm = $('#tm'); if (!tm) return;
    tm.textContent = `${left < 0 ? '+' : ''}${String(Math.floor(Math.abs(left) / 60)).padStart(2, '0')}:${String(Math.abs(left) % 60).padStart(2, '0')}`;
    tm.classList.toggle('late', left < 300);
  }, 1000);
  cleanup = () => clearInterval(tick);
  const submit = () => {
    if (!confirmSubmit()) return;
    clearInterval(tick);
    let pts = 0;
    const perEx = items.map(() => ({ got: 0, tot: 0 }));
    blocks.forEach(({ b, k }) => {
      const st = b.api.value().trim() ? b.api.check() : 'ko';
      perEx[k].tot++; if (st === 'ok' || st === 'close') perEx[k].got++;
      b.classList.add(st || 'ko'); b.api.lock(); b.api.reveal();
      $('.fb', b).className = 'fb ' + (st || 'ko'); $('.fb', b).innerHTML = st === 'ok' ? `${icon('circle-check')}Exact` : st === 'close' ? `${icon('circle-check')}Juste (arrondi)` : `${icon('circle-x')}Faux ou vide`;
    });
    perEx.forEach((p, k) => { pts += p.tot ? p.got / p.tot : 0; store.recordTrain(`${S.id}:${items[k].id}`, p.got === p.tot); });
    const note = Math.round(pts / items.length * 20 * 2) / 2;
    const mins = Math.round((Date.now() - t0) / 60000);
    store.recordExam({ subject: S.id, note20: note, minutes: mins });
    $('.exam-bar', view).innerHTML = `<b>Note : ${fmt(note, 1)} / 20</b><span class="muted">${mins} min</span><a class="btn ghost" href="#/examen">Terminer</a>`;
    view.prepend(h(`<div class="card result">${sticker(note >= 14 ? 'diplome' : note >= 10 ? 'pouce' : 'triste')}<h2>${fmt(note, 1)} / 20</h2><p class="muted">Les corrections détaillées sont affichées sous chaque exercice. Les notions ratées sont ajoutées à tes points à renforcer.</p></div>`));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const confirmSubmit = () => {
    const empty = blocks.filter(x => !x.b.api.value().trim()).length;
    if (!empty) return true;
    const btn = $('#submit', view);
    if (btn.dataset.sure) return true;
    btn.dataset.sure = '1'; $('#submit2', view).dataset.sure = '1';
    toast(`${empty} réponse(s) vide(s). Clique à nouveau pour rendre quand même.`);
    return false;
  };
  $('#submit', view).onclick = submit; $('#submit2', view).onclick = () => { $('#submit', view).dataset.sure = $('#submit2', view).dataset.sure; submit(); };
}

// ─────────── Suivi
function viewProgress() {
  const st = store.get();
  const plan = buildPlan();
  const attempted = Object.entries(st.ex).filter(([k]) => k.startsWith(S.id + ':'));
  const toRedo = S.exercises.filter(e => e.questions.some((_, i) => { const x = st.ex[exKey(e.id, i)]; return x && (x.status === 'ko' || (x.revealed && x.status !== 'ok')); }));
  view.innerHTML = `<header class="page-h"><div><h1>Ta progression</h1><p class="lead">Où tu en es, ce qu'il reste à faire, et ce qu'il faut retravailler.</p></div>${sticker('graphique')}</header>
  <section class="card sync-card" id="sync"></section>
  <section class="bento" style="align-items:start">
    <div class="hero" style="min-height:230px">${(() => { const xp = xpTotal(), L = levelOf(xp); return `<span class="pillbar">${icon('star')}Niveau ${L.lvl}</span><h2 style="font-size:2.6rem">${xp} XP</h2><p>Encore ${L.stepXp - L.into} XP pour le niveau ${L.lvl + 1}. Série actuelle : ${streak()} jour${streak() > 1 ? 's' : ''}.</p><div class="hero-foot"><div class="hero-prog">${bar(L.into / L.stepXp)}${Math.round(L.into / L.stepXp * 100)} %</div></div>${sticker('fier')}`; })()}</div>
    <div class="card"><div class="card-h"><h2>${icon('trophy')}Badges</h2><span class="more">${badgeList().filter(b => b.on).length}/${badgeList().length}</span></div><div class="badges">${badgeList().map(badgeHtml).join('')}</div></div>
  </section>
  <section class="grid-2">
    <div class="card"><h2>${icon('chart-column')}Maîtrise par chapitre</h2>
      <table class="tbl prog"><thead><tr><th>Chapitre</th><th>Cours lu</th><th>Exercices</th><th>Quiz</th><th>Entraînement</th><th>Maîtrise</th></tr></thead><tbody>
      ${S.chapters.map(c => { const s = chapterStats(c); return `<tr><td><a href="#/cours/${c.id}">${c.title}</a></td><td>${pctTxt(s.read)}</td><td>${s.qOk}/${s.qTot}</td><td>${s.qz ? pctTxt(s.qz) : '—'}</td><td>${pctTxt(s.tr)}</td><td>${bar(s.mastery)}<b>${pctTxt(s.mastery)}</b></td></tr>`; }).join('')}
      </tbody></table>
      <p class="muted small">Maîtrise = 15 % lecture + 35 % exercices du cours + 20 % quiz + 30 % entraînement (10 dernières questions par notion), recalculée si un chapitre n'a pas d'exercice ou d'entraînement.</p></div>
    <div class="card"><h2>${icon('rotate-ccw')}À refaire</h2>${toRedo.length ? `<ul class="redo">${toRedo.map(e => `<li><a href="#/exercices/${e.id}"><span class="ex-num">${e.num}</span>${e.title}</a></li>`).join('')}</ul>` : '<p class="muted">Rien pour l\'instant : les exercices ratés ou dont tu as regardé la correction apparaîtront ici.</p>'}
      <h2 class="mt">${icon('target')}Entraînement par notion</h2>
      <ul class="weak">${S.notions.map(n => { const t = st.train[`${S.id}:${n.id}`]; const s = notionScore(n.id); return `<li><a href="#/entrainement/${n.id}"><span>${n.label}</span>${bar(s, s < .4 ? 'low' : s < .75 ? 'mid' : 'high')}<em>${t ? `${t.ok}/${t.total}` : '—'}</em></a></li>`; }).join('')}</ul></div>
  </section>
  <section class="card"><h2 id="exam-date">${icon('calendar-days')}${examDate() ? `Plan de révision jusqu'au ${frDate(examDate(), { day: 'numeric', month: 'long' })}` : 'Plan de révision (10 jours)'}</h2>
    <div class="setup-row"><label class="date-l">Date de l'évaluation de ${S.short}<input type="date" id="exd" value="${examDate() || ''}"></label>${store.get().examDates?.[S.id] ? `<button class="btn ghost sm" id="exd-r">${icon('rotate-ccw')}Date du cours</button>` : ''}</div>
    <div class="plan-all">${plan.map(p => planDay(p)).join('') || '<p class="muted">Évaluation passée.</p>'}</div></section>
  <section class="card settings"><h2>${icon('user')}Profil</h2><div class="name-row"><input type="text" id="nm" value="${esc(st.name || '')}" placeholder="Ton prénom"><button class="btn ghost" id="nmok">${icon('check')}Enregistrer</button></div>
    <h2 class="mt">${icon('download')}Sauvegarde</h2><p class="muted">Ta progression est enregistrée dans ce navigateur (${attempted.length} réponses enregistrées). Exporte-la pour la retrouver sur un autre appareil.</p>
    <div class="setup-row"><button class="btn ghost" id="exp">${icon('download')}Exporter</button><label class="btn ghost">${icon('upload')}Importer<input type="file" id="imp" accept="application/json" hidden></label><button class="btn ghost danger" id="rst">${icon('trash-2')}Tout réinitialiser</button></div></section>`;
  renderSyncCard($('#sync', view));
  if (location.hash.includes('sync')) setTimeout(() => $('#sync', view)?.scrollIntoView({ behavior: 'smooth' }), 80);
  if (location.hash.includes('date')) setTimeout(() => $('#exam-date', view)?.scrollIntoView({ behavior: 'smooth' }), 80);
  const setDate = v => { store.set({ examDates: { ...(store.get().examDates || {}), [S.id]: v || undefined } }); updateChrome(); viewProgress(); renderMath(view); };
  $('#exd', view).onchange = e => { setDate(e.target.value); toast(e.target.value ? `Évaluation fixée au ${frDate(e.target.value, { day: 'numeric', month: 'long' })}` : 'Date retirée'); };
  $('#exd-r', view)?.addEventListener('click', () => { const d = { ...(store.get().examDates || {}) }; delete d[S.id]; store.set({ examDates: d }); updateChrome(); viewProgress(); });
  $('#nmok', view).onclick = () => { store.set({ name: $('#nm', view).value.trim() }); updateChrome(); toast('Prénom enregistré'); };
  $('#exp', view).onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([store.export()], { type: 'application/json' })); a.download = `levier-progression-${todayISO()}.json`; a.click(); };
  $('#imp', view).onchange = async e => { try { store.import(await e.target.files[0].text()); toast('Progression importée'); render(); } catch { toast('Fichier invalide'); } };
  $('#rst', view).onclick = e => { if (e.target.closest('button').dataset.sure) { store.reset(); toast('Progression réinitialisée'); render(); } else { e.target.closest('button').dataset.sure = 1; toast('Clique encore une fois pour confirmer'); } };
}

// ─────────── Synchronisation
function renderSyncCard(el) {
  if (!el) return;
  const si = syncInfo();
  const when = si.lastSync ? new Date(si.lastSync).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
  const st = { ok: ['ok', 'Synchronisé', 'cloud-check'], connecting: ['wait', 'Synchronisation…', 'cloud'], offline: ['off', 'Hors ligne : reprise automatique', 'cloud-off'], error: ['off', 'Connexion impossible pour le moment', 'cloud-off'] }[si.status] || ['off', '', 'cloud-off'];
  el.innerHTML = si.code ? `
    <div class="sync-grid">
      <div><h2>${icon('refresh-ccw')}PC ↔ téléphone</h2>
        <p class="sync-status ${st[0]}">${icon(st[2])}${st[1]}${si.status === 'ok' && when ? ` · ${when}` : ''}</p>
        <p class="muted small">Tout ce que tu fais ici (cours lus, exercices, quiz, fiches, brouillons…) est envoyé en ligne et récupéré sur tes autres appareils.</p>
        <div class="setup-row"><button class="btn ghost sm" id="sy-now">${icon('refresh-cw')}Synchroniser</button><button class="btn ghost sm" id="sy-leave">${icon('log-out')}Déconnecter cet appareil</button></div></div>
      <div class="sync-code"><span>Ton code de synchronisation</span><b>${formatCode(si.code)}</b><button class="btn sm" id="sy-copy">${icon('copy')}Copier</button>
        <small>Sur ton autre appareil : <b>Progression → J'ai déjà un code</b>. Garde-le pour toi : il donne accès à ta progression.</small></div>
    </div>` : `
    <div class="sync-grid">
      <div><h2>${icon('refresh-ccw')}PC ↔ téléphone</h2>
        <p>Connecte tes appareils pour retrouver la même progression partout : tu avances sur le PC, tu continues sur le téléphone.</p>
        <ol class="sync-steps"><li>Sur l'appareil où tu as le plus avancé, clique <b>Créer mon code</b>.</li><li>Sur l'autre, ouvre Levier, va dans <b>Progression</b> et tape ce code.</li></ol>
        <button class="btn big" id="sy-create">${icon('cloud')}Créer mon code</button></div>
      <div class="sync-join"><span>J'ai déjà un code</span><input id="sy-code" type="text" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX"><button class="btn violet" id="sy-join">${icon('link')}Connecter cet appareil</button><small id="sy-err" class="muted"></small></div>
    </div>`;
  const busy = (b, on) => { if (b) { b.disabled = on; } };
  $('#sy-create', el)?.addEventListener('click', async e => {
    busy(e.currentTarget, true);
    try { await createCode(); toast(`${icon('cloud-check')}Code créé : ta progression est en ligne`); } catch (err) { console.warn(err); toast('Impossible de se connecter. Vérifie ta connexion.'); }
    renderSyncCard(el); updateChrome();
  });
  $('#sy-join', el)?.addEventListener('click', async e => {
    const b = e.currentTarget; busy(b, true); $('#sy-err', el).textContent = 'Connexion…';
    try { await joinCode($('#sy-code', el).value); toast(`${icon('cloud-check')}Appareil connecté : progression récupérée`); render(); }
    catch (err) { $('#sy-err', el).textContent = err.message || 'Connexion impossible'; busy(b, false); }
  });
  $('#sy-code', el)?.addEventListener('keydown', e => { if (e.key === 'Enter') $('#sy-join', el).click(); });
  $('#sy-copy', el)?.addEventListener('click', () => { navigator.clipboard?.writeText(formatCode(si.code)); toast('Code copié'); });
  $('#sy-now', el)?.addEventListener('click', () => syncNow());
  $('#sy-leave', el)?.addEventListener('click', e => {
    const b = e.currentTarget;
    if (b.dataset.sure) { leaveSync(); renderSyncCard(el); updateChrome(); toast('Appareil déconnecté (ta progression reste ici et en ligne)'); }
    else { b.dataset.sure = 1; b.classList.add('danger'); toast('Clique encore pour déconnecter cet appareil'); }
  });
}

// ─────────── Matières
function viewSubjects() {
  view.innerHTML = `<header class="page-h"><div><h1>Tes matières</h1><p class="lead">Chaque nouveau cours ou TD partagé est intégré ici, avec le même système pour chaque matière.</p></div>${sticker('costume')}</header>
  <div class="chapters">${subjects.map(s => { const cur = s.id === S.id; return `<button class="course-card" data-s="${s.id}"><div class="cc-top bg-${cur ? 'violet' : s.color || 'sky'}">${icon(s.icon || 'book-open', 'big-ic')}<span class="chip-n">${cur ? 'Matière active' : 'Ouvrir'}</span></div><div class="cc-body"><h3>${s.name}</h3><p>${s.chapters.length} chapitres · ${s.exercises.length} exercices · ${s.cards.length} fiches · ${s.sources.length} documents</p></div></button>`; }).join('')}
  ${upcoming.map(u => `<div class="course-card" style="opacity:.5"><div class="cc-top bg-yellow"><span class="chip-n">Bientôt</span></div><div class="cc-body"><h3>${u.name}</h3></div></div>`).join('')}
  <div class="course-card subj-add"><div class="cc-body" style="justify-content:center;gap:10px">${sticker('explique', '')}<h3>Ajouter une matière ou un cours</h3><p>Envoie tes nouveaux documents (cours, TD, corrigés) dans une conversation du projet « Masters Et Formations ». Ils seront intégrés et l'appli se mettra à jour toute seule.</p></div></div></div>`;
  $$('[data-s]', view).forEach(b => b.onclick = () => { store.set({ subject: b.dataset.s }); S = subjects.find(s => s.id === b.dataset.s); location.hash = '#/'; render(); });
}

// ════════════════════════════ Démarrage ════════════════════════════
function applyTheme() {
  const t = store.get().theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = t;
  $$('.theme-btn').forEach(b => b.innerHTML = icon(t === 'dark' ? 'sun' : 'moon') + (b.closest('.side') ? (t === 'dark' ? 'Mode clair' : 'Mode sombre') : ''));
  document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#111114' : '#F5F3EE';
}
$$('.theme-btn').forEach(b => b.onclick = () => { store.set({ theme: document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark' }); applyTheme(); });
// Icônes de navigation
$$('[data-ic]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.ic)));
$$('.fab-b').forEach(el => el.innerHTML = icon('play'));
const sheet = $('#sheet');
$('#more-btn').onclick = () => { sheet.hidden = false; };
sheet.addEventListener('click', e => { if (e.target.closest('a,[data-close]')) sheet.hidden = true; });
wb = initWorkbench();
initSync();
onSync(() => { updateChrome(); const c = $('#sync'); if (c && !c.contains(document.activeElement)) renderSyncCard(c); });
window.addEventListener('levier:remote-applied', () => {
  wb.reload();
  const typing = document.activeElement && view.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  const running = $('.train-run, .exam', view);
  if (!typing && !running) render(); else updateChrome();
  toast(`${icon('cloud-check')}Progression mise à jour depuis ton autre appareil`);
});
applyTheme();
window.addEventListener('hashchange', () => {
  // Les liens #/cours/x/y qui ne changent que la section : défilement sans re-rendu
  const m = location.hash.match(/^#\/cours\/([^/]+)\/([^/?]+)/);
  if (m && $('.course') && $(`#sec-${m[2]}`)) { $(`#sec-${m[2]}`).scrollIntoView({ behavior: 'smooth' }); return; }
  render();
});
render();

// Service worker : mise à jour automatique de l'appli
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      nw?.addEventListener('statechange', () => {
        if (nw.state === 'installed' && navigator.serviceWorker.controller) {
          const t = h(`<div class="toast update">${icon('sparkles')}Nouvelle version disponible <button class="btn sm">Mettre à jour</button></div>`);
          t.querySelector('button').onclick = () => { nw.postMessage('skip'); };
          document.body.append(t);
        }
      });
    });
    setInterval(() => reg.update(), 30 * 60 * 1000);
    // vérifie aussi à chaque retour sur l'appli (téléphone qui sort de veille, onglet réactivé)
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  });
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
}
