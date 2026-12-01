// Illustrations interactives insérées dans le cours via <div data-widget="nom">.
import { fmt, tex, texf, renderMath, PER, UNIT_ONE, eqRate, $ } from './util.js';

const P = Math.pow;
const UNITS = ['annuel', 'semestriel', 'trimestriel', 'mensuel'];

function shell(title, sub, body) {
  return `<figure class="widget"><figcaption><span class="w-tag">Manipule</span><strong>${title}</strong><span class="w-sub">${sub}</span></figcaption>${body}</figure>`;
}
function slider(id, label, min, max, stepv, val, suffix = '') {
  return `<label class="sl"><span>${label}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${stepv}" value="${val}"><output id="${id}-o"></output>${suffix ? `<em>${suffix}</em>` : ''}</label>`;
}

/** Petit moteur de graphique SVG (lignes ou barres) */
function chart({ series, labels, w = 640, h = 240, type = 'line', yfmt = v => fmt(v, 0) }) {
  const pad = { l: 64, r: 16, t: 14, b: 28 };
  const all = series.flatMap(s => s.data);
  const max = Math.max(...all) * 1.08, min = Math.min(0, ...all);
  const X = i => pad.l + (labels.length === 1 ? 0 : i * (w - pad.l - pad.r) / (labels.length - (type === 'bar' ? 0 : 1)));
  const Y = v => pad.t + (h - pad.t - pad.b) * (1 - (v - min) / (max - min || 1));
  let g = '';
  for (let k = 0; k <= 4; k++) {
    const v = min + (max - min) * k / 4, y = Y(v);
    g += `<line x1="${pad.l}" x2="${w - pad.r}" y1="${y}" y2="${y}" class="grid"/><text x="${pad.l - 8}" y="${y + 4}" class="ax" text-anchor="end">${yfmt(v)}</text>`;
  }
  const every = Math.ceil(labels.length / 12);
  labels.forEach((lb, i) => {
    if (i % every) return;
    const x = type === 'bar' ? X(i) + (w - pad.l - pad.r) / labels.length / 2 : X(i);
    g += `<text x="${x}" y="${h - 8}" class="ax" text-anchor="middle">${lb}</text>`;
  });
  if (type === 'line') {
    series.forEach((s, si) => {
      const pts = s.data.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
      g += `<polyline points="${pts}" class="ln s${si}"/>`;
      s.data.forEach((v, i) => { if (s.data.length <= 25) g += `<circle cx="${X(i)}" cy="${Y(v)}" r="3" class="dot s${si}"><title>${s.name} : ${fmt(v)}</title></circle>`; });
    });
  } else {
    const bw = (w - pad.l - pad.r) / labels.length;
    const inner = bw * 0.78 / series.length;
    series.forEach((s, si) => s.data.forEach((v, i) => {
      const x = X(i) + bw * 0.11 + si * inner, y = Y(Math.max(v, 0)), y0 = Y(0);
      g += `<rect x="${x}" y="${Math.min(y, Y(v))}" width="${inner - 2}" height="${Math.abs(Y(v) - y0)}" rx="2" class="bar s${si}"><title>${s.name} : ${fmt(v, 2)}</title></rect>`;
    }));
  }
  const legend = series.length > 1 ? `<div class="legend">${series.map((s, i) => `<span><i class="sw s${i}"></i>${s.name}</span>`).join('')}</div>` : '';
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img">${g}</svg>${legend}`;
}

const widgets = {
  // ───── Équation du second degré
  delta(el) {
    el.innerHTML = shell('Résous n\'importe quelle équation du 2nd degré', 'Change a, b, c et observe Δ et la parabole',
      `<div class="w-inputs"><label>a <input type="number" id="da" value="3" step="any"></label><label>b <input type="number" id="db" value="-8" step="any"></label><label>c <input type="number" id="dc" value="5" step="any"></label></div><div class="w-grid"><div id="dsteps" class="w-steps"></div><div id="dplot"></div></div>`);
    const upd = () => {
      const a = +$('#da', el).value, b = +$('#db', el).value, c = +$('#dc', el).value;
      const out = $('#dsteps', el);
      if (!a) { out.innerHTML = '<p>a doit être différent de 0.</p>'; return; }
      const D = b * b - 4 * a * c;
      let s = `<p>$\\Delta = (${tex(b)})^2 - 4 \\times (${tex(a)}) \\times (${tex(c)}) = ${tex(D)}$</p>`;
      let roots = [];
      if (D > 0) { roots = [(-b + Math.sqrt(D)) / (2 * a), (-b - Math.sqrt(D)) / (2 * a)]; s += `<p>$\\Delta > 0$ : deux solutions</p><p>$x_1 = \\dfrac{${tex(-b)} + \\sqrt{${tex(D)}}}{${tex(2 * a)}} \\approx ${tex(roots[0], 4)}$</p><p>$x_2 = \\dfrac{${tex(-b)} - \\sqrt{${tex(D)}}}{${tex(2 * a)}} \\approx ${tex(roots[1], 4)}$</p>`; }
      else if (D === 0) { roots = [-b / (2 * a)]; s += `<p>$\\Delta = 0$ : une solution $x = \\dfrac{${tex(-b)}}{${tex(2 * a)}} = ${tex(roots[0], 4)}$</p>`; }
      else s += `<p>$\\Delta < 0$ : pas de solution réelle (la parabole ne coupe pas l'axe).</p>`;
      out.innerHTML = s; renderMath(out);
      // parabole
      const xv = -b / (2 * a), span = Math.max(3, ...roots.map(r => Math.abs(r - xv) * 1.6));
      const xs = Array.from({ length: 61 }, (_, i) => xv - span + (2 * span * i) / 60);
      const ys = xs.map(x => a * x * x + b * x + c);
      const W = 300, H = 200, ymin = Math.min(...ys, 0), ymax = Math.max(...ys, 0);
      const SX = x => 10 + (x - xs[0]) / (2 * span) * (W - 20), SY = y => 10 + (ymax - y) / (ymax - ymin || 1) * (H - 20);
      let svg = `<svg viewBox="0 0 ${W} ${H}" class="chart"><line x1="0" x2="${W}" y1="${SY(0)}" y2="${SY(0)}" class="axis"/>`;
      if (xs[0] < 0 && xs[60] > 0) svg += `<line y1="0" y2="${H}" x1="${SX(0)}" x2="${SX(0)}" class="axis"/>`;
      svg += `<polyline class="ln s0" points="${xs.map((x, i) => SX(x) + ',' + SY(ys[i])).join(' ')}"/>`;
      roots.forEach(r => { svg += `<circle cx="${SX(r)}" cy="${SY(0)}" r="5" class="dot s1"/>`; });
      $('#dplot', el).innerHTML = svg + '</svg>';
    };
    el.querySelectorAll('input').forEach(i => i.addEventListener('input', upd)); upd();
  },

  // ───── Variations successives
  chain(el) {
    let vars = [-30, -20];
    el.innerHTML = shell('Enchaîne des variations', 'Ajoute des hausses et des baisses : on multiplie, on n\'additionne pas',
      `<div id="chlist" class="chips"></div><div class="w-inputs"><label>Variation (%) <input type="number" id="chv" value="12" step="any"></label><button class="btn sm" id="chadd" type="button">Ajouter</button><button class="btn sm ghost" id="chclr" type="button">Vider</button></div><div id="chres" class="w-steps"></div>`);
    const upd = () => {
      $('#chlist', el).innerHTML = vars.map((v, i) => `<button type="button" class="chip ${v >= 0 ? 'up' : 'down'}" data-i="${i}" title="Retirer">${v >= 0 ? '+' : ''}${fmt(v, 2).replace(/,00$/, '')} %<span>×</span></button>`).join('') || '<em>Aucune variation</em>';
      const prod = vars.reduce((a, v) => a * (1 + v / 100), 1);
      const n = vars.length, sum = vars.reduce((a, v) => a + v, 0);
      $('#chres', el).innerHTML = n ? `<p>$t_g = ${vars.map(v => '(' + tex(1 + v / 100, 4) + ')').join(' \\times ')} - 1 = ${tex(prod, 6)} - 1$</p>
      <p class="big">Taux global : <strong>${prod >= 1 ? '+' : ''}${fmt((prod - 1) * 100, 2)} %</strong> <span class="muted">(la somme naïve des % donnerait ${sum >= 0 ? '+' : ''}${fmt(sum, 2)} % : faux)</span></p>
      <p>Taux moyen par période : $t_m = ${tex(prod, 6)}^{\\frac{1}{${n}}} - 1 \\approx ${texf((P(prod, 1 / n) - 1) * 100)}\\,\\%$</p>` : '';
      renderMath($('#chres', el));
      el.querySelectorAll('.chip').forEach(c => c.onclick = () => { vars.splice(+c.dataset.i, 1); upd(); });
    };
    $('#chadd', el).onclick = () => { const v = parseFloat($('#chv', el).value); if (isFinite(v) && v > -100) { vars.push(v); upd(); } };
    $('#chclr', el).onclick = () => { vars = []; upd(); };
    upd();
  },

  // ───── Suites
  suite(el) {
    el.innerHTML = shell('Arithmétique vs géométrique', 'Même premier terme : l\'une ajoute, l\'autre multiplie',
      `<div class="w-inputs">${slider('su1', 'U₁', 10, 200, 10, 100)}${slider('sur', 'raison r', 0, 50, 1, 10)}${slider('suq', 'raison q', 1, 1.3, 0.01, 1.1)}${slider('sun', 'n', 5, 30, 1, 15)}</div><div id="sch"></div><div id="sres" class="w-steps"></div>`);
    const upd = () => {
      const U1 = +$('#su1', el).value, r = +$('#sur', el).value, q = +$('#suq', el).value, n = +$('#sun', el).value;
      ['su1', 'sur', 'suq', 'sun'].forEach(id => $('#' + id + '-o', el).textContent = fmt(+$('#' + id, el).value, id === 'suq' ? 2 : 0));
      const ar = Array.from({ length: n }, (_, i) => U1 + i * r), ge = Array.from({ length: n }, (_, i) => U1 * P(q, i));
      $('#sch', el).innerHTML = chart({ type: 'bar', labels: ar.map((_, i) => i + 1), series: [{ name: 'Arithmétique (+r)', data: ar }, { name: 'Géométrique (×q)', data: ge }] });
      const Sa = n * (ar[0] + ar[n - 1]) / 2, Sg = q === 1 ? n * U1 : U1 * (P(q, n) - 1) / (q - 1);
      $('#sres', el).innerHTML = `<p>$U_{${n}}$ : arithmétique $= ${tex(ar[n - 1], 2)}$ ; géométrique $= ${tex(ge[n - 1], 2)}$</p><p>Sommes : $S_{arith} = ${tex(Sa, 2)}$ ; $S_{géo} = ${tex(Sg, 2)}$</p>`;
      renderMath($('#sres', el));
    };
    el.querySelectorAll('input').forEach(i => i.addEventListener('input', upd)); upd();
  },

  // ───── Intérêts simples vs composés
  growth(el) {
    el.innerHTML = shell('Intérêts simples vs composés', 'Bouge le taux et la durée : l\'écart se creuse',
      `<div class="w-inputs">${slider('gc', 'Capital (€)', 1000, 50000, 1000, 10000)}${slider('gt', 'Taux annuel (%)', 1, 15, 0.5, 8)}${slider('gn', 'Durée (ans)', 1, 40, 1, 20)}</div><div id="gch"></div><div id="gres" class="kpis"></div>`);
    const upd = () => {
      const C = +$('#gc', el).value, t = +$('#gt', el).value / 100, n = +$('#gn', el).value;
      $('#gc-o', el).textContent = fmt(C, 0); $('#gt-o', el).textContent = fmt(t * 100, 1); $('#gn-o', el).textContent = n;
      const lbl = Array.from({ length: n + 1 }, (_, i) => i);
      const s = lbl.map(i => C * (1 + t * i)), c = lbl.map(i => C * P(1 + t, i));
      $('#gch', el).innerHTML = chart({ labels: lbl, series: [{ name: 'Intérêts simples C(1+nt)', data: s }, { name: 'Intérêts composés C(1+t)ⁿ', data: c }] });
      $('#gres', el).innerHTML = `<div><span>Simples</span><b>${fmt(s[n])} €</b></div><div><span>Composés</span><b>${fmt(c[n])} €</b></div><div class="acc"><span>Gain des intérêts sur intérêts</span><b>+${fmt(c[n] - s[n])} €</b></div>`;
    };
    el.querySelectorAll('input').forEach(i => i.addEventListener('input', upd)); upd();
  },

  // ───── Convertisseur de taux équivalents
  converter(el) {
    el.innerHTML = shell('Convertisseur de taux équivalents', 'Entre un taux, obtiens tous ses équivalents',
      `<div class="w-inputs"><label>Taux (%) <input type="number" id="cvt" value="8" step="any"></label><label>Unité <select id="cvu">${UNITS.map(u => `<option ${u === 'annuel' ? 'selected' : ''}>${u}</option>`).join('')}</select></label></div><div id="cvres"></div>`);
    const upd = () => {
      const t = parseFloat($('#cvt', el).value) / 100, u = $('#cvu', el).value;
      if (!isFinite(t)) return;
      $('#cvres', el).innerHTML = `<table class="tbl"><thead><tr><th>Unité</th><th>Taux équivalent</th><th>Calcul</th><th class="muted">Proportionnel (faux ici)</th></tr></thead><tbody>${UNITS.map(v => {
        const e = eqRate(t, u, v), ex = PER[u] / PER[v], a = PER[u], b = PER[v];
        const expo = a % b === 0 ? a / b : b % a === 0 ? `\\frac{1}{${b / a}}` : `\\frac{${a}}{${b}}`;
        return `<tr class="${v === u ? 'cur' : ''}"><td>${v}</td><td><b>${fmt(e * 100, 4)} %</b></td><td>$(1 + ${tex(t, 4)})^{${expo}} - 1$</td><td class="muted">${fmt(t * ex * 100, 4)} %</td></tr>`;
      }).join('')}</tbody></table>`;
      renderMath($('#cvres', el));
    };
    el.querySelectorAll('input,select').forEach(i => i.addEventListener('input', upd)); upd();
  },

  // ───── Frise capitalisation / actualisation
  timeline(el) {
    el.innerHTML = shell('La frise du temps', 'Capitaliser = avancer vers le futur ; actualiser = revenir au présent',
      `<div class="w-inputs">${slider('tc', 'Capital C (€)', 1000, 30000, 500, 8000)}${slider('tt', 'Taux par période (%)', 0.5, 12, 0.5, 3)}${slider('tn', 'Nombre de périodes n', 1, 12, 1, 4)}</div><div id="tsvg"></div><div id="tres" class="w-steps"></div>`);
    const upd = () => {
      const C = +$('#tc', el).value, t = +$('#tt', el).value / 100, n = +$('#tn', el).value;
      $('#tc-o', el).textContent = fmt(C, 0); $('#tt-o', el).textContent = fmt(t * 100, 1); $('#tn-o', el).textContent = n;
      const W = 680, H = 170, x0 = 50, x1 = W - 50, X = i => x0 + (x1 - x0) * i / n;
      let s = `<svg viewBox="0 0 ${W} ${H}" class="chart tl"><defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" class="mk1"/></marker><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" class="mk2"/></marker></defs>`;
      s += `<line x1="${x0}" x2="${x1}" y1="85" y2="85" class="axis thick"/>`;
      for (let i = 0; i <= n; i++) {
        const v = C * P(1 + t, i);
        s += `<line x1="${X(i)}" x2="${X(i)}" y1="78" y2="92" class="axis thick"/><text x="${X(i)}" y="110" class="ax" text-anchor="middle">${i}</text>`;
        if (n <= 8 || i === 0 || i === n) s += `<text x="${X(i)}" y="68" class="val" text-anchor="middle">${fmt(v, 0)}</text>`;
      }
      s += `<path d="M${X(0)},50 Q${(X(0) + X(n)) / 2},10 ${X(n) - 6},48" class="arc a1" marker-end="url(#ar1)"/><text x="${(X(0) + X(n)) / 2}" y="22" class="lbl1" text-anchor="middle">× (1+t)ⁿ  capitalisation</text>`;
      s += `<path d="M${X(n)},122 Q${(X(0) + X(n)) / 2},165 ${X(0) + 6},124" class="arc a2" marker-end="url(#ar2)"/><text x="${(X(0) + X(n)) / 2}" y="160" class="lbl2" text-anchor="middle">× (1+t)⁻ⁿ  actualisation</text>`;
      s += `<text x="${X(0)}" y="135" class="ax" text-anchor="middle">aujourd'hui</text><text x="${X(n)}" y="135" class="ax" text-anchor="middle">fin</text></svg>`;
      $('#tsvg', el).innerHTML = s;
      const Vn = C * P(1 + t, n);
      $('#tres', el).innerHTML = `<p>$V_{${n}} = ${tex(C, 0)} \\times ${tex(1 + t, 4)}^{${n}} = ${texf(Vn)}$ € &nbsp;·&nbsp; intérêts : $${texf(Vn - C)}$ €</p><p>Et dans l'autre sens : $V_0 = ${texf(Vn)} \\times ${tex(1 + t, 4)}^{-${n}} = ${tex(C, 0)}$ €</p>`;
      renderMath($('#tres', el));
    };
    el.querySelectorAll('input').forEach(i => i.addEventListener('input', upd)); upd();
  },
};

export function mountWidgets(root) {
  root.querySelectorAll('[data-widget]').forEach(el => {
    const w = widgets[el.dataset.widget];
    if (w && !el.dataset.mounted) { el.dataset.mounted = '1'; try { w(el); } catch (e) { console.error(e); } }
  });
}
export { chart };
