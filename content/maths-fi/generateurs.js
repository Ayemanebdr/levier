// Générateurs d'exercices : des énoncés infinis, avec des nombres tirés au hasard et un corrigé détaillé.
import { pick, int, step, texf, tex, fmt, PER, UNIT_NOUN, UNIT_ONE, UNIT_ADJ_F, eqRate, dureeTexte } from '../../js/util.js';
const R = String.raw;
const P = Math.pow;

export const notions = [
  { id: 'taux-eq', label: 'Taux équivalents', chapter: 'interets' },
  { id: 'valeur-acquise', label: 'Valeur acquise', chapter: 'interets' },
  { id: 'trouver-t', label: 'Trouver le taux', chapter: 'interets' },
  { id: 'trouver-n', label: 'Trouver la durée (ln)', chapter: 'interets' },
  { id: 'actualisation', label: 'Actualisation / capital', chapter: 'interets' },
  { id: 'probleme', label: 'Problèmes (partage, 2 sommes)', chapter: 'interets' },
  { id: 'pct-global', label: 'Taux global', chapter: 'pourcentages' },
  { id: 'pct-moyen', label: 'Taux moyen', chapter: 'pourcentages' },
  { id: 'pct-initial', label: 'Valeur de départ', chapter: 'pourcentages' },
  { id: 'suites', label: 'Suites', chapter: 'suites' },
  { id: 'second-degre', label: 'Équation du 2nd degré', chapter: 'rappels' },
  { id: 'systeme', label: 'Systèmes', chapter: 'rappels' },
  { id: 'puissances', label: 'Puissances et racines', chapter: 'rappels' },
];

const UNITS = ['annuel', 'semestriel', 'trimestriel', 'mensuel'];
const RANGE = { annuel: [2, 9, 0.5], semestriel: [1, 4, 0.25], trimestriel: [0.5, 2.5, 0.1], mensuel: [0.1, 0.8, 0.05] };
function rate(r, u) { const [a, b, s] = RANGE[u]; return +step(r, a, b, s).toFixed(2) / 100; }
function capital(r) { return step(r, 2000, 50000, 500); }
/** Durée aléatoire en mois, compatible avec l'unité (multiple de la période) */
function dureeMois(r, u, maxAns = 8) {
  const per = 12 / PER[u];
  let m;
  do { m = int(r, 2, maxAns) * 12 + pick(r, [0, 0, 3, 6, 9]); } while (m % per !== 0);
  return m;
}
const pc = t => texf(t * 100, 2) + '\\,\\%';
const pc3 = t => texf(t * 100, 3) + '\\,\\%';
function expoTex(u1, u2) {
  const a = PER[u1], b = PER[u2]; // exposant = a/b
  if (a % b === 0) return String(a / b);
  if (b % a === 0) return `\\frac{1}{${b / a}}`;
  return `\\frac{${a}}{${b}}`;
}

export const generators = {
  'taux-eq'(r) {
    let u1 = pick(r, UNITS), u2;
    do { u2 = pick(r, UNITS); } while (u2 === u1);
    const t = rate(r, u1);
    const res = eqRate(t, u1, u2);
    const e = expoTex(u1, u2);
    const dec = u2 === 'mensuel' || u2 === 'trimestriel' ? 3 : 2;
    return {
      statement: R`Calculer le taux <strong>${u2}</strong> équivalent au taux <strong>${u1}</strong> de $${pc(t)}$.`,
      questions: [{
        label: R`Taux ${u2} (en %, ${dec} décimales)`, answer: res * 100, unit: '%', decimals: dec,
        hint: R`Combien de périodes « ${UNIT_ONE[u1]} » y a-t-il dans un ${UNIT_ONE[u2]} ? C'est l'exposant.`,
        steps: [
          R`Taux connu : $t = ${pc(t)} = ${tex(t, 4)}$ par ${UNIT_ONE[u1]}.`,
          PER[u1] > PER[u2]
            ? R`Un ${UNIT_ONE[u2]} contient ${PER[u1] / PER[u2]} ${UNIT_NOUN[u1]} : exposant $${e}$.`
            : R`Un ${UNIT_ONE[u1]} contient ${PER[u2] / PER[u1]} ${UNIT_NOUN[u2]} : un ${UNIT_ONE[u2]} vaut donc $\frac{1}{${PER[u2] / PER[u1]}}$ de ${UNIT_ONE[u1]}, exposant $${e}$.`,
          R`$t' = (1 + ${tex(t, 4)})^{${e}} - 1 = ${tex(1 + res, 6)} - 1$`,
          R`<strong>$t' \approx ${texf(res * 100, dec)}\,\%$ par ${UNIT_ONE[u2]}</strong>.`,
        ],
      }],
    };
  },

  'valeur-acquise'(r) {
    const C = capital(r);
    const uT = pick(r, UNITS);
    const uC = r() < 0.55 ? uT : pick(r, UNITS);
    const t = rate(r, uT);
    const mois = dureeMois(r, uC);
    const n = mois / (12 / PER[uC]);
    const tc = eqRate(t, uT, uC);
    const Vn = C * P(1 + tc, n);
    const steps = [R`Capitalisation ${UNIT_ADJ_F[uC]} ⇒ on travaille en <strong>${UNIT_NOUN[uC]}</strong>.`];
    if (uT !== uC) steps.push(R`Taux ${uC} équivalent : $(1 + ${tex(t, 4)})^{${expoTex(uT, uC)}} - 1 \approx ${pc3(tc)}$.`);
    else steps.push(R`Le taux est déjà ${uT} : $t = ${pc(t)}$.`);
    steps.push(R`Durée : ${dureeTexte(Math.floor(mois / 12), mois % 12)} $= ${mois}$ mois $= ${tex(n, 3)}$ ${UNIT_NOUN[uC]}.`);
    steps.push(R`$V_n = ${tex(C, 0)} \times (1 + ${tex(tc, 6)})^{${tex(n, 3)}} \approx ${texf(Vn)}$ €`);
    return {
      statement: R`Un capital de ${fmt(C, 0)} € est placé à intérêts composés au taux ${uT} de $${pc(t)}$ pendant ${dureeTexte(Math.floor(mois / 12), mois % 12)}. La capitalisation est ${UNIT_ADJ_F[uC]}. Calculer la valeur acquise.`,
      questions: [{ label: 'Valeur acquise (en €)', answer: Vn, unit: '€', decimals: 2, hint: R`La capitalisation est ${UNIT_ADJ_F[uC]} : taux et durée doivent être en ${UNIT_NOUN[uC]}.`, steps }],
    };
  },

  'trouver-t'(r) {
    const C = capital(r);
    const u = pick(r, UNITS);
    const t = rate(r, u) + step(r, 0, 0.004, 0.001);
    const mois = dureeMois(r, u);
    const n = mois / (12 / PER[u]);
    const Vn = Math.round(C * P(1 + t, n) * 100) / 100;
    const withI = r() < 0.4;
    const I = Math.round((Vn - C) * 100) / 100;
    const tt = P(Vn / C, 1 / n) - 1;
    const steps = [];
    if (withI) steps.push(R`Attention, ${fmt(I)} € ce sont les intérêts : $V_n = ${tex(C, 0)} + ${texf(I)} = ${texf(Vn)}$ €.`);
    steps.push(R`Capitalisation ${UNIT_ADJ_F[u]} ⇒ $n = ${mois}$ mois $= ${tex(n, 3)}$ ${UNIT_NOUN[u]}.`);
    steps.push(R`$(1+t)^{${tex(n, 3)}} = \dfrac{${texf(Vn)}}{${tex(C, 0)}} = ${tex(Vn / C, 6)}$`);
    steps.push(R`$t = ${tex(Vn / C, 6)}^{\frac{1}{${tex(n, 3)}}} - 1 \approx ${pc3(tt)}$ par ${UNIT_ONE[u]}.`);
    return {
      statement: withI
        ? R`Un capital de ${fmt(C, 0)} € placé à intérêts composés pendant ${dureeTexte(Math.floor(mois / 12), mois % 12)} a rapporté ${fmt(I)} € d'intérêts. La capitalisation est ${UNIT_ADJ_F[u]}. Calculer le taux ${u}.`
        : R`Un capital de ${fmt(C, 0)} € placé à intérêts composés pendant ${dureeTexte(Math.floor(mois / 12), mois % 12)} a une valeur acquise de ${fmt(Vn)} €. La capitalisation est ${UNIT_ADJ_F[u]}. Calculer le taux ${u} de placement.`,
      questions: [{ label: R`Taux ${u} (en %, 3 décimales)`, answer: tt * 100, unit: '%', decimals: 3, hint: R`$t = \left(\frac{V_n}{C}\right)^{\frac{1}{n}} - 1$ avec $n$ en ${UNIT_NOUN[u]}.`, steps }],
    };
  },

  'trouver-n'(r) {
    const uT = pick(r, UNITS);
    const uC = r() < 0.6 ? uT : pick(r, UNITS);
    const t = rate(r, uT);
    const tc = eqRate(t, uT, uC);
    const mode = pick(r, ['double', 'triple', 'cible']);
    let C, Vn, ratioTxt, statementEnd;
    if (mode === 'cible') {
      C = capital(r); Vn = Math.round(C * step(r, 1.2, 2.4, 0.05)); ratioTxt = R`\dfrac{${tex(Vn, 0)}}{${tex(C, 0)}}`;
      statementEnd = R`Au bout de combien de temps un capital de ${fmt(C, 0)} € atteint-il ${fmt(Vn, 0)} € ?`;
    } else {
      C = 1; Vn = mode === 'double' ? 2 : 3; ratioTxt = String(Vn);
      statementEnd = R`Au bout de combien de temps un capital placé ${mode === 'double' ? 'double' : 'triple'}-t-il ?`;
    }
    const ratio = Vn / C;
    const n = Math.log(ratio) / Math.log(1 + tc);
    const steps = [R`Capitalisation ${UNIT_ADJ_F[uC]} ⇒ on cherche $n$ en ${UNIT_NOUN[uC]}.`];
    if (uT !== uC) steps.push(R`Taux ${uC} : $(1 + ${tex(t, 4)})^{${expoTex(uT, uC)}} - 1 \approx ${pc3(tc)}$.`);
    steps.push(R`$(1 + ${tex(tc, 6)})^n = ${ratioTxt}${mode === 'cible' ? ' = ' + tex(ratio, 5) : ''}$`);
    steps.push(R`$n = \dfrac{\ln(${tex(ratio, 5)})}{\ln(${tex(1 + tc, 6)})} \approx ${texf(n)}$ ${UNIT_NOUN[uC]}`);
    if (uC !== 'annuel') steps.push(R`Soit environ ${fmt(n / PER[uC], 2)} ans.`);
    return {
      statement: R`Un placement à intérêts composés rapporte $${pc(t)}$ par ${UNIT_ONE[uT]} ; la capitalisation est ${UNIT_ADJ_F[uC]}. ${statementEnd}`,
      questions: [{ label: R`Durée (en ${UNIT_NOUN[uC]})`, answer: n, unit: UNIT_NOUN[uC], decimals: 2, hint: R`$n = \frac{\ln(V_n/C)}{\ln(1+t)}$, avec un taux ${uC}.`, steps }],
    };
  },

  actualisation(r) {
    const Vn = step(r, 5000, 150000, 1000);
    const u = pick(r, UNITS);
    const t = rate(r, u);
    const mois = dureeMois(r, u, 6);
    const n = mois / (12 / PER[u]);
    const V0 = Vn * P(1 + t, -n);
    return {
      statement: R`Une personne doit recevoir ${fmt(Vn, 0)} € dans ${dureeTexte(Math.floor(mois / 12), mois % 12)}. Calculer la valeur actuelle de cette somme au taux ${u} de $${pc(t)}$ (capitalisation ${UNIT_ADJ_F[u]}).`,
      questions: [{ label: 'Valeur actuelle (en €)', answer: V0, unit: '€', decimals: 2, hint: R`$V_0 = V_n(1+t)^{-n}$`,
        steps: [R`$n = ${mois}$ mois $= ${tex(n, 3)}$ ${UNIT_NOUN[u]}.`, R`$V_0 = ${tex(Vn, 0)} \times (1 + ${tex(t, 4)})^{-${tex(n, 3)}}$`, R`<strong>$V_0 \approx ${texf(V0)}$ €</strong>`] }],
    };
  },

  probleme(r) {
    const kind = pick(r, ['partage', 'deux-valeurs', 'interets']);
    if (kind === 'partage') {
      const total = step(r, 10000, 60000, 1000);
      const a1 = int(r, 4, 12), a2 = a1 + int(r, 1, 5);
      const cible = pick(r, [18, 20, 21, 25]);
      const t = step(r, 3, 9, 0.5) / 100;
      const n1 = cible - a1, n2 = cible - a2, d = n1 - n2;
      const C1 = total / (1 + P(1 + t, d)), C2 = total - C1;
      return {
        statement: R`On partage ${fmt(total, 0)} € entre deux enfants de ${a1} et ${a2} ans. Chaque part est placée à intérêts composés au taux annuel de $${pc(t)}$ pour que chacun reçoive la même somme à ${cible} ans. Calculer la part du plus jeune.`,
        questions: [
          { label: 'Part du plus jeune (en €)', answer: C1, unit: '€', decimals: 2, hint: R`$C_1(1+t)^{${n1}} = C_2(1+t)^{${n2}}$ et $C_1 + C_2 = ${tex(total, 0)}$`,
            steps: [R`Durées : ${n1} ans et ${n2} ans.`, R`$C_1 \times ${tex(1 + t, 3)}^{${n1}} = C_2 \times ${tex(1 + t, 3)}^{${n2}}$ ⇒ $C_2 = ${tex(1 + t, 3)}^{${d}}\,C_1 = ${tex(P(1 + t, d), 6)}\,C_1$`, R`$C_1(1 + ${tex(P(1 + t, d), 6)}) = ${tex(total, 0)}$ ⇒ $C_1 \approx ${texf(C1)}$ €`] },
          { label: "Part de l'aîné (en €)", answer: C2, unit: '€', decimals: 2, steps: [R`$C_2 = ${tex(total, 0)} - ${texf(C1)} \approx ${texf(C2)}$ €`] },
        ],
      };
    }
    if (kind === 'deux-valeurs') {
      const C = step(r, 5000, 80000, 5000), t = step(r, 3, 9, 0.25) / 100;
      const a = int(r, 3, 8), b = a + int(r, 2, 5);
      const Va = Math.round(C * P(1 + t, a) * 100) / 100, Vb = Math.round(C * P(1 + t, b) * 100) / 100;
      const tt = P(Vb / Va, 1 / (b - a)) - 1;
      return {
        statement: R`Un capital placé à intérêts composés (capitalisation annuelle) vaut ${fmt(Va)} € au bout de ${a} ans et ${fmt(Vb)} € au bout de ${b} ans.`,
        questions: [
          { label: 'Taux annuel (en %)', answer: tt * 100, unit: '%', decimals: 2, hint: R`$\frac{V_{${b}}}{V_{${a}}} = (1+t)^{${b - a}}$`,
            steps: [R`$(1+t)^{${b - a}} = \dfrac{${texf(Vb)}}{${texf(Va)}} = ${tex(Vb / Va, 6)}$`, R`$t = ${tex(Vb / Va, 6)}^{\frac{1}{${b - a}}} - 1 \approx ${pc(tt)}$`] },
          { label: 'Capital placé (en €)', answer: Va * P(1 + tt, -a), unit: '€', decimals: 0, rel: 0.001,
            steps: [R`$C = ${texf(Va)} \times ${tex(1 + tt, 5)}^{-${a}} \approx ${texf(Va * P(1 + tt, -a), 0)}$ €`] },
        ],
      };
    }
    const C = capital(r), t = rate(r, 'annuel'), n = int(r, 3, 12);
    const I = C * (P(1 + t, n) - 1);
    return {
      statement: R`Un capital de ${fmt(C, 0)} € est placé ${n} ans à intérêts composés au taux annuel de $${pc(t)}$. Calculer le montant des intérêts.`,
      questions: [{ label: 'Intérêts (en €)', answer: I, unit: '€', decimals: 2, hint: R`$I = V_n - C$`,
        steps: [R`$V_n = ${tex(C, 0)} \times ${tex(1 + t, 4)}^{${n}} \approx ${texf(C + I)}$ €`, R`$I = V_n - C \approx ${texf(I)}$ €`] }],
    };
  },

  'pct-global'(r) {
    const k = int(r, 2, 3);
    const ts = Array.from({ length: k }, () => (r() < 0.6 ? 1 : -1) * step(r, 2, 35, 1) / 100);
    const prod = ts.reduce((a, t) => a * (1 + t), 1);
    const desc = ts.map(t => (t > 0 ? 'une hausse' : 'une baisse') + ' de ' + fmt(Math.abs(t) * 100, 0) + ' %').join(', puis ');
    return {
      statement: R`Un prix subit successivement ${desc}. Calculer le taux de variation global (négatif pour une baisse).`,
      questions: [{ label: 'Taux global (en %)', answer: (prod - 1) * 100, unit: '%', decimals: 2, hint: 'On multiplie les coefficients multiplicateurs, on n\'additionne pas les pourcentages.',
        steps: [R`$t_g = ${ts.map(t => '(' + tex(1 + t, 2) + ')').join(' \\times ')} - 1$`, R`$= ${tex(prod, 6)} - 1 \approx ${texf((prod - 1) * 100)}\,\%$`] }],
    };
  },

  'pct-moyen'(r) {
    const y0 = int(r, 2008, 2018), n = int(r, 3, 9), y1 = y0 + n;
    const P0 = step(r, 800, 20000, 50);
    const P1 = Math.round(P0 * P(1 + (step(r, -4, 7, 0.25) || 1.5) / 100, n));
    const unit = pick(r, ['annuel', 'annuel', 'semestriel', 'mensuel']);
    const k = n * PER[unit];
    const tm = P(P1 / P0, 1 / k) - 1;
    const dec = unit === 'mensuel' ? 3 : 2;
    return {
      statement: R`Le prix d'un produit est passé de ${fmt(P0, 0)} € en ${y0} à ${fmt(P1, 0)} € en ${y1}. Calculer le taux moyen ${unit} sur la période.`,
      questions: [{ label: R`Taux moyen ${unit} (en %, ${dec} décimales)`, answer: tm * 100, unit: '%', decimals: dec, hint: R`De ${y0} à ${y1} il y a ${n} ans, soit ${k} ${UNIT_NOUN[unit]}.`,
        steps: [R`Nombre de périodes : $${y1} - ${y0} = ${n}$ ans $= ${k}$ ${UNIT_NOUN[unit]}.`, R`$t_m = \left(\dfrac{${tex(P1, 0)}}{${tex(P0, 0)}}\right)^{\frac{1}{${k}}} - 1 \approx ${texf(tm * 100, dec)}\,\%$`] }],
    };
  },

  'pct-initial'(r) {
    const ts = [step(r, 3, 30, 1) / 100, (r() < 0.5 ? 1 : -1) * step(r, 3, 25, 1) / 100];
    const P1 = step(r, 500, 9000, 5);
    const prod = (1 + ts[0]) * (1 + ts[1]);
    return {
      statement: R`Après une hausse de ${fmt(ts[0] * 100, 0)} % puis ${ts[1] > 0 ? 'une hausse' : 'une baisse'} de ${fmt(Math.abs(ts[1]) * 100, 0)} %, un prix vaut ${fmt(P1, 0)} €. Quel était le prix initial ?`,
      questions: [{ label: 'Prix initial (en €)', answer: P1 / prod, unit: '€', decimals: 2,
        steps: [R`$P_0 = \dfrac{${tex(P1, 0)}}{${tex(1 + ts[0], 2)} \times ${tex(1 + ts[1], 2)}} = \dfrac{${tex(P1, 0)}}{${tex(prod, 4)}} \approx ${texf(P1 / prod)}$ €`] }],
    };
  },

  suites(r) {
    const kind = pick(r, ['arith-terme', 'arith-somme', 'geo-terme', 'geo-somme', 'geo-nb']);
    if (kind === 'arith-terme') {
      const U1 = int(r, -20, 80), rr = int(r, 2, 15), n = int(r, 15, 120);
      return { statement: R`Suite arithmétique : $U_1 = ${U1}$ et $r = ${rr}$. Calculer $U_{${n}}$.`,
        questions: [{ label: R`$U_{${n}}$`, answer: U1 + (n - 1) * rr, unit: '', decimals: 0, steps: [R`$U_{${n}} = U_1 + (${n} - 1) \times r = ${U1} + ${n - 1} \times ${rr} = ${U1 + (n - 1) * rr}$`] }] };
    }
    if (kind === 'arith-somme') {
      const U1 = int(r, 5, 60), rr = int(r, 2, 9), p = int(r, 1, 12), n = p + int(r, 20, 150);
      const Up = U1 + (p - 1) * rr, Un = U1 + (n - 1) * rr, k = n - p + 1;
      return { statement: R`Suite arithmétique : $U_1 = ${U1}$, $r = ${rr}$. Calculer la somme du ${p}<sup>e</sup> au ${n}<sup>e</sup> terme.`,
        questions: [{ label: 'Somme', answer: k * (Up + Un) / 2, unit: '', decimals: 0, hint: 'Nombre de termes × (premier + dernier) / 2',
          steps: [R`$U_{${p}} = ${Up}$ et $U_{${n}} = ${Un}$`, R`Nombre de termes : $${n} - ${p} + 1 = ${k}$`, R`$S = ${k} \times \dfrac{${Up} + ${Un}}{2} = ${tex(k * (Up + Un) / 2, 1)}$`] }] };
    }
    if (kind === 'geo-terme') {
      const U1 = int(r, 2, 50), q = pick(r, [2, 3, 1.5, 1.1, 1.05]), n = int(r, 5, 15);
      const v = U1 * P(q, n - 1);
      return { statement: R`Suite géométrique : $U_1 = ${U1}$ et $q = ${tex(q)}$. Calculer $U_{${n}}$.`,
        questions: [{ label: R`$U_{${n}}$`, answer: v, unit: '', decimals: 2, steps: [R`$U_{${n}} = ${U1} \times ${tex(q)}^{${n - 1}} \approx ${texf(v)}$`] }] };
    }
    if (kind === 'geo-somme') {
      const U1 = int(r, 2, 500), q = pick(r, [2, 3, 1.5, 1.1, 1.05, 1.02]), n = int(r, 6, 20);
      const S = U1 * (P(q, n) - 1) / (q - 1);
      return { statement: R`Suite géométrique : $U_1 = ${U1}$ et $q = ${tex(q)}$. Calculer la somme des ${n} premiers termes.`,
        questions: [{ label: 'Somme', answer: S, unit: '', decimals: 2, steps: [R`$S = ${U1} \times \dfrac{${tex(q)}^{${n}} - 1}{${tex(q)} - 1} \approx ${texf(S)}$`] }] };
    }
    const U1 = int(r, 2, 20), q = pick(r, [2, 3]), n = int(r, 5, 12);
    const S = U1 * (P(q, n) - 1) / (q - 1);
    return { statement: R`Suite géométrique : $U_1 = ${U1}$, $q = ${q}$. Combien de termes faut-il additionner pour obtenir $S = ${tex(S, 0)}$ ?`,
      questions: [{ label: 'Nombre de termes', answer: n, unit: '', decimals: 0, hint: R`$S = U_1 \frac{q^n - 1}{q - 1}$ puis ln.`,
        steps: [R`$${U1} \times \dfrac{${q}^n - 1}{${q - 1}} = ${tex(S, 0)}$ ⇒ $${q}^n = ${tex(P(q, n), 0)}$`, R`$n = \dfrac{\ln ${tex(P(q, n), 0)}}{\ln ${q}} = ${n}$`] }] };
  },

  'second-degre'(r) {
    let a, x1, x2;
    do { a = pick(r, [1, 2, 3, -1, -2, 4]); x1 = int(r, -9, 9); x2 = int(r, -9, 9); } while (x1 === x2);
    const b = -a * (x1 + x2), c = a * x1 * x2;
    const D = b * b - 4 * a * c;
    const big = Math.max(x1, x2), small = Math.min(x1, x2);
    const poly = `${a === 1 ? '' : a === -1 ? '-' : a}x^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)}`;
    return {
      statement: R`Résoudre $${poly} = 0$.`,
      questions: [
        { label: R`$\Delta$`, answer: D, unit: '', decimals: 0, steps: [R`$a = ${a},\ b = ${b},\ c = ${c}$`, R`$\Delta = (${b})^2 - 4 \times (${a}) \times (${c}) = ${D}$, $\sqrt{\Delta} = ${Math.sqrt(D)}$`] },
        { label: 'Plus grande solution', answer: big, unit: '', decimals: 2, steps: [R`$x = \dfrac{${-b} \pm ${Math.sqrt(D)}}{${2 * a}}$ : les solutions sont $${small}$ et $${big}$.`] },
        { label: 'Plus petite solution', answer: small, unit: '', decimals: 2, steps: [R`Plus petite : $${small}$.`] },
      ],
    };
  },

  systeme(r) {
    const x = int(r, -6, 6), y = int(r, -6, 6);
    let a, b, c, d;
    do { a = int(r, -6, 6); b = int(r, -6, 6); c = int(r, -6, 6); d = int(r, -6, 6); } while (a * d - b * c === 0 || !a || !b || !c || !d);
    const e = a * x + b * y, f = c * x + d * y;
    const co = k => (k === 1 ? '' : k === -1 ? '-' : k);
    const L = (p, q, s) => `${co(p)}x ${q >= 0 ? '+' : '-'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}y = ${s}`;
    return {
      statement: R`Résoudre $\begin{cases} ${L(a, b, e)} \\ ${L(c, d, f)} \end{cases}$`,
      questions: [
        { label: '$x$', answer: x, unit: '', decimals: 2, steps: [R`Pour éliminer $y$ : ligne 1 × $${d}$ et ligne 2 × $${b}$, puis on soustrait.`, R`$(${a * d} - (${b * c}))x = ${e * d} - (${f * b})$ ⇒ $${a * d - b * c}x = ${e * d - f * b}$ ⇒ $x = ${x}$`] },
        { label: '$y$', answer: y, unit: '', decimals: 2, steps: [R`On remplace dans la 1<sup>re</sup> équation : $${a} \times (${x}) + ${b}y = ${e}$ ⇒ $y = ${y}$`] },
      ],
    };
  },

  puissances(r) {
    const k = pick(r, [2, 3, 4, 5, 6, 8]);
    const x = pick(r, [2, 3, 1.5, 4, 1.2]);
    const m = int(r, 2, 7), s = step(r, 100, 9000, 100);
    const rhs = m * P(x, k) - s;
    return {
      statement: R`Résoudre $${m}x^{${k}} - ${tex(s, 0)} = ${tex(rhs, 4)}$ (donner la solution positive).`,
      questions: [{ label: 'x (positif)', answer: x, unit: '', decimals: 2,
        steps: [R`$${m}x^{${k}} = ${tex(rhs + s, 4)}$ ⇒ $x^{${k}} = ${tex(P(x, k), 6)}$`, R`$x = ${tex(P(x, k), 6)}^{\frac{1}{${k}}} = ${tex(x)}$${k % 2 === 0 ? ' (et $-' + tex(x) + '$ car ' + k + ' est pair)' : ''}`] }],
    };
  },
};
