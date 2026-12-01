// Levier — application de révision (routeur + vues)
import { subjects, upcoming } from '../content/registry.js';
import { store } from './store.js';
import { icon } from './icons.js';
import { mountWidgets } from './widgets.js';
import {
  $, $$, h, esc, fmt, num, parseAnswer, check, rng, pick, shuffle, renderMath, todayISO, daysBetween, frDate,
  PER, UNIT_NOUN, UNIT_ONE, UNIT_ADJ_F, eqRate, anneesEnTexte,
} from './util.js';

const view = $('#view');
let S = subjects.find(s => s.id === store.get().subject) || subjects[0];
let cleanup = null; // fonction de nettoyage de la vue courante (timers…)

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
  const mastery = 0.15 * read + 0.35 * exr + 0.2 * qz + 0.3 * tr;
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
  S.chapters.forEach(c => { const k = c.id === 'interets' ? 2 : 1; w += k; s += k * chapterStats(c).mastery; });
  return w ? s / w : 0;
}
const pctTxt = x => Math.round(x * 100) + ' %';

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
function examInfo() {
  const d = daysBetween(todayISO(), S.exam.date);
  return { d, label: d > 1 ? `J−${d}` : d === 1 ? 'Demain' : d === 0 ? "Aujourd'hui" : 'Passée' };
}

/**
 * Bloc question interactif (réponse, vérification, indice, correction pas à pas).
 * opts: { key, onResult(status, firstTry), exam (bool), number }
 */
function questionBlock(q, opts = {}) {
  const el = h(`<div class="q">
    <div class="q-label">${opts.number ? `<span class="q-n">${opts.number}</span>` : ''}<div>${q.label}</div></div>
    <div class="q-row">
      <div class="ans"><input type="text" inputmode="decimal" autocomplete="off" placeholder="Ta réponse"><span class="unit">${esc(q.unit === '%' ? '%' : q.unit === '€' ? '€' : q.unit || '')}</span></div>
      ${opts.exam ? '' : `<button class="btn" data-a="check">${icon('check')}Vérifier</button>
      ${q.hint ? `<button class="btn ghost" data-a="hint">${icon('lightbulb')}Indice</button>` : ''}
      <button class="btn ghost" data-a="sol">${icon('eye')}Correction</button>`}
    </div>
    <div class="fb" aria-live="polite"></div>
    <div class="hint" hidden>${q.hint || ''}</div>
    <div class="sol" hidden><div class="sol-head">${icon('book-marked')}<b>Correction pas à pas</b><span class="sol-ctrl"><button class="btn sm ghost" data-a="next">Étape suivante</button><button class="btn sm ghost" data-a="all">Tout afficher</button></span></div><ol class="steps-list">${(q.steps || []).map(s => `<li hidden>${s}</li>`).join('')}</ol>
    <p class="expected">Réponse attendue : <b>${fmtAnswer(q)}</b></p></div>
  </div>`);
  const inp = $('input', el), fb = $('.fb', el);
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
    const v = parseAnswer(inp.value);
    if (!isFinite(v)) { fb.className = 'fb warn'; fb.innerHTML = `${icon('info')}Tape un nombre (ex. 6,52 ou 10648,89).`; return null; }
    tries++;
    const st = check(v, q.answer, { decimals: q.decimals ?? 2, rel: q.rel ?? 0.004 });
    if (opts.exam) return st;
    el.classList.remove('ok', 'close', 'ko'); el.classList.add(st);
    if (st === 'ok') fb.innerHTML = `${icon('circle-check')}<span><b>Exact !</b> ${tries === 1 ? 'Du premier coup.' : ''}</span>`;
    else if (st === 'close') fb.innerHTML = `${icon('circle-check')}<span><b>Juste</b> — petit écart d'arrondi. Valeur précise : ${fmtAnswer(q)}.</span>`;
    else fb.innerHTML = `${icon('circle-x')}<span><b>Pas encore.</b> ${tries >= 2 ? 'Regarde l\'indice ou la première étape de la correction.' : 'Vérifie les unités (taux et durée) et réessaie.'}</span>`;
    fb.className = 'fb ' + st;
    if (opts.key) store.recordExercise(opts.key, st, revealed);
    if ((st === 'ok' || st === 'close') && !solved) { solved = true; opts.onResult && opts.onResult(st, tries === 1 && !revealed); }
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
  el.api = { check: doCheck, reveal: () => { reveal(); showStep(true); }, value: () => inp.value, lock: () => { inp.disabled = true; } };
  return el;
}
function fmtAnswer(q) {
  const d = q.decimals ?? 2;
  const v = fmt(q.answer, d).replace(/,0+$/, d ? (q.unit === '€' && d === 2 ? ',00' : '') : '');
  return v + (q.unit === '%' ? ' %' : q.unit === '€' ? ' €' : q.unit ? ' ' + q.unit : '');
}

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
  matieres: viewSubjects,
};

function render() {
  if (cleanup) { cleanup(); cleanup = null; }
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const fn = routes[parts[0] || ''] || viewHome;
  view.innerHTML = '';
  view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
  fn(...parts.slice(1));
  $$('[data-nav]').forEach(a => a.classList.toggle('active', a.dataset.nav === (parts[0] || '')));
  $('#more-btn')?.classList.toggle('active', ['fiches', 'quiz', 'examen', 'outils', 'suivi', 'matieres'].includes(parts[0]));
  renderMath(view);
  mountWidgets(view);
  if (!location.hash.includes('#sec-')) window.scrollTo({ top: 0 });
  updateChrome();
}
function updateChrome() {
  const e = examInfo();
  $$('.exam-chip').forEach(c => { c.innerHTML = `${icon('calendar-days')}<b>${e.label}</b><span>${frDate(S.exam.date, { day: 'numeric', month: 'short' })}</span>`; });
  $('#side-subject').textContent = S.name;
}

// ─────────── Accueil
function viewHome() {
  const st = store.get();
  const g = globalMastery();
  const e = examInfo();
  const plan = buildPlan();
  const today = todayISO();
  const todayPlan = plan.find(p => p.day === today) || plan.find(p => p.day > today);
  const weak = S.notions.map(n => ({ ...n, s: notionScore(n.id), t: st.train[`${S.id}:${n.id}`] })).sort((a, b) => a.s - b.s).slice(0, 4);
  const next = nextAction();
  const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = todayISO(d); return { k, v: st.activity[k] || 0 }; });

  view.innerHTML = `
  <section class="hero">
    <div class="hero-text">
      <p class="eyebrow">${S.school}</p>
      <h1>${S.name}</h1>
      <p class="lead">${e.d > 0 ? `${S.exam.label} <b>${frDate(S.exam.date)}</b> — il te reste <b>${e.d} jour${e.d > 1 ? 's' : ''}</b>.` : e.d === 0 ? `C'est le jour J. Relis tes fiches et fais confiance à ton travail.` : 'Évaluation passée : continue à entretenir tes acquis.'}</p>
      <div class="hero-cta"><a class="btn big" href="${next.href}">${icon(next.icon)}${next.label}${icon('arrow-right')}</a><a class="btn ghost" href="#/examen">${icon('clipboard-check')}Examen blanc</a></div>
    </div>
    <div class="hero-ring">${ring(g, 156, 'maîtrise')}<div class="countdown"><b>${e.label}</b><span>avant l'éval</span></div></div>
  </section>

  <section class="grid-2">
    <div class="card plan-card">
      <div class="card-h"><h2>${icon('calendar-days')}Plan de révision</h2><a href="#/suivi" class="more">Tout le plan</a></div>
      ${todayPlan ? planDay(todayPlan, true) : '<p class="muted">Plan terminé.</p>'}
    </div>
    <div class="card">
      <div class="card-h"><h2>${icon('target')}Points à renforcer</h2><a href="#/entrainement" class="more">S'entraîner</a></div>
      <ul class="weak">${weak.map(n => `<li><a href="#/entrainement/${n.id}"><span>${n.label}</span>${bar(n.s, n.s < .4 ? 'low' : n.s < .75 ? 'mid' : 'high')}<em>${n.t ? `${n.t.last.filter(Boolean).length}/${n.t.last.length}` : 'jamais fait'}</em></a></li>`).join('')}</ul>
    </div>
  </section>

  <section>
    <div class="sec-h"><h2>Chapitres</h2><span class="muted">Basés sur tes documents de cours</span></div>
    <div class="chapters">${S.chapters.map((c, i) => { const cs = chapterStats(c); return `
      <a class="chap" href="#/cours/${c.id}" style="--i:${i}">
        <div class="chap-num">${String(c.num).padStart(2, '0')}</div>
        <div class="chap-body"><h3>${c.title}</h3><p>${c.subtitle}</p>
        <div class="chap-meta">${bar(cs.mastery)}<span>${pctTxt(cs.mastery)}</span></div>
        <div class="chap-pills"><span>${icon('book-open')}${Math.round(cs.read * c.sections.length)}/${c.sections.length} lu</span><span>${icon('pencil-line')}${cs.qOk}/${cs.qTot} questions</span><span>${icon('list-checks')}quiz ${cs.qz ? pctTxt(cs.qz) : '—'}</span></div></div>
        <span class="chap-ic">${icon(c.icon)}</span>
      </a>`; }).join('')}</div>
  </section>

  <section class="grid-2">
    <div class="card"><div class="card-h"><h2>${icon('flame')}Activité (14 jours)</h2></div>
      <div class="heat">${days.map(d => `<i title="${frDate(d.k, { day: 'numeric', month: 'short' })} : ${d.v} action(s)" class="l${d.v === 0 ? 0 : d.v < 5 ? 1 : d.v < 15 ? 2 : 3}"></i>`).join('')}</div>
      <p class="muted small">Chaque exercice, quiz ou fiche compte. La régularité bat l'intensité.</p></div>
    <div class="card"><div class="card-h"><h2>${icon('library')}Tes documents sources</h2></div>
      <ul class="sources">${S.sources.map(s => `<li><b>${s.title}</b><span>${s.date}</span></li>`).join('')}</ul></div>
  </section>`;
}
function nextAction() {
  const st = store.get();
  for (const c of S.chapters) {
    const unread = c.sections.find(s => !st.read[`${S.id}:${s.id}`]);
    const cs = chapterStats(c);
    if (unread && cs.read < 1) return { href: `#/cours/${c.id}/${unread.id}`, label: `Reprendre : ${unread.title}`, icon: 'book-open' };
  }
  const ex = S.exercises.find(e => e.set === 'td' && !exStatus(e).complete);
  if (ex) return { href: `#/exercices/${ex.id}`, label: `TD ${ex.num} — ${ex.title}`, icon: 'pencil-line' };
  return { href: '#/entrainement', label: 'Entraînement ciblé', icon: 'target' };
}

// Plan de révision jusqu'à l'évaluation
function buildPlan() {
  const tasks = [
    { id: 't1', title: 'Rappels d\'algèbre', items: [['Lire le chapitre 1', '#/cours/rappels'], ['Exercices Rappels I.1 à I.6', '#/exercices?set=rappels'], ['Quiz chapitre 1', '#/quiz/rappels']] },
    { id: 't2', title: 'Pourcentages & suites', items: [['Lire les chapitres 2 et 3', '#/cours/pourcentages'], ['Exercices II et III des rappels', '#/exercices?set=rappels'], ['Quiz pourcentages + suites', '#/quiz/pourcentages']] },
    { id: 't3', title: 'Valeur acquise & taux équivalents', items: [['Lire Intérêts composés §1 à 4', '#/cours/interets'], ['TD I et II + exemples du cours', '#/exercices/td1'], ['10 questions « Taux équivalents »', '#/entrainement/taux-eq']] },
    { id: 't4', title: 'Trouver t, n et actualiser', items: [['Lire §5 et 6', '#/cours/interets/ic-applications'], ['TD III, IV, VII', '#/exercices/td3'], ['Entraînement « Trouver la durée »', '#/entrainement/trouver-n']] },
    { id: 't5', title: 'Les problèmes du TD', items: [['Lire la méthode §7', '#/cours/interets/ic-problemes'], ['TD V, VI, VIII, IX', '#/exercices/td5'], ['Bonus B6 à B8', '#/exercices/b6']] },
    { id: 't6', title: 'Mélange & automatismes', items: [['Entraînement mixte (20 questions)', '#/entrainement'], ['Quiz Intérêts composés', '#/quiz/interets'], ['Fiches mémo : toutes', '#/fiches']] },
    { id: 't7', title: 'Examen blanc', items: [['Examen blanc chronométré', '#/examen'], ['Revoir les erreurs', '#/suivi'], ['Fiches à revoir', '#/fiches']] },
  ];
  const today = todayISO();
  const start = new Date(today + 'T12:00:00');
  const nDays = Math.max(1, daysBetween(today, S.exam.date));
  const plan = [];
  // On répartit les 7 blocs sur les jours disponibles (avant le jour J)
  for (let i = 0; i < Math.min(nDays, 14); i++) {
    const d = new Date(start); d.setDate(d.getDate() + i);
    plan.push({ day: todayISO(d), blocks: [] });
  }
  if (daysBetween(today, S.exam.date) <= 0) return [];
  tasks.forEach((t, i) => { const idx = Math.min(plan.length - 1, Math.floor(i * plan.length / tasks.length)); plan[idx].blocks.push(t); });
  plan.push({ day: S.exam.date, blocks: [{ id: 'tJ', title: 'Jour J', items: [['Relire le formulaire (10 min)', '#/fiches/formulaire'], ['Calculatrice : vérifier les parenthèses', '#/cours/rappels/r-calculatrice']] }] });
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
    view.innerHTML = `<header class="page-h"><p class="eyebrow">Cours expliqué</p><h1>Le cours, en clair</h1><p class="lead">Chaque notion de tes documents, réexpliquée avec des exemples résolus pas à pas et des illustrations que tu peux manipuler.</p></header>
    <div class="chapters">${S.chapters.map((c, i) => `<a class="chap" href="#/cours/${c.id}" style="--i:${i}"><div class="chap-num">${String(c.num).padStart(2, '0')}</div><div class="chap-body"><h3>${c.title}</h3><p>${c.subtitle}</p><ol class="toc-mini">${c.sections.map(s => `<li class="${st.read[`${S.id}:${s.id}`] ? 'read' : ''}">${s.title}</li>`).join('')}</ol><p class="src">${icon('library')}${c.source}</p></div><span class="chap-ic">${icon(c.icon)}</span></a>`).join('')}</div>`;
    return;
  }
  const c = chap(chapId); if (!c) return viewCourse();
  const idx = S.chapters.indexOf(c);
  const prev = S.chapters[idx - 1], next = S.chapters[idx + 1];
  const exs = S.exercises.filter(e => e.chapter === c.id);
  view.innerHTML = `
  <div class="course">
    <aside class="toc"><a href="#/cours" class="back">${icon('chevron-left')}Tous les chapitres</a>
      <p class="eyebrow">Chapitre ${c.num}</p><h2>${c.title}</h2>
      <ol>${c.sections.map(s => `<li><a href="#/cours/${c.id}/${s.id}" data-sec="${s.id}" class="${st.read[`${S.id}:${s.id}`] ? 'read' : ''}">${icon(st.read[`${S.id}:${s.id}`] ? 'circle-check' : 'chevron-right')}<span>${s.title}</span></a></li>`).join('')}</ol>
      <div class="toc-cta"><a class="btn sm" href="#/quiz/${c.id}">${icon('list-checks')}Quiz du chapitre</a>${exs.length ? `<a class="btn sm ghost" href="#/exercices?chap=${c.id}">${icon('pencil-line')}${exs.length} exercices</a>` : ''}</div>
    </aside>
    <article class="lesson">
      <header class="page-h"><p class="eyebrow">Chapitre ${c.num} · ${c.source}</p><h1>${c.title}</h1><p class="lead">${c.subtitle}</p></header>
      ${c.sections.map((s, i) => `<section class="lsec" id="sec-${s.id}"><div class="lsec-h"><span class="lsec-n">${c.num}.${i + 1}</span><h2>${s.title}</h2></div>${s.html}
        <button class="btn sm ${st.read[`${S.id}:${s.id}`] ? 'done' : 'ghost'} mark" data-read="${s.id}">${icon(st.read[`${S.id}:${s.id}`] ? 'circle-check' : 'check')}${st.read[`${S.id}:${s.id}`] ? 'Compris' : "J'ai compris cette partie"}</button></section>`).join('')}
      <nav class="pager">${prev ? `<a href="#/cours/${prev.id}">${icon('chevron-left')}<span><small>Précédent</small>${prev.title}</span></a>` : '<span></span>'}${next ? `<a href="#/cours/${next.id}" class="nx"><span><small>Suivant</small>${next.title}</span>${icon('chevron-right')}</a>` : `<a href="#/exercices" class="nx"><span><small>Ensuite</small>Les exercices</span>${icon('chevron-right')}</a>`}</nav>
    </article>
  </div>`;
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
    b.className = `btn sm ${on ? 'done' : 'ghost'} mark`; b.innerHTML = `${icon(on ? 'circle-check' : 'check')}${on ? 'Compris' : "J'ai compris cette partie"}`;
    const a = $(`.toc a[data-sec="${id}"]`, view); a.classList.toggle('read', on); a.firstElementChild.outerHTML = icon(on ? 'circle-check' : 'chevron-right');
    if (on) toast('Partie marquée comme comprise');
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
  const order = ['td', 'cours', 'rappels', 'bonus'];
  view.innerHTML = `<header class="page-h"><p class="eyebrow">Exercices corrigés</p><h1>Tes exercices, résolus et expliqués</h1><p class="lead">Les exercices de ton TD et des rappels, plus des exercices bonus au format évaluation. Tape ta réponse : l'appli vérifie, donne un indice, puis la correction étape par étape.</p></header>
  <div class="filters">${[['all', 'Tous'], ...order.map(k => [k, S.sets[k].short])].map(([k, l]) => `<a class="pill ${set === k ? 'on' : ''}" href="#/exercices?set=${k}${ch !== 'all' ? '&chap=' + ch : ''}">${l}</a>`).join('')}
  <span class="sep"></span>${[['all', 'Tous chapitres'], ...S.chapters.map(c => [c.id, c.title])].map(([k, l]) => `<a class="pill ${ch === k ? 'on' : ''}" href="#/exercices?chap=${k}${set !== 'all' ? '&set=' + set : ''}">${l}</a>`).join('')}</div>
  ${order.filter(k => list.some(e => e.set === k)).map(k => `<section><div class="sec-h"><h2>${S.sets[k].label}</h2></div><div class="ex-list">${list.filter(e => e.set === k).map(e => { const s = exStatus(e); return `
    <a class="ex-item ${s.complete ? 'complete' : s.tried ? 'started' : ''}" href="#/exercices/${e.id}"><span class="ex-num">${e.num}</span><span class="ex-t"><b>${e.title}</b><small>${chap(e.chapter).title} · ${e.questions.length} question${e.questions.length > 1 ? 's' : ''}</small></span>${levelDots(e.level)}<span class="ex-st">${s.complete ? icon('circle-check') : `${s.done}/${s.total}`}</span></a>`; }).join('')}</div></section>`).join('')}`;
}
function viewExercise(id) {
  const e = S.exercises.find(x => x.id === id);
  if (!e) return viewExercises();
  const same = S.exercises.filter(x => x.set === e.set);
  const i = same.indexOf(e), prev = same[i - 1], next = same[i + 1];
  view.innerHTML = `<div class="ex-page">
    <a href="#/exercices?set=${e.set}" class="back">${icon('chevron-left')}${S.sets[e.set].label}</a>
    <header class="ex-head"><span class="ex-big">${e.num}</span><div><p class="eyebrow">${S.sets[e.set].short} · ${chap(e.chapter).title} ${levelDots(e.level)}</p><h1>${e.title}</h1></div></header>
    <div class="statement">${e.statement}</div>
    <div class="qs"></div>
    <div class="ex-foot"><a class="btn ghost" href="#/cours/${e.chapter}">${icon('book-open')}Revoir le cours</a>${e.notions[0] && S.generators[e.notions[0]] ? `<a class="btn ghost" href="#/entrainement/${e.notions[0]}">${icon('shuffle')}Exercices similaires</a>` : ''}</div>
    <nav class="pager">${prev ? `<a href="#/exercices/${prev.id}">${icon('chevron-left')}<span><small>Précédent</small>${prev.num} · ${prev.title}</span></a>` : '<span></span>'}${next ? `<a class="nx" href="#/exercices/${next.id}"><span><small>Suivant</small>${next.num} · ${next.title}</span>${icon('chevron-right')}</a>` : ''}</nav>
  </div>`;
  const qs = $('.qs', view);
  e.questions.forEach((q, k) => qs.append(questionBlock(q, { key: exKey(e.id, k), number: e.questions.length > 1 ? k + 1 : '' })));
}

// ─────────── Entraînement (exercices générés)
function viewTraining(preset) {
  const st = store.get();
  const chosen = new Set(preset && S.generators[preset] ? [preset] : []);
  view.innerHTML = `<header class="page-h"><p class="eyebrow">Entraînement illimité</p><h1>Des exercices à l'infini</h1><p class="lead">Chaque question est générée avec de nouveaux nombres et sa correction détaillée. Choisis les notions à travailler, ou laisse l'appli cibler tes points faibles.</p></header>
  <div class="card train-setup">
    <h2>${icon('target')}Notions</h2>
    <div class="notion-grid">${S.notions.map(n => { const s = notionScore(n.id), t = st.train[`${S.id}:${n.id}`]; return `<button type="button" class="notion ${chosen.has(n.id) ? 'on' : ''}" data-n="${n.id}"><span>${n.label}</span><small>${chap(n.chapter).title}</small>${bar(s, s < .4 ? 'low' : s < .75 ? 'mid' : 'high')}<em>${t ? t.ok + '/' + t.total : 'nouveau'}</em></button>`; }).join('')}</div>
    <div class="setup-row"><button class="btn ghost sm" data-q="weak">${icon('wand-sparkles')}Cibler mes points faibles</button><button class="btn ghost sm" data-q="ic">Tout « Intérêts composés »</button><button class="btn ghost sm" data-q="all">Tout</button><button class="btn ghost sm" data-q="none">Aucune</button></div>
    <div class="setup-row"><span>Nombre de questions</span>${[5, 10, 20].map(n => `<label class="radio"><input type="radio" name="cnt" value="${n}" ${n === 10 ? 'checked' : ''}><span>${n}</span></label>`).join('')}<button class="btn big" id="go">${icon('play')}Commencer</button></div>
  </div>`;
  const sync = () => $$('.notion', view).forEach(b => b.classList.toggle('on', chosen.has(b.dataset.n)));
  view.addEventListener('click', e => {
    const b = e.target.closest('.notion'); if (b) { chosen.has(b.dataset.n) ? chosen.delete(b.dataset.n) : chosen.add(b.dataset.n); sync(); }
    const qk = e.target.closest('[data-q]')?.dataset.q;
    if (qk) {
      chosen.clear();
      if (qk === 'weak') S.notions.slice().sort((a, b) => notionScore(a.id) - notionScore(b.id)).slice(0, 4).forEach(n => chosen.add(n.id));
      if (qk === 'ic') S.notions.filter(n => n.chapter === 'interets').forEach(n => chosen.add(n.id));
      if (qk === 'all') S.notions.forEach(n => chosen.add(n.id));
      sync();
    }
  });
  $('#go', view).onclick = () => {
    if (!chosen.size) S.notions.filter(n => n.chapter === 'interets').forEach(n => chosen.add(n.id));
    runTraining([...chosen], +$('input[name=cnt]:checked', view).value);
  };
}
function runTraining(ids, count) {
  const r = rng();
  let i = 0, score = 0; const log = [];
  const nextQ = () => {
    if (i >= count) return finish();
    const nid = ids[Math.floor(r() * ids.length)];
    const gen = S.generators[nid](r);
    const n = S.notions.find(x => x.id === nid);
    let firstOk = null, counted = false;
    view.innerHTML = `<div class="train-run"><div class="run-top"><a href="#/entrainement" class="back">${icon('x')}Arrêter</a><div class="run-prog">${bar(i / count)}<span>${i + 1} / ${count}</span></div><span class="score">${icon('circle-check')}${score}</span></div>
      <div class="card run-card"><p class="eyebrow">${n.label} · ${chap(n.chapter).title}</p><div class="statement">${gen.statement}</div><div class="qs"></div>
      <div class="run-next"><button class="btn big" id="nx" disabled>Question suivante${icon('arrow-right')}</button></div></div></div>`;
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
    renderMath(view);
    $('input', view)?.focus();
  };
  const finish = () => {
    view.innerHTML = `<div class="train-run"><div class="card result">${ring(score / count, 140, 'du 1er coup')}<h2>${score} / ${count} réussies du premier coup</h2><p class="muted">${score / count >= .8 ? 'Excellent, ces notions sont solides.' : score / count >= .5 ? 'Bonne base. Refais une série sur les notions ratées.' : 'Ça vient. Relis la méthode dans le cours, puis recommence.'}</p>
      <ul class="res-log">${log.map(l => `<li class="${l.ok ? 'ok' : 'ko'}">${icon(l.ok ? 'circle-check' : 'circle-x')}${l.label}</li>`).join('')}</ul>
      <div class="hero-cta"><button class="btn big" id="again">${icon('refresh-cw')}Nouvelle série</button><a class="btn ghost" href="#/">Accueil</a></div></div></div>`;
    $('#again', view).onclick = () => runTraining(ids, count);
  };
  nextQ();
}

// ─────────── Quiz
function viewQuiz(chapId) {
  const st = store.get();
  if (!chapId) {
    view.innerHTML = `<header class="page-h"><p class="eyebrow">Quiz</p><h1>Vérifie ta compréhension</h1><p class="lead">Des QCM courts pour tester les réflexes et débusquer les pièges, avec l'explication de chaque réponse.</p></header>
    <div class="quiz-list">${S.chapters.map(c => { const h2 = st.quiz[`${S.id}:${c.id}`] || []; const best = h2.reduce((m, r) => Math.max(m, r.score / r.total), 0); return `<a class="card quiz-item" href="#/quiz/${c.id}"><span class="chap-ic">${icon(c.icon)}</span><div><h3>${c.title}</h3><p class="muted">${(S.quiz[c.id] || []).length} questions · ${h2.length ? `meilleur score ${pctTxt(best)}` : 'pas encore fait'}</p></div>${icon('chevron-right')}</a>`; }).join('')}
    <a class="card quiz-item mix" href="#/quiz/tout"><span class="chap-ic">${icon('shuffle')}</span><div><h3>Quiz mélangé</h3><p class="muted">12 questions tirées de tous les chapitres</p></div>${icon('chevron-right')}</a></div>`;
    return;
  }
  const r = rng();
  const pool = chapId === 'tout' ? shuffle(r, Object.entries(S.quiz).flatMap(([c, qs]) => qs.map(q => ({ ...q, c })))).slice(0, 12) : shuffle(r, (S.quiz[chapId] || []).map(q => ({ ...q, c: chapId })));
  let i = 0, score = 0;
  const show = () => {
    if (i >= pool.length) {
      store.recordQuiz(`${S.id}:${chapId}`, score, pool.length);
      view.innerHTML = `<div class="train-run"><div class="card result">${ring(score / pool.length, 140, 'score')}<h2>${score} / ${pool.length}</h2><p class="muted">${score === pool.length ? 'Sans faute !' : 'Relis les explications des questions ratées : ce sont souvent des pièges d\'examen.'}</p><div class="hero-cta"><a class="btn big" href="#/quiz/${chapId}">${icon('refresh-cw')}Recommencer</a><a class="btn ghost" href="#/quiz">Autres quiz</a></div></div></div>`;
      return;
    }
    const q = pool[i];
    const order = shuffle(r, q.opts.map((o, k) => ({ o, k })));
    view.innerHTML = `<div class="train-run"><div class="run-top"><a href="#/quiz" class="back">${icon('x')}Quitter</a><div class="run-prog">${bar(i / pool.length)}<span>${i + 1} / ${pool.length}</span></div><span class="score">${icon('circle-check')}${score}</span></div>
    <div class="card run-card quiz-card"><p class="eyebrow">${chap(q.c)?.title || ''}</p><h2 class="qq">${q.q}</h2><div class="opts">${order.map(({ o, k }, j) => `<button class="opt" data-k="${k}"><span class="opt-l">${'ABCD'[j]}</span><span>${o}</span></button>`).join('')}</div><div class="exp" hidden></div><div class="run-next"><button class="btn big" id="nx" hidden>Suivante${icon('arrow-right')}</button></div></div></div>`;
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
    view.innerHTML = `<header class="page-h"><p class="eyebrow">Formulaire</p><h1>Toutes les formules sur une page</h1><p class="lead">À relire la veille et le matin de l'évaluation. Imprimable.</p></header>${tabs}<div class="actions"><button class="btn ghost sm" onclick="window.print()">${icon('printer')}Imprimer</button></div>
    <div class="formulaire">${S.chapters.map(c => `<section class="card"><h2>${icon(c.icon)}${c.title}</h2><dl>${S.cards.filter(k => k.chapter === c.id).map(k => `<dt>${k.front}</dt><dd>${k.back}</dd>`).join('')}</dl></section>`).join('')}</div>`;
    return;
  }
  const today = todayISO();
  const due = S.cards.filter(c => { const s = st.cards[`${S.id}:${c.id}`]; return !s || s.due <= today; });
  const mastered = S.cards.filter(c => (st.cards[`${S.id}:${c.id}`]?.box || 0) >= 4).length;
  view.innerHTML = `<header class="page-h"><p class="eyebrow">Mémorisation</p><h1>Cartes mémo</h1><p class="lead">Lis la question, réponds dans ta tête, retourne la carte. Les cartes que tu connais reviennent de moins en moins souvent (répétition espacée).</p></header>${tabs}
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
      if (!cards.length || i >= cards.length) { box.innerHTML = `<div class="card result">${icon('sparkles')}<h2>${cards.length ? 'Paquet terminé' : 'Rien à revoir pour le moment'}</h2><p class="muted">Reviens demain, ou révise un autre paquet.</p></div>`; return; }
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
  view.innerHTML = `<header class="page-h"><p class="eyebrow">Boîte à outils</p><h1>Calculatrice financière</h1><p class="lead">Pour vérifier tes résultats : chaque calcul affiche la formule utilisée, comme sur ta copie.</p></header>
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
  view.innerHTML = `<header class="page-h"><p class="eyebrow">Mise en condition</p><h1>Examen blanc</h1><p class="lead">8 exercices générés au format de l'évaluation, sans indice ni correction pendant l'épreuve. À la fin : ta note sur 20 et la correction complète.</p></header>
  <div class="grid-2"><div class="card"><h2>${icon('timer')}Règles</h2><ul class="rules"><li>Durée conseillée : <b>60 minutes</b> (chrono affiché).</li><li>Calculatrice autorisée — utilise la tienne, comme le jour J.</li><li>Arrondis à 2 décimales (3 pour les petits taux).</li><li>Un écart d'arrondi est accepté, comme par un correcteur.</li></ul><button class="btn big" id="start">${icon('play')}Lancer l'examen</button></div>
  <div class="card"><h2>${icon('chart-column')}Tes examens blancs</h2>${hist.length ? `<ul class="exam-hist">${hist.slice().reverse().map(x => `<li><span>${frDate(x.at, { day: 'numeric', month: 'short' })}</span>${bar(x.note20 / 20)}<b>${fmt(x.note20, 1)} / 20</b></li>`).join('')}</ul>` : '<p class="muted">Aucun pour l\'instant. Idéal : un premier maintenant pour te situer, un second la veille.</p>'}</div></div>`;
  $('#start', view).onclick = startExam;
}
function startExam() {
  const r = rng();
  const blueprint = ['taux-eq', 'valeur-acquise', 'trouver-t', 'trouver-n', 'actualisation', 'probleme', 'pct-moyen', pick(r, ['suites', 'pct-global', 'second-degre'])];
  const items = blueprint.map(id => ({ id, gen: S.generators[id](r) }));
  const t0 = Date.now(), LIMIT = 60 * 60;
  view.innerHTML = `<div class="exam"><div class="exam-bar"><b>Examen blanc</b><span class="timer" id="tm">60:00</span><button class="btn" id="submit">${icon('flag')}Rendre la copie</button></div>
  ${items.map((it, k) => `<section class="card exam-q" data-k="${k}"><p class="eyebrow">Exercice ${k + 1} · ${S.notions.find(n => n.id === it.id).label}</p><div class="statement">${it.gen.statement}</div><div class="qs"></div></section>`).join('')}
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
    view.prepend(h(`<div class="card result">${ring(note / 20, 140, 'sur 20')}<h2>${fmt(note, 1)} / 20</h2><p class="muted">Les corrections détaillées sont affichées sous chaque exercice. Les notions ratées sont ajoutées à tes points à renforcer.</p></div>`));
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
  view.innerHTML = `<header class="page-h"><p class="eyebrow">Suivi</p><h1>Ta progression</h1><p class="lead">Où tu en es, ce qu'il reste à faire, et ce qu'il faut retravailler.</p></header>
  <section class="grid-2">
    <div class="card"><h2>${icon('chart-column')}Maîtrise par chapitre</h2>
      <table class="tbl prog"><thead><tr><th>Chapitre</th><th>Cours lu</th><th>Exercices</th><th>Quiz</th><th>Entraînement</th><th>Maîtrise</th></tr></thead><tbody>
      ${S.chapters.map(c => { const s = chapterStats(c); return `<tr><td><a href="#/cours/${c.id}">${c.title}</a></td><td>${pctTxt(s.read)}</td><td>${s.qOk}/${s.qTot}</td><td>${s.qz ? pctTxt(s.qz) : '—'}</td><td>${pctTxt(s.tr)}</td><td>${bar(s.mastery)}<b>${pctTxt(s.mastery)}</b></td></tr>`; }).join('')}
      </tbody></table>
      <p class="muted small">Maîtrise = 15 % lecture + 35 % exercices du cours + 20 % quiz + 30 % entraînement (10 dernières questions par notion).</p></div>
    <div class="card"><h2>${icon('rotate-ccw')}À refaire</h2>${toRedo.length ? `<ul class="redo">${toRedo.map(e => `<li><a href="#/exercices/${e.id}"><span class="ex-num">${e.num}</span>${e.title}</a></li>`).join('')}</ul>` : '<p class="muted">Rien pour l\'instant : les exercices ratés ou dont tu as regardé la correction apparaîtront ici.</p>'}
      <h2 class="mt">${icon('target')}Entraînement par notion</h2>
      <ul class="weak">${S.notions.map(n => { const t = st.train[`${S.id}:${n.id}`]; const s = notionScore(n.id); return `<li><a href="#/entrainement/${n.id}"><span>${n.label}</span>${bar(s, s < .4 ? 'low' : s < .75 ? 'mid' : 'high')}<em>${t ? `${t.ok}/${t.total}` : '—'}</em></a></li>`; }).join('')}</ul></div>
  </section>
  <section class="card"><h2>${icon('calendar-days')}Plan de révision jusqu'au ${frDate(S.exam.date, { day: 'numeric', month: 'long' })}</h2><div class="plan-all">${plan.map(p => planDay(p)).join('') || '<p class="muted">Évaluation passée.</p>'}</div></section>
  <section class="card settings"><h2>${icon('download')}Sauvegarde</h2><p class="muted">Ta progression est enregistrée dans ce navigateur (${attempted.length} réponses enregistrées). Exporte-la pour la retrouver sur un autre appareil.</p>
    <div class="setup-row"><button class="btn ghost" id="exp">${icon('download')}Exporter</button><label class="btn ghost">${icon('upload')}Importer<input type="file" id="imp" accept="application/json" hidden></label><button class="btn ghost danger" id="rst">${icon('trash-2')}Tout réinitialiser</button></div></section>`;
  $('#exp', view).onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([store.export()], { type: 'application/json' })); a.download = `levier-progression-${todayISO()}.json`; a.click(); };
  $('#imp', view).onchange = async e => { try { store.import(await e.target.files[0].text()); toast('Progression importée'); render(); } catch { toast('Fichier invalide'); } };
  $('#rst', view).onclick = e => { if (e.target.closest('button').dataset.sure) { store.reset(); toast('Progression réinitialisée'); render(); } else { e.target.closest('button').dataset.sure = 1; toast('Clique encore une fois pour confirmer'); } };
}

// ─────────── Matières
function viewSubjects() {
  view.innerHTML = `<header class="page-h"><p class="eyebrow">Matières</p><h1>Tes matières</h1><p class="lead">L'appli est pensée pour grandir : chaque nouveau cours ou TD que tu partages est intégré, et de nouvelles matières peuvent être ajoutées avec le même système (cours expliqué, exercices corrigés, entraînement, quiz, fiches, suivi).</p></header>
  <div class="chapters">${subjects.map(s => { const cur = s.id === S.id; return `<button class="chap subj ${cur ? 'cur' : ''}" data-s="${s.id}"><div class="chap-num">${s.short}</div><div class="chap-body"><h3>${s.name}</h3><p>${s.chapters.length} chapitres · ${s.exercises.length} exercices · ${s.cards.length} fiches</p><p class="src">${icon('library')}${s.sources.length} documents intégrés</p></div><span class="chap-ic">${icon(cur ? 'circle-check' : 'arrow-right')}</span></button>`; }).join('')}
  ${upcoming.map(u => `<div class="chap subj soon"><div class="chap-num">${u.short}</div><div class="chap-body"><h3>${u.name}</h3><p>Bientôt</p></div></div>`).join('')}
  <div class="chap subj add"><span class="chap-ic">${icon('plus')}</span><div class="chap-body"><h3>Ajouter une matière ou un cours</h3><p>Envoie tes nouveaux documents (cours, TD, corrigés) dans une conversation du projet « Masters Et Formations » : ils seront intégrés ici et l'appli se mettra à jour toute seule.</p></div></div></div>`;
  $$('[data-s]', view).forEach(b => b.onclick = () => { store.set({ subject: b.dataset.s }); S = subjects.find(s => s.id === b.dataset.s); location.hash = '#/'; render(); });
}

// ════════════════════════════ Démarrage ════════════════════════════
function applyTheme() {
  const t = store.get().theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = t;
  $$('.theme-btn').forEach(b => b.innerHTML = icon(t === 'dark' ? 'sun' : 'moon'));
  document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#14161c' : '#f4efe6';
}
$$('.theme-btn').forEach(b => b.onclick = () => { store.set({ theme: document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark' }); applyTheme(); });
// Icônes de navigation
$$('[data-ic]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.ic)));
const sheet = $('#sheet');
$('#more-btn').onclick = () => { sheet.hidden = false; };
sheet.addEventListener('click', e => { if (e.target.closest('a,[data-close]')) sheet.hidden = true; });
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
  navigator.serviceWorker.register('./sw.js').then(reg => {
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
  });
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
}
