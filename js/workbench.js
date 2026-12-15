// Atelier de calcul : calculatrice + brouillon intelligent, affichables pendant les exercices, quiz et examens.
import { evaluate, evalSheet, show, plain } from './calc.js';
import { icon } from './icons.js';

const NKEY = 'levier.notes', CKEY = 'levier.calc', UKEY = 'levier.wb';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* plein */ } if (k !== UKEY) window.dispatchEvent(new Event('levier:local-change')); };

let notes = load(NKEY, {});           // contexte -> texte
let hist = load(CKEY, []);            // [{ e, v }]
let ui = load(UKEY, { open: false, mode: 'both' });
let ctx = 'general', ctxLabel = '', lastAnswerInput = null, ans = hist[0]?.v ?? 0, justEvaluated = false;

const isMobile = () => matchMedia('(max-width: 900px)').matches;

const KEYS = [
  ['C', 'clear', 'fn'], ['⌫', 'back', 'fn'], ['(', '('], [')', ')'], ['÷', '/', 'op'],
  ['xʸ', '^', 'fn'], ['ⁿ√', '^(1/', 'fn'], ['ln', 'ln(', 'fn'], ['%', '%', 'fn'], ['×', '*', 'op'],
  ['7', '7'], ['8', '8'], ['9', '9'], ['√', '√', 'fn'], ['−', '-', 'op'],
  ['4', '4'], ['5', '5'], ['6', '6'], ['Ans', 'Ans', 'fn'], ['+', '+', 'op'],
  ['1', '1'], ['2', '2'], ['3', '3'], ['0', '0'], [',', ','],
];

// Formules proposées dans le brouillon : fournies par chaque matière (S.templates).
// Chaque modèle : [libellé, texte] ; le texte peut tenir sur plusieurs lignes (« kit » à compléter).
let TEMPLATES = [];
const DEFAULT_HINT = `Écris ton raisonnement ici.
Chaque ligne de calcul est calculée toute seule :

ta = 1,02^2 - 1
n = 2 + 9/12
Vn = 9550 * (1 + ta)^n
intérêts = Vn - 9550

Clique un résultat pour le copier.`;

export function initWorkbench() {
  const root = document.createElement('div');
  root.innerHTML = `
  <div class="wb-fab" id="wb-fab" hidden>
    <button type="button" data-open="calc" title="Calculatrice (Alt+C)">${icon('calculator')}<span>Calcul</span></button>
    <button type="button" data-open="notes" title="Brouillon (Alt+B)">${icon('pencil-ruler')}<span>Brouillon</span></button>
  </div>
  <aside class="wb" id="wb" hidden aria-label="Atelier de calcul">
    <div class="wb-head">
      <div class="seg wb-seg"><button data-mode="calc">${icon('calculator')}Calcul</button><button data-mode="notes">${icon('pencil-ruler')}Brouillon</button><button data-mode="both" class="desk">Les deux</button></div>
      <button class="icon-btn wb-close" title="Fermer (Échap)" aria-label="Fermer">${icon('x')}</button>
    </div>
    <section class="wb-calc">
      <div class="wb-screen">
        <div class="wb-hist" id="wb-hist"></div>
        <input id="wb-in" type="text" inputmode="none" autocomplete="off" spellcheck="false" placeholder="Tape un calcul : 1,03^(1/6) - 1">
        <div class="wb-out"><span id="wb-prev"></span><button class="wb-send" id="wb-send" title="Mettre le résultat dans le champ réponse">${icon('arrow-right')}Réponse</button></div>
      </div>
      <div class="wb-keys">${KEYS.map(([l, v, c]) => `<button type="button" class="k ${c || ''}" data-k="${v}">${l}</button>`).join('')}<button type="button" class="k eq" data-k="=">=</button></div>
    </section>
    <section class="wb-notes">
      <div class="wb-nhead"><b>Brouillon</b><span class="wb-ctx" id="wb-ctx"></span>
        <details class="wb-tpl"><summary>${icon('plus')}Formule</summary><div id="wb-tpls"></div></details>
        <button class="btn sm ghost" id="wb-clear" title="Effacer le brouillon">${icon('trash-2')}</button></div>
      <div class="wb-sheet">
        <textarea id="wb-ta" spellcheck="false" wrap="off"></textarea>
        <div class="wb-res" id="wb-res"></div>
      </div>
    </section>
  </aside>`;
  document.body.append(...root.children);

  const wb = document.getElementById('wb'), fab = document.getElementById('wb-fab');
  const inp = document.getElementById('wb-in'), prev = document.getElementById('wb-prev');
  const ta = document.getElementById('wb-ta'), res = document.getElementById('wb-res');

  // Retient le dernier champ réponse utilisé
  document.addEventListener('focusin', e => { if (e.target.matches('.ans input, input.js-amt')) lastAnswerInput = e.target; });

  // ── Calculatrice
  const preview = () => {
    const s = inp.value.trim();
    if (!s) { prev.textContent = ''; prev.className = ''; return null; }
    try { const v = evaluate(s, { Ans: ans }); prev.textContent = '= ' + show(v); prev.className = 'ok'; return v; }
    catch { prev.textContent = '…'; prev.className = 'pend'; return null; }
  };
  const renderHist = () => {
    document.getElementById('wb-hist').innerHTML = hist.slice(0, 4).map((h, i) => `<button type="button" data-h="${i}"><span>${escapeHtml(h.e)}</span><b>${show(h.v)}</b></button>`).reverse().join('');
  };
  const compute = () => {
    const s = inp.value.trim(); if (!s) return;
    try {
      const v = evaluate(s, { Ans: ans });
      hist.unshift({ e: s, v }); hist = hist.slice(0, 30); save(CKEY, hist);
      ans = v; inp.value = show(v).replace(/ /g, ''); justEvaluated = true;
      renderHist(); preview(); prev.textContent = '= ' + show(v); prev.className = 'ok';
    } catch (e) { prev.textContent = e.message || 'Erreur'; prev.className = 'err'; }
  };
  const insert = (txt) => {
    const isOp = /^[+\-*/^%]/.test(txt);
    if (justEvaluated && !isOp) inp.value = '';
    if (justEvaluated && isOp) inp.value = 'Ans';
    justEvaluated = false;
    const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? inp.value.length;
    inp.value = inp.value.slice(0, a) + txt + inp.value.slice(b);
    const pos = a + txt.length; inp.setSelectionRange?.(pos, pos);
    preview();
  };
  wb.querySelector('.wb-keys').addEventListener('click', e => {
    const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return;
    if (k === 'clear') { inp.value = ''; justEvaluated = false; preview(); }
    else if (k === 'back') { inp.value = inp.value.slice(0, -1); justEvaluated = false; preview(); }
    else if (k === '=') compute();
    else insert(k);
    if (!isMobile()) inp.focus();
  });
  document.getElementById('wb-hist').addEventListener('click', e => {
    const b = e.target.closest('[data-h]'); if (!b) return;
    const h = hist[+b.dataset.h]; if (h) { inp.value = h.e; justEvaluated = false; preview(); inp.focus(); }
  });
  inp.addEventListener('input', () => { justEvaluated = false; preview(); });
  inp.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); compute(); }
    if (e.key === 'ArrowUp' && hist[0]) { e.preventDefault(); inp.value = hist[0].e; preview(); }
    if (e.key === 'Escape') close();
  });
  // Sur ordinateur, le champ accepte le clavier ; sur mobile, on utilise le pavé (pas de clavier système)
  const syncInputMode = () => inp.setAttribute('inputmode', isMobile() ? 'none' : 'text');
  syncInputMode(); matchMedia('(max-width: 900px)').addEventListener('change', syncInputMode);

  document.getElementById('wb-send').onclick = () => {
    const v = preview() ?? ans;
    const target = lastAnswerInput && document.body.contains(lastAnswerInput) ? lastAnswerInput : document.querySelector('.ans input:not(:disabled)');
    if (!target) { flash('Aucun champ réponse sur cette page'); return; }
    target.value = plain(v); target.dispatchEvent(new Event('input', { bubbles: true })); target.focus();
    target.closest('.ans')?.classList.add('filled'); setTimeout(() => target.closest('.ans')?.classList.remove('filled'), 900);
    if (isMobile()) close();
  };

  // ── Brouillon intelligent
  const renderSheet = () => {
    const rows = evalSheet(ta.value);
    res.innerHTML = rows.map(r => `<div class="r">${r.value === null ? '' : `<button type="button" data-v="${r.value}" title="Copier">${show(r.value)}</button>`}</div>`).join('');
    res.scrollTop = ta.scrollTop;
  };
  ta.addEventListener('input', () => { notes[ctx] = ta.value; if (!ta.value) delete notes[ctx]; save(NKEY, notes); renderSheet(); });
  ta.addEventListener('scroll', () => { res.scrollTop = ta.scrollTop; });
  ta.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  res.addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    const v = +b.dataset.v;
    navigator.clipboard?.writeText(plain(v)).catch(() => {});
    inp.value = plain(v); justEvaluated = true; ans = v; preview();
    b.classList.add('copied'); setTimeout(() => b.classList.remove('copied'), 700);
    flash('Résultat copié et envoyé à la calculatrice');
  });
  // La liste des formules défile dans la hauteur disponible du panneau
  const tplBox = wb.querySelector('.wb-tpl');
  const fitTpl = () => {
    const list = document.getElementById('wb-tpls'); if (!tplBox.open) return;
    const w = wb.getBoundingClientRect(), sm = tplBox.querySelector('summary').getBoundingClientRect();
    // Sous le bouton s'il y a assez de place, sinon la liste recouvre le panneau (sous l'en-tête)
    // coordonnées relatives au panneau (.wb), qui sert de repère à la liste
    let top = sm.bottom - w.top + 6;
    if (w.height - top < 260) top = 58;
    Object.assign(list.style, { top: top + 'px', right: '10px', left: 'auto' });
    list.style.setProperty('--tpl-max', Math.max(140, w.height - top - 10) + 'px');
    list.scrollTop = 0;
  };
  tplBox.addEventListener('toggle', fitTpl); window.addEventListener('resize', fitTpl);
  document.addEventListener('click', e => { if (tplBox.open && !tplBox.contains(e.target)) tplBox.open = false; });
  wb.querySelector('.wb-tpl').addEventListener('click', e => {
    const b = e.target.closest('[data-tpl]'); if (!b) return;
    const tpl = TEMPLATES[+b.dataset.tpl]?.[1]; if (!tpl) return;
    const add = (ta.value && !ta.value.endsWith('\n') ? '\n' : '') + tpl + '\n';
    ta.value += add; ta.dispatchEvent(new Event('input')); ta.focus();
    e.target.closest('details').open = false;
  });
  const clr = document.getElementById('wb-clear');
  clr.onclick = () => {
    if (!ta.value) return;
    if (clr.dataset.sure) { ta.value = ''; ta.dispatchEvent(new Event('input')); delete clr.dataset.sure; clr.classList.remove('danger'); }
    else { clr.dataset.sure = 1; clr.classList.add('danger'); flash('Clique encore pour effacer le brouillon'); setTimeout(() => { delete clr.dataset.sure; clr.classList.remove('danger'); }, 2500); }
  };

  // ── Ouverture / modes
  const apply = () => {
    let mode = ui.mode;
    if (isMobile() && mode === 'both') mode = 'calc';
    wb.hidden = !ui.open || fab.hidden;
    wb.dataset.mode = mode;
    document.body.classList.toggle('wb-open', !wb.hidden);
    wb.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    fab.querySelectorAll('[data-open]').forEach(b => b.classList.toggle('on', ui.open && (mode === 'both' || mode === b.dataset.open)));
    if (!wb.hidden && (mode === 'notes' || mode === 'both')) renderSheet();
  };
  const effective = () => (isMobile() && ui.mode === 'both' ? 'calc' : ui.mode);
  const open = (mode) => {
    const cur = effective();
    if (!ui.open) { ui.open = true; ui.mode = mode; }
    else if (cur === mode) ui.open = false;
    else if (cur === 'both') ui.mode = mode === 'calc' ? 'notes' : 'calc';
    else ui.mode = isMobile() ? mode : 'both';
    save(UKEY, ui); apply();
    if (ui.open && !isMobile()) (effective() === 'notes' ? ta : inp).focus();
    if (ui.open && isMobile()) {
      // Garde la question visible au-dessus du panneau
      const t = (lastAnswerInput && document.body.contains(lastAnswerInput) ? lastAnswerInput : document.querySelector('.ans input:not(:disabled)'))?.closest('.q') || document.querySelector('.statement');
      if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 76, behavior: 'smooth' });
    }
  };
  const close = () => { ui.open = false; save(UKEY, ui); apply(); };
  fab.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) open(b.dataset.open); });
  wb.querySelector('.wb-seg').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) { ui.mode = b.dataset.mode; save(UKEY, ui); apply(); } });
  wb.querySelector('.wb-close').onclick = close;
  document.addEventListener('keydown', e => {
    if (!e.altKey || fab.hidden) return;
    if (e.code === 'KeyC') { e.preventDefault(); open('calc'); }
    if (e.code === 'KeyB') { e.preventDefault(); open('notes'); }
  });
  matchMedia('(max-width: 900px)').addEventListener('change', apply);

  function flash(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.append(t); setTimeout(() => t.classList.add('out'), 1600); setTimeout(() => t.remove(), 2200);
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  renderHist(); apply();

  return {
    /** Recharge brouillons et historique après une synchronisation */
    reload() {
      notes = load(NKEY, {}); hist = load(CKEY, []); ans = hist[0]?.v ?? ans;
      if (document.activeElement !== ta) ta.value = notes[ctx] || '';
      renderHist(); if (!wb.hidden) renderSheet();
    },
    /** Formules et exemple propres à la matière ouverte */
    setSubject(templates, hint) {
      TEMPLATES = templates || [];
      const box = document.getElementById('wb-tpls');
      box.innerHTML = TEMPLATES.map(([l, f], i) => `<button type="button" data-tpl="${i}"><b>${escapeHtml(l)}</b><code>${escapeHtml(f).replace(/\n/g, '<br>')}</code></button>`).join('');
      wb.querySelector('.wb-tpl').hidden = !TEMPLATES.length;
      ta.placeholder = hint || DEFAULT_HINT;
    },
    /** À appeler à chaque changement de page */
    setContext(key, label, enabled) {
      fab.hidden = !enabled;
      if (key !== ctx) {
        ctx = key; ctxLabel = label || '';
        ta.value = notes[ctx] || '';
        document.getElementById('wb-ctx').textContent = ctxLabel;
      }
      apply();
    },
  };
}
