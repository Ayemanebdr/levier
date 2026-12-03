// Outils de la matière « Comptabilité » : plan de comptes, TVA, plan d'amortissement, IS.
import { icon } from './icons.js';
import { sticker } from './art.js';
import { $, $$, fmt, parseAnswer, esc } from './util.js';

const CLASSES = {
  1: ['Capitaux', 'Bilan · passif', 'crédit'], 2: ['Immobilisations', 'Bilan · actif', 'débit'], 3: ['Stocks et en-cours', 'Bilan · actif', 'débit'],
  4: ['Tiers', 'Bilan · actif ou passif', 'selon le compte'], 5: ['Financiers', 'Bilan · actif (découvert : passif)', 'débit'],
  6: ['Charges', 'Compte de résultat', 'débit'], 7: ['Produits', 'Compte de résultat', 'crédit'], 8: ['Comptes spéciaux', 'Hors bilan', '—'],
};
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’]/g, ' ');
/** Exceptions au sens « par classe » (comptes correcteurs, tiers) */
function sens(n) {
  if (/^(28|29|39|49|59)/.test(n)) return 'crédit (compte correcteur d’actif)';
  if (/^(401|403|404|405|408|419|421|43|444|4455|44551|4457|455|457)/.test(n)) return 'crédit (dette)';
  if (/^(409|411|413|416|418|425|4456|44567|462|467|486)/.test(n)) return 'débit (créance)';
  if (/^(129|119|108|109)/.test(n)) return 'débit';
  if (/^(603|609|619|629)/.test(n)) return 'débit ou crédit';
  if (/^519/.test(n)) return 'crédit (dette bancaire)';
  if (/^713/.test(n)) return 'crédit ou débit';
  return CLASSES[n[0]]?.[2] || '—';
}

export function viewToolsCompta(view, S, toast) {
  const pcg = S.pcg || {};
  const all = Object.entries(pcg).map(([n, l]) => ({ n, l, k: norm(n + ' ' + l) }));
  view.innerHTML = `<header class="page-h"><div><h1>Boîte à outils compta</h1><p class="lead">Le plan comptable à portée de main, et des calculateurs qui détaillent chaque étape.</p></div>${sticker('graphique')}</header>
  <div class="card tool">
    <h2>${icon('book-text')}Plan de comptes (PCG 2025)</h2>
    <div class="pcg-search"><span>${icon('search')}</span><input id="pq" type="search" autocomplete="off" placeholder="Numéro ou mot-clé : 607, TVA, amortissement, clients…"></div>
    <div class="filters" id="pcl"><button class="pill on" data-cl="">Toutes</button>${Object.entries(CLASSES).map(([k, v]) => `<button class="pill" data-cl="${k}">${k} · ${v[0]}</button>`).join('')}</div>
    <p class="muted small" id="pinfo"></p>
    <ul class="pcg-list" id="pres"></ul>
  </div>
  <div class="grid-2">
    <div class="card tool"><h2>${icon('percent')}HT · TVA · TTC</h2>
      <div class="seg" id="trate">${[20, 10, 5.5, 2.1].map((t, j) => `<button class="${j === 0 ? 'on' : ''}" data-t="${t}">${fmt(t, t % 1 ? 1 : 0)} %</button>`).join('')}</div>
      <div class="tool-grid"><label>Montant HT (€)<input id="tht" type="text" inputmode="decimal" value="1000"></label><label>TVA (€)<input id="ttva" type="text" inputmode="decimal"></label><label>Montant TTC (€)<input id="tttc" type="text" inputmode="decimal"></label></div>
      <div id="tout" class="w-steps"></div></div>
    <div class="card tool"><h2>${icon('landmark')}Impôt sur les sociétés</h2>
      <div class="tool-grid"><label>Bénéfice fiscal (€)<input id="isb" type="text" inputmode="decimal" value="60000"></label><label>Taux réduit PME<select id="isp"><option value="1">Oui (15 % jusqu'à 42 500 €)</option><option value="0">Non (25 %)</option></select></label></div>
      <div id="isout" class="w-steps"></div></div>
  </div>
  <div class="card tool"><h2>${icon('trending-down')}Plan d'amortissement</h2>
    <div class="seg" id="amode"><button class="on" data-m="lin">Linéaire</button><button data-m="deg">Dégressif</button></div>
    <div class="tool-grid">
      <label>Base amortissable HT (€)<input id="ab" type="text" inputmode="decimal" value="12000"></label>
      <label>Durée (années)<input id="ad" type="text" inputmode="numeric" value="5"></label>
      <label>Mise en service<input id="adt" type="date" value="${new Date().getFullYear()}-05-19"></label>
      <label>Jours dans l'année<select id="aj"><option value="365">365 (jours réels)</option><option value="360">360 (année commerciale)</option></select></label>
    </div>
    <div id="aout"></div>
  </div>`;

  // ── Plan de comptes
  let cl = '';
  const search = () => {
    const q = norm($('#pq', view).value.trim());
    const words = q.split(/\s+/).filter(Boolean);
    let res = all.filter(a => (!cl || a.n[0] === cl) && words.every(w => /^\d+$/.test(w) ? a.n.startsWith(w) : a.k.includes(w)));
    if (!q && !cl) res = res.filter(a => a.n.length <= 2);
    const shown = res.slice(0, 80);
    $('#pinfo', view).textContent = res.length ? `${res.length} compte${res.length > 1 ? 's' : ''}${res.length > shown.length ? ` · ${shown.length} affichés, précise ta recherche` : ''} · clique pour copier le numéro` : 'Aucun compte trouvé.';
    $('#pres', view).innerHTML = shown.map(a => `<li><button data-n="${a.n}" class="pcg-i lv${Math.min(a.n.length, 5)}"><b>${a.n}</b><span>${esc(a.l)}</span><em>${CLASSES[a.n[0]]?.[1] || ''} · solde ${sens(a.n)}</em></button></li>`).join('');
  };
  $('#pq', view).addEventListener('input', search);
  $('#pcl', view).onclick = e => { const b = e.target.closest('[data-cl]'); if (!b) return; cl = b.dataset.cl; $$('#pcl .pill', view).forEach(x => x.classList.toggle('on', x === b)); search(); };
  $('#pres', view).onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; navigator.clipboard?.writeText(b.dataset.n); toast(`Compte ${b.dataset.n} copié`); };
  search();

  // ── TVA
  let rate = 20, last = 'tht';
  const tva = () => {
    const t = rate / 100;
    let ht = parseAnswer($('#tht', view).value), tv = parseAnswer($('#ttva', view).value), ttc = parseAnswer($('#tttc', view).value);
    let how = '';
    if (last === 'tht' && isFinite(ht)) { tv = ht * t; ttc = ht + tv; how = `TVA = ${fmt(ht)} × ${fmt(rate, rate % 1 ? 1 : 0)} % · TTC = HT × ${fmt(1 + t, 3).replace(/0+$/, '')}`; }
    else if (last === 'tttc' && isFinite(ttc)) { ht = ttc / (1 + t); tv = ttc - ht; how = `HT = ${fmt(ttc)} / ${fmt(1 + t, 3).replace(/0+$/, '')} · la TVA représente ${fmt(t / (1 + t) * 100, 2)} % du TTC`; }
    else if (last === 'ttva' && isFinite(tv)) { ht = tv / t; ttc = ht + tv; how = `HT = TVA / ${fmt(t, 3).replace(/0+$/, '')}`; }
    else { $('#tout', view).innerHTML = ''; return; }
    for (const [id, v] of [['tht', ht], ['ttva', tv], ['tttc', ttc]]) if (id !== last) $('#' + id, view).value = fmt(v);
    $('#tout', view).innerHTML = `<p>${how}</p><div class="kpis"><div><span>HT</span><b>${fmt(ht)} €</b></div><div><span>TVA</span><b>${fmt(tv)} €</b></div><div><span>TTC</span><b>${fmt(ttc)} €</b></div></div>`;
  };
  ['tht', 'ttva', 'tttc'].forEach(id => $('#' + id, view).addEventListener('input', () => { last = id; tva(); }));
  $('#trate', view).onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; rate = +b.dataset.t; $$('#trate button', view).forEach(x => x.classList.toggle('on', x === b)); tva(); };
  tva();

  // ── IS
  const is = () => {
    const B = parseAnswer($('#isb', view).value), pme = $('#isp', view).value === '1';
    if (!isFinite(B) || B <= 0) { $('#isout', view).innerHTML = '<p class="muted">Pas d’IS sur une perte.</p>'; return; }
    const t1 = pme ? Math.min(B, 42500) * 0.15 : 0, t2 = (pme ? Math.max(B - 42500, 0) : B) * 0.25, IS = t1 + t2;
    $('#isout', view).innerHTML = `${pme ? `<p>15 % × ${fmt(Math.min(B, 42500), 0)} = ${fmt(t1)} €</p>` : ''}<p>25 % × ${fmt(pme ? Math.max(B - 42500, 0) : B, 0)} = ${fmt(t2)} €</p><div class="kpis"><div><span>IS</span><b>${fmt(IS)} €</b></div><div><span>Résultat net</span><b>${fmt(B - IS)} €</b></div><div><span>Taux moyen</span><b>${fmt(IS / B * 100, 2)} %</b></div></div>`;
  };
  $('#isb', view).oninput = is; $('#isp', view).onchange = is; is();

  // ── Plan d'amortissement
  let mode = 'lin';
  const plan = () => {
    const B = parseAnswer($('#ab', view).value), n = Math.round(parseAnswer($('#ad', view).value)), dt = $('#adt', view).value, base = +$('#aj', view).value;
    const out = $('#aout', view);
    if (!(B > 0) || !(n > 0) || n > 50 || !dt) { out.innerHTML = '<p class="muted">Complète la base, la durée et la date.</p>'; return; }
    const d0 = new Date(dt + 'T12:00:00'), y0 = d0.getFullYear();
    const rows = []; let cum = 0;
    let note = '';
    if (mode === 'lin') {
      const a = B / n;
      let days;
      if (base === 360) days = (12 - d0.getMonth() - 1) * 30 + (30 - Math.min(d0.getDate(), 30) + 1);
      else days = Math.round((new Date(y0, 11, 31, 12) - d0) / 864e5) + 1;
      const first = a * days / base;
      note = `Taux ${fmt(100 / n, 2)} % · annuité pleine ${fmt(a)} € · première annuité : ${days} jours / ${base}.`;
      const years = first < a - 1e-9 ? n + 1 : n;
      for (let i = 0; i < years; i++) {
        let an = i === 0 ? first : i === years - 1 && years > n ? a - first : a;
        an = Math.min(an, B - cum); cum += an; rows.push([y0 + i, B, an, cum, B - cum]);
      }
    } else {
      const coef = n <= 2 ? 0 : n <= 4 ? 1.25 : n <= 6 ? 1.75 : 2.25;
      if (!coef) { out.innerHTML = '<p class="muted">Le dégressif exige une durée d’au moins 3 ans.</p>'; return; }
      const t = coef / n, m = 12 - d0.getMonth();
      note = `Taux dégressif = ${fmt(100 / n, 2)} % × ${fmt(coef, 2)} = ${fmt(t * 100, 2)} % · première annuité : ${m} mois / 12.`;
      let vnc = B, switched = false;
      for (let i = 0; i < n; i++) {
        const remaining = n - i; // années restantes pour la comparaison avec le linéaire
        const deg = vnc * t * (i === 0 ? m / 12 : 1), lin = vnc / remaining;
        if (i > 0 && !switched && lin >= deg) switched = true;
        const an = switched || i === n - 1 ? lin : deg;
        cum += an; vnc = B - cum;
        rows.push([y0 + i, B, an, cum, vnc, switched]);
      }
    }
    out.innerHTML = `<p class="muted small">${note}</p><div class="tbl-wrap"><table class="tbl num"><thead><tr><th>Exercice</th><th>Base</th><th>Annuité</th><th>Cumul</th><th>VNC fin</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}${r[5] ? ' <span class="tag green">linéaire</span>' : ''}</td><td>${fmt(r[1])}</td><td><b>${fmt(r[2])}</b></td><td>${fmt(r[3])}</td><td>${fmt(Math.max(0, r[4]))}</td></tr>`).join('')}</tbody></table></div>
    <p class="muted small">Écriture de chaque clôture : débit 6811 Dotations aux amortissements · crédit 28… Amortissements du bien.</p>`;
  };
  $('#amode', view).onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; $$('#amode button', view).forEach(x => x.classList.toggle('on', x === b)); plan(); };
  $$('#ab, #ad, #adt, #aj', view).forEach(i => i.addEventListener('input', plan));
  plan();
}
