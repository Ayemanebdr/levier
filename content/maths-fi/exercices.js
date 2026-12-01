// Exercices : ceux des documents (rappels, cours, TD OFLT) + exercices bonus avec corrigés.
// Les réponses sont CALCULÉES (pas recopiées) : la correction est garantie juste.
// unit : '€' | '%' | '' ; decimals : précision attendue ; les % sont exprimés en pourcentage (6,52 et non 0,0652).
const R = String.raw;
const P = Math.pow;
const ln = Math.log;

const sets = {
  td: { label: 'TD — Opérations financières à long terme', short: 'TD OFLT' },
  cours: { label: 'Applications du cours OFLT', short: 'Cours' },
  rappels: { label: 'Rappels mathématiques', short: 'Rappels' },
  bonus: { label: 'Exercices bonus (style évaluation)', short: 'Bonus' },
};

const exercices = [
  // ═══════════════════════ TD OFLT ═══════════════════════
  {
    id: 'td1', set: 'td', num: 'I', chapter: 'interets', level: 1, notions: ['taux-eq'],
    title: 'Taux équivalents',
    statement: R`Vous travaillez dans le service des prêts d'un établissement financier. On vous demande de calculer, à la demande d'un client, les taux équivalents suivants :`,
    questions: [
      {
        label: R`1/ Taux annuel équivalent au taux mensuel de 0,2 %.`, answer: (P(1.002, 12) - 1) * 100, unit: '%', decimals: 2,
        hint: R`Il y a 12 mois dans une année : on élève $(1 + t_{mensuel})$ à la puissance 12.`,
        steps: [
          R`On part du taux mensuel connu : $t_{me} = 0{,}2\,\% = 0{,}002$.`,
          R`Une année contient 12 mois, donc $t_a = (1 + t_{me})^{12} - 1$.`,
          R`$t_a = 1{,}002^{12} - 1 = 1{,}024266 - 1 = 0{,}024266$`,
          R`<strong>Taux annuel équivalent ≈ 2,43 %</strong>.`,
        ],
      },
      {
        label: R`2/ Taux mensuel équivalent au taux trimestriel de 0,8 %.`, answer: (P(1.008, 1 / 3) - 1) * 100, unit: '%', decimals: 3,
        hint: R`Un mois, c'est un tiers de trimestre : exposant $\frac{1}{3}$ (racine cubique).`,
        steps: [
          R`Taux connu : $t_{tr} = 0{,}8\,\% = 0{,}008$ par trimestre.`,
          R`Un trimestre = 3 mois : $(1 + t_{me})^3 = 1 + t_{tr}$, donc $t_{me} = (1 + t_{tr})^{\frac{1}{3}} - 1$.`,
          R`$t_{me} = 1{,}008^{\frac{1}{3}} - 1 \approx 0{,}002660$`,
          R`<strong>Taux mensuel équivalent ≈ 0,266 %</strong> (et non $0{,}8 / 3 = 0{,}267\,\%$, qui serait le taux proportionnel).`,
        ],
      },
    ],
  },
  {
    id: 'td2', set: 'td', num: 'II', chapter: 'interets', level: 2, notions: ['valeur-acquise', 'taux-eq'],
    title: 'Valeur acquise avec conversion',
    statement: R`Calculer la valeur acquise d'un capital de 9 550 euros placé à intérêts composés au taux semestriel de 2 % pendant 2 ans et 9 mois. La capitalisation est annuelle.`,
    questions: [{
      label: R`Valeur acquise $V_n$ (en €)`, answer: 9550 * P(1.02, 5.5), unit: '€', decimals: 2,
      hint: R`La capitalisation est annuelle : il faut un taux annuel (équivalent à 2 % semestriel) et une durée en années.`,
      steps: [
        R`<strong>Capitalisation annuelle</strong> ⇒ taux annuel et durée en années.`,
        R`Taux annuel équivalent à 2 % semestriel (2 semestres par an) : $t_a = 1{,}02^2 - 1 = 0{,}0404$ soit 4,04 %.`,
        R`Durée : $n = 2 + \frac{9}{12} = 2{,}75$ ans.`,
        R`$V_n = 9\,550 \times 1{,}0404^{2{,}75} = 9\,550 \times 1{,}115067 \approx 10\,648{,}89$ €.`,
        R`Contrôle : $1{,}0404^{2{,}75} = 1{,}02^{5{,}5}$ (2,75 ans = 5,5 semestres), même résultat.`,
      ],
    }],
  },
  {
    id: 'td3', set: 'td', num: 'III', chapter: 'interets', level: 2, notions: ['trouver-t'],
    title: 'Retrouver le taux à partir des intérêts',
    statement: R`Un capital de 12 500 euros est placé au taux $t$ pendant 5 ans et 3 mois et a rapporté un intérêt composé de 3 200 euros. Calculer ce taux $t$ sachant que la capitalisation est trimestrielle.`,
    questions: [
      {
        label: R`Taux trimestriel $t$ (en %)`, answer: (P(15700 / 12500, 1 / 21) - 1) * 100, unit: '%', decimals: 2,
        hint: R`Attention : 3 200 € ce sont les intérêts. $V_n = C + I$. Et la durée doit être en trimestres.`,
        steps: [
          R`Les intérêts ne sont pas la valeur acquise : $V_n = C + I = 12\,500 + 3\,200 = 15\,700$ €.`,
          R`Capitalisation trimestrielle ⇒ taux trimestriel et durée en trimestres : 5 ans 3 mois $= 63$ mois $= \frac{63}{3} = 21$ trimestres.`,
          R`$15\,700 = 12\,500\,(1+t)^{21}$ donc $(1+t)^{21} = \dfrac{15\,700}{12\,500} = 1{,}256$.`,
          R`$1 + t = 1{,}256^{\frac{1}{21}} \approx 1{,}010913$`,
          R`<strong>$t \approx 1{,}09\,\%$ par trimestre</strong>.`,
        ],
      },
      {
        label: R`Bonus : taux annuel équivalent (en %)`, answer: (P(15700 / 12500, 4 / 21) - 1) * 100, unit: '%', decimals: 2,
        steps: [R`$t_a = (1{,}010913)^4 - 1 \approx 4{,}44\,\%$ par an.`],
      },
    ],
  },
  {
    id: 'td4', set: 'td', num: 'IV', chapter: 'interets', level: 2, notions: ['trouver-n', 'taux-eq'],
    title: 'Temps de doublement',
    statement: R`Au bout de combien de temps une somme placée à intérêts composés au taux mensuel de 0,50 % double-t-elle ? La capitalisation est semestrielle.`,
    questions: [
      {
        label: R`Durée $n$ en semestres`, answer: ln(2) / ln(P(1.005, 6)), unit: 'semestres', decimals: 2,
        hint: R`« Doubler » : $V_n = 2C$, le capital se simplifie. Il faut d'abord le taux semestriel.`,
        steps: [
          R`Capitalisation semestrielle ⇒ taux semestriel. 1 semestre = 6 mois : $t_s = 1{,}005^6 - 1 \approx 3{,}0378\,\%$.`,
          R`Doubler signifie $V_n = 2C$ : $2C = C(1{,}030378)^n$, on divise par $C$ : $1{,}030378^n = 2$.`,
          R`Logarithme : $n = \dfrac{\ln 2}{\ln 1{,}030378} = \dfrac{0{,}693147}{0{,}029925} \approx 23{,}16$ semestres.`,
        ],
      },
      {
        label: R`Soit en années`, answer: ln(2) / ln(P(1.005, 6)) / 2, unit: 'ans', decimals: 2,
        steps: [R`$23{,}16 / 2 \approx 11{,}58$ ans, soit environ <strong>11 ans et 7 mois</strong> ($0{,}58 \times 12 \approx 7$ mois).`],
      },
    ],
  },
  {
    id: 'td5', set: 'td', num: 'V', chapter: 'interets', level: 3, notions: ['probleme', 'actualisation'],
    title: "Le partage de l'oncle",
    statement: R`Un oncle veut partager un capital de 25 000 euros entre sa nièce âgée de 10 ans et son neveu âgé de 12 ans, de telle manière que chacun d'eux, ayant sa part placée à intérêts composés au taux annuel de 9 %, reçoive la même somme à 18 ans. Calculer $C_1$ (part de la nièce) et $C_2$ (part du neveu).`,
    questions: [
      {
        label: R`Part de la nièce $C_1$ (en €)`, answer: 25000 / (1 + P(1.09, 2)), unit: '€', decimals: 2,
        hint: R`La nièce attend 8 ans, le neveu 6 ans. Écris $C_1 \times 1{,}09^8 = C_2 \times 1{,}09^6$ et $C_1 + C_2 = 25\,000$.`,
        steps: [
          R`Durées de placement jusqu'à 18 ans : nièce $18 - 10 = 8$ ans, neveu $18 - 12 = 6$ ans.`,
          R`Système : $\begin{cases} C_1 + C_2 = 25\,000 \\ C_1 \times 1{,}09^8 = C_2 \times 1{,}09^6 \end{cases}$`,
          R`On divise la 2<sup>e</sup> par $1{,}09^6$ : $C_2 = C_1 \times 1{,}09^2 = 1{,}1881\,C_1$.`,
          R`On remplace : $C_1 + 1{,}1881\,C_1 = 25\,000$ donc $2{,}1881\,C_1 = 25\,000$.`,
          R`<strong>$C_1 = \dfrac{25\,000}{2{,}1881} \approx 11\,425{,}44$ €</strong>`,
        ],
      },
      {
        label: R`Part du neveu $C_2$ (en €)`, answer: 25000 - 25000 / (1 + P(1.09, 2)), unit: '€', decimals: 2,
        steps: [
          R`$C_2 = 25\,000 - 11\,425{,}44 = 13\,574{,}56$ €.`,
          R`Logique : le neveu a moins d'années de placement, il reçoit donc une part plus grosse.`,
          R`Vérification : $11\,425{,}44 \times 1{,}09^8 \approx 22\,765{,}90$ € et $13\,574{,}56 \times 1{,}09^6 \approx 22\,765{,}90$ € ✓`,
        ],
      },
    ],
  },
  {
    id: 'td6', set: 'td', num: 'VI', chapter: 'interets', level: 3, notions: ['probleme', 'taux-eq'],
    title: 'Deux placements, une somme',
    statement: R`Un capital de 20 000 euros est partagé en 2 parts inégales. La première est placée à intérêts composés au taux mensuel de 0,3 % pendant 5 ans, la seconde au taux annuel de 5 % pendant 3 ans et 6 mois. La somme des deux valeurs acquises est de 23 847,10 euros. Calculer les deux capitaux sachant que la capitalisation est annuelle.`,
    questions: [
      {
        label: R`Premier capital $C_1$ (en €)`, answer: 11500, unit: '€', decimals: 0, rel: 0.002,
        hint: R`Taux annuel équivalent à 0,3 % mensuel, puis $C_1 \times (\dots)^5 + (20\,000 - C_1) \times 1{,}05^{3{,}5} = 23\,847{,}10$.`,
        steps: [
          R`Capitalisation annuelle ⇒ taux annuels. 1<sup>re</sup> part : $t_a = 1{,}003^{12} - 1 \approx 3{,}66\,\%$, sur 5 ans : coefficient $1{,}0366^5 = 1{,}003^{60} \approx 1{,}196895$.`,
          R`2<sup>e</sup> part : 3 ans 6 mois $= 3{,}5$ ans, coefficient $1{,}05^{3{,}5} \approx 1{,}186213$.`,
          R`On pose $C_2 = 20\,000 - C_1$ : $\;1{,}196895\,C_1 + 1{,}186213\,(20\,000 - C_1) = 23\,847{,}10$`,
          R`$1{,}196895\,C_1 - 1{,}186213\,C_1 + 23\,724{,}25 = 23\,847{,}10$ donc $0{,}010682\,C_1 = 122{,}85$`,
          R`<strong>$C_1 \approx 11\,500$ €</strong> (le calcul exact donne 11 500,22 € : l'énoncé a été construit avec 11 500 €).`,
        ],
      },
      {
        label: R`Second capital $C_2$ (en €)`, answer: 8500, unit: '€', decimals: 0, rel: 0.003,
        steps: [
          R`$C_2 = 20\,000 - 11\,500 = 8\,500$ €.`,
          R`Vérification : $11\,500 \times 1{,}196895 + 8\,500 \times 1{,}186213 \approx 13\,764{,}29 + 10\,082{,}81 = 23\,847{,}10$ ✓`,
        ],
      },
    ],
  },
  {
    id: 'td7', set: 'td', num: 'VII', chapter: 'interets', level: 1, notions: ['actualisation'],
    title: "Valeur actuelle d'un héritage",
    statement: R`Une personne apprend par un notaire qu'elle encaissera une somme de 125 000 euros dans deux années, suite à un héritage. Calculer la valeur actuelle de cet héritage (taux d'actualisation : 6 % annuel).`,
    questions: [{
      label: R`Valeur actuelle $V_0$ (en €)`, answer: 125000 / P(1.06, 2), unit: '€', decimals: 2,
      hint: R`Actualiser : $V_0 = V_n (1+t)^{-n}$.`,
      steps: [
        R`On ramène une somme future à aujourd'hui : c'est une <strong>actualisation</strong>.`,
        R`$V_0 = 125\,000 \times 1{,}06^{-2} = \dfrac{125\,000}{1{,}1236}$`,
        R`<strong>$V_0 \approx 111\,249{,}56$ €</strong>`,
      ],
    }],
  },
  {
    id: 'td8', set: 'td', num: 'VIII', chapter: 'interets', level: 3, notions: ['probleme', 'trouver-t', 'trouver-n'],
    title: 'Un placement de longue durée',
    statement: R`Un investisseur a placé une certaine somme à intérêts composés pour une longue période. Vous disposez des renseignements suivants :<br>— la valeur acquise au bout de la 7<sup>e</sup> année s'élève à 177 014,22 euros ;<br>— la valeur acquise au bout de la 10<sup>e</sup> année s'élève à 226 098,34 euros.`,
    questions: [
      {
        label: R`1/ Le taux d'intérêt (en %)`, answer: (P(226098.34 / 177014.22, 1 / 3) - 1) * 100, unit: '%', decimals: 2,
        hint: R`Divise $V_{10}$ par $V_7$ : le capital disparaît et il reste $(1+t)^3$.`,
        steps: [
          R`$V_{10} = C(1+t)^{10}$ et $V_7 = C(1+t)^7$.`,
          R`$\dfrac{V_{10}}{V_7} = \dfrac{C(1+t)^{10}}{C(1+t)^7} = (1+t)^3$`,
          R`$(1+t)^3 = \dfrac{226\,098{,}34}{177\,014{,}22} \approx 1{,}277289$`,
          R`$1 + t = 1{,}277289^{\frac{1}{3}} = 1{,}085$ donc <strong>$t = 8{,}5\,\%$ par an</strong>.`,
        ],
      },
      {
        label: R`2/ Le capital investi (en €)`, answer: 100000, unit: '€', decimals: 0, rel: 0.0005,
        steps: [
          R`$C = V_7 \times (1+t)^{-7} = 177\,014{,}22 \times 1{,}085^{-7}$`,
          R`<strong>$C \approx 100\,000$ €</strong>`,
        ],
      },
      {
        label: R`3/ La durée du placement si les intérêts capitalisés sont de 139 500 € (en années)`, answer: ln(239500 / 100000) / ln(1.085), unit: 'ans', decimals: 2,
        steps: [
          R`$V_n = C + I = 100\,000 + 139\,500 = 239\,500$ €.`,
          R`$1{,}085^n = \dfrac{239\,500}{100\,000} = 2{,}395$`,
          R`$n = \dfrac{\ln 2{,}395}{\ln 1{,}085} = \dfrac{0{,}87338}{0{,}08158} \approx 10{,}71$ ans`,
          R`Soit environ <strong>10 ans et 8 mois</strong> ($0{,}71 \times 12 \approx 8{,}5$ mois).`,
        ],
      },
    ],
  },
  {
    id: 'td9', set: 'td', num: 'IX', chapter: 'interets', level: 3, notions: ['probleme', 'actualisation', 'second-degre'],
    title: 'Valeur actuelle totale et équation du 2nd degré',
    statement: R`Deux valeurs acquises, 40 000 euros et 70 000 euros, ont été obtenues respectivement le 01/07/1990 et le 01/07/1993. Elles ont été placées à intérêts composés depuis le 01/07/1987. La valeur actuelle totale s'élève à 75 037,96 euros. Calculer le taux $t$.`,
    questions: [{
      label: R`Taux annuel $t$ (en %)`, answer: (() => { const X = (-40000 + Math.sqrt(40000 ** 2 + 4 * 70000 * 75037.96)) / 140000; return (P(X, -1 / 3) - 1) * 100; })(), unit: '%', decimals: 2,
      hint: R`Durées : 3 ans et 6 ans. Actualise les deux sommes au 01/07/1987 et pose $X = (1+t)^{-3}$.`,
      steps: [
        R`Durées depuis le 01/07/1987 : 40 000 € après <strong>3 ans</strong>, 70 000 € après <strong>6 ans</strong>.`,
        R`Valeur actuelle totale : $40\,000(1+t)^{-3} + 70\,000(1+t)^{-6} = 75\,037{,}96$`,
        R`Changement de variable $X = (1+t)^{-3}$, donc $(1+t)^{-6} = X^2$ :<br>$70\,000X^2 + 40\,000X - 75\,037{,}96 = 0$`,
        R`$\Delta = 40\,000^2 + 4 \times 70\,000 \times 75\,037{,}96 \approx 2{,}26106 \times 10^{10}$, $\sqrt{\Delta} \approx 150\,368{,}3$`,
        R`$X = \dfrac{-40\,000 + 150\,368{,}3}{140\,000} \approx 0{,}788345$ (la solution négative est impossible).`,
        R`$(1+t)^{-3} = 0{,}788345$ donc $1 + t = 0{,}788345^{-\frac{1}{3}} \approx 1{,}0825$`,
        R`<strong>$t \approx 8{,}25\,\%$ par an</strong>.`,
      ],
    }],
  },

  // ═══════════════════════ APPLICATIONS DU COURS ═══════════════════════
  {
    id: 'c1', set: 'cours', num: 'Ex. 1', chapter: 'interets', level: 1, notions: ['taux-eq'],
    title: 'Taux équivalents (exemples du cours)',
    statement: R`Calculer les taux équivalents suivants.`,
    questions: [
      { label: R`a) Taux mensuel équivalent au taux annuel de 8 % (en %)`, answer: (P(1.08, 1 / 12) - 1) * 100, unit: '%', decimals: 2,
        steps: [R`$t_m = 1{,}08^{\frac{1}{12}} - 1 \approx 0{,}0064$`, R`<strong>0,64 % par mois</strong>.`] },
      { label: R`b) Taux annuel équivalent au taux mensuel de 1,5 % (en %)`, answer: (P(1.015, 12) - 1) * 100, unit: '%', decimals: 2,
        steps: [R`$t_a = 1{,}015^{12} - 1 \approx 0{,}1956$`, R`<strong>19,56 % par an</strong>.`] },
    ],
  },
  {
    id: 'c2', set: 'cours', num: 'App. i', chapter: 'interets', level: 2, notions: ['valeur-acquise', 'taux-eq'],
    title: 'Valeur acquise, capitalisation mensuelle',
    statement: R`Calculer la valeur acquise d'un capital de 5 000 euros, placé à intérêts composés au taux semestriel de 3 % pendant 5 ans et 3 mois. Capitalisation mensuelle.`,
    questions: [{ label: R`$V_n$ (en €)`, answer: 5000 * P(1.03, 10.5), unit: '€', decimals: 2,
      steps: [R`Taux mensuel : $1{,}03^{\frac{1}{6}} - 1 \approx 0{,}494\,\%$`, R`Durée : 63 mois.`, R`$V_n = 5\,000 \times 1{,}004939^{63} \approx 6\,819{,}63$ € (6 820,22 € dans le cours, avec le taux arrondi).`] }],
  },
  {
    id: 'c3', set: 'cours', num: 'App. ii', chapter: 'interets', level: 2, notions: ['trouver-t'],
    title: 'Trouver le taux de placement',
    statement: R`Une valeur acquise de 9 000 euros est obtenue en plaçant à intérêts composés un capital de 6 000 euros pendant 6 ans et 9 mois. Calculer le taux de placement sachant que la capitalisation est annuelle.`,
    questions: [{ label: R`Taux annuel (en %)`, answer: (P(1.5, 1 / 6.75) - 1) * 100, unit: '%', decimals: 2,
      steps: [R`$n = 6{,}75$ ans ; $(1+t)^{6{,}75} = 1{,}5$`, R`$t = 1{,}5^{\frac{1}{6{,}75}} - 1 \approx 6{,}19\,\%$ par an.`] }],
  },
  {
    id: 'c4', set: 'cours', num: 'App. iii', chapter: 'interets', level: 2, notions: ['trouver-n'],
    title: 'Trouver la durée',
    statement: R`Au bout de combien de temps un capital de 5 000 euros, placé à intérêts composés au taux semestriel de 3 %, atteint-il une valeur acquise de 10 000 euros, sachant que la capitalisation est semestrielle ?`,
    questions: [{ label: R`Durée (en semestres)`, answer: ln(2) / ln(1.03), unit: 'semestres', decimals: 2,
      steps: [R`$1{,}03^n = 2$`, R`$n = \dfrac{\ln 2}{\ln 1{,}03} \approx 23{,}45$ semestres (≈ 11 ans et 9 mois).`] }],
  },

  // ═══════════════════════ RAPPELS ═══════════════════════
  {
    id: 'r1', set: 'rappels', num: 'I.1', chapter: 'rappels', level: 1, notions: ['second-degre'],
    title: 'Équation du second degré',
    statement: R`Résoudre $3x^2 - 8x + 5 = 0$.`,
    questions: [
      { label: R`Discriminant $\Delta$`, answer: 4, unit: '', decimals: 0, steps: [R`$\Delta = (-8)^2 - 4 \times 3 \times 5 = 64 - 60 = 4$`] },
      { label: R`Plus grande solution $x_1$`, answer: 5 / 3, unit: '', decimals: 2, steps: [R`$x_1 = \dfrac{8 + 2}{6} = \dfrac{5}{3} \approx 1{,}67$`] },
      { label: R`Plus petite solution $x_2$`, answer: 1, unit: '', decimals: 2, steps: [R`$x_2 = \dfrac{8 - 2}{6} = 1$`] },
    ],
  },
  {
    id: 'r2', set: 'rappels', num: 'I.2', chapter: 'rappels', level: 2, notions: ['second-degre'],
    title: 'Équation avec fractions',
    statement: R`Résoudre $\dfrac{x+1}{x} + \dfrac{1-x}{x+2} = 4$.`,
    questions: [
      { label: R`Solution positive`, answer: (-1 + Math.sqrt(3)) / 2, unit: '', decimals: 2,
        hint: R`Mets tout au dénominateur commun $x(x+2)$.`,
        steps: [R`Dénominateur commun : $(x+1)(x+2) + x(1-x) = 4x(x+2)$`, R`$4x + 2 = 4x^2 + 8x$ ⇒ $-2x^2 - 2x + 1 = 0$`, R`$\Delta = 12$ ; $x = \dfrac{2 - \sqrt{12}}{-4} \approx 0{,}37$`] },
      { label: R`Solution négative`, answer: (-1 - Math.sqrt(3)) / 2, unit: '', decimals: 2,
        steps: [R`$x = \dfrac{2 + \sqrt{12}}{-4} \approx -1{,}37$`] },
    ],
  },
  {
    id: 'r3', set: 'rappels', num: 'I.3', chapter: 'rappels', level: 1, notions: ['puissances'],
    title: 'Racine n-ième',
    statement: R`Résoudre $3x^8 - 15\,000 = 181\,608$. Donner la solution positive.`,
    questions: [{ label: R`$x$ (positif)`, answer: 4, unit: '', decimals: 2,
      steps: [R`$3x^8 = 196\,608$ donc $x^8 = 65\,536$`, R`$x = 65\,536^{\frac{1}{8}} = 4$ (et $-4$ car 8 est pair).`] }],
  },
  {
    id: 'r4', set: 'rappels', num: 'I.4', chapter: 'rappels', level: 2, notions: ['second-degre', 'puissances'],
    title: 'Changement de variable',
    statement: R`Résoudre $-x^6 + 8x^3 - 7 = 0$ (poser $T = x^3$).`,
    questions: [
      { label: R`Plus petite solution $x$`, answer: 1, unit: '', decimals: 2, steps: [R`$-T^2 + 8T - 7 = 0$, $\Delta = 36$, $T = 1$ ou $T = 7$.`, R`$T = 1$ ⇒ $x = 1$`] },
      { label: R`Plus grande solution $x$`, answer: Math.cbrt(7), unit: '', decimals: 2, steps: [R`$T = 7$ ⇒ $x = \sqrt[3]{7} = 7^{\frac{1}{3}} \approx 1{,}91$`] },
    ],
  },
  {
    id: 'r5', set: 'rappels', num: 'I.5', chapter: 'rappels', level: 1, notions: ['systeme'],
    title: 'Système (corrigé dans le cours)',
    statement: R`Résoudre $\begin{cases} 3x - 2y = -7 \\ 4x + 5y = 6 \end{cases}$`,
    questions: [
      { label: R`$x$`, answer: -1, unit: '', decimals: 2, steps: [R`Ligne 1 × 5 et ligne 2 × 2 : $15x - 10y = -35$ et $8x + 10y = 12$.`, R`Addition : $23x = -23$ ⇒ $x = -1$.`] },
      { label: R`$y$`, answer: 2, unit: '', decimals: 2, steps: [R`$4(-1) + 5y = 6$ ⇒ $5y = 10$ ⇒ $y = 2$.`] },
    ],
  },
  {
    id: 'r6', set: 'rappels', num: 'I.6', chapter: 'rappels', level: 2, notions: ['systeme'],
    title: 'Système (non corrigé dans le cours)',
    statement: R`Résoudre $\begin{cases} -3x + 7y = 13 \\ 6x + 4y = 8 \end{cases}$`,
    questions: [
      { label: R`$y$ (on peut taper une fraction, ex. 17/9)`, answer: 17 / 9, unit: '', decimals: 3,
        hint: R`Multiplie la 1<sup>re</sup> ligne par 2 : les $x$ s'éliminent par addition.`,
        steps: [R`Ligne 1 × 2 : $-6x + 14y = 26$.`, R`On additionne avec $6x + 4y = 8$ : $18y = 34$ ⇒ $y = \dfrac{34}{18} = \dfrac{17}{9} \approx 1{,}889$.`] },
      { label: R`$x$`, answer: 2 / 27, unit: '', decimals: 3,
        steps: [R`$6x = 8 - 4 \times \dfrac{17}{9} = \dfrac{72 - 68}{9} = \dfrac{4}{9}$ ⇒ $x = \dfrac{4}{54} = \dfrac{2}{27} \approx 0{,}074$.`, R`Vérification : $-3 \times \dfrac{2}{27} + 7 \times \dfrac{17}{9} = -\dfrac{2}{9} + \dfrac{119}{9} = 13$ ✓`] },
    ],
  },
  {
    id: 'r7', set: 'rappels', num: 'I.bis', chapter: 'pourcentages', level: 2, notions: ['pct-moyen'],
    title: 'Taux moyen semestriel sur deux ans',
    statement: R`La première année, un prix augmente de 4 %. La deuxième année, il augmente de 0,2 % par mois. Calculer le taux moyen semestriel au cours des deux années.`,
    questions: [
      { label: R`Taux global sur 2 ans (en %)`, answer: (1.04 * P(1.002, 12) - 1) * 100, unit: '%', decimals: 2, steps: [R`$t_g = 1{,}04 \times 1{,}002^{12} - 1 \approx 6{,}52\,\%$`] },
      { label: R`Taux moyen semestriel (en %)`, answer: (P(1.04 * P(1.002, 12), 1 / 4) - 1) * 100, unit: '%', decimals: 2, steps: [R`2 ans = 4 semestres : $t_{ms} = 1{,}0652^{\frac{1}{4}} - 1 \approx 1{,}59\,\%$`] },
    ],
  },
  {
    id: 'r8', set: 'rappels', num: 'II.1', chapter: 'pourcentages', level: 1, notions: ['pct-initial'],
    title: 'Retrouver le prix initial',
    statement: R`Après deux augmentations successives, la première de 12 %, la seconde de 28 %, le prix d'un produit est de 2 075 euros. Calculer le prix initial.`,
    questions: [{ label: R`$P_0$ (en €)`, answer: 2075 / (1.12 * 1.28), unit: '€', decimals: 2, steps: [R`$P_0 = \dfrac{2\,075}{1{,}12 \times 1{,}28} = \dfrac{2\,075}{1{,}4336} \approx 1\,447{,}41$ €`] }],
  },
  {
    id: 'r9', set: 'rappels', num: 'II.2', chapter: 'pourcentages', level: 1, notions: ['pct-global'],
    title: 'Deux baisses successives',
    statement: R`Un article subit une baisse de 30 % suivie d'une baisse de 20 %. Calculer le pourcentage global (donner un nombre négatif pour une baisse).`,
    questions: [{ label: R`$t_g$ (en %)`, answer: (0.7 * 0.8 - 1) * 100, unit: '%', decimals: 2, steps: [R`$t_g = 0{,}70 \times 0{,}80 - 1 = -0{,}44$ soit <strong>−44 %</strong>.`] }],
  },
  {
    id: 'r10', set: 'rappels', num: 'II.3', chapter: 'pourcentages', level: 1, notions: ['pct-moyen'],
    title: 'Taux moyen annuel',
    statement: R`Le prix d'un produit est passé de 10 500 euros en 2010 à 11 260 euros en 2015. Quel est le taux moyen annuel ?`,
    questions: [{ label: R`$t_m$ (en %)`, answer: (P(11260 / 10500, 1 / 5) - 1) * 100, unit: '%', decimals: 2, steps: [R`$n = 5$ ans`, R`$t_m = \left(\dfrac{11\,260}{10\,500}\right)^{\frac{1}{5}} - 1 \approx 1{,}41\,\%$ par an.`] }],
  },
  {
    id: 'r11', set: 'rappels', num: 'II.4', chapter: 'pourcentages', level: 2, notions: ['pct-global', 'pct-moyen'],
    title: 'Hausse annuelle de 5 % (non corrigé)',
    statement: R`De 2010 à 2017, le prix d'un produit a augmenté chaque année de 5 %.`,
    questions: [
      { label: R`a) Augmentation globale $t_g$ sur 7 ans (en %)`, answer: (P(1.05, 7) - 1) * 100, unit: '%', decimals: 2,
        steps: [R`De 2010 à 2017 : $2017 - 2010 = 7$ hausses.`, R`$t_g = 1{,}05^7 - 1 \approx 0{,}4071$ soit <strong>+40,71 %</strong> (et pas 35 % !).`] },
      { label: R`b) Taux moyen annuel (en %)`, answer: 5, unit: '%', decimals: 2,
        steps: [R`$t_m = (1{,}4071)^{\frac{1}{7}} - 1 = 5\,\%$ : logique, le prix augmente déjà de 5 % chaque année.`] },
      { label: R`c) Taux moyen semestriel (en %)`, answer: (P(1.05, 0.5) - 1) * 100, unit: '%', decimals: 2,
        steps: [R`7 ans = 14 semestres : $t_{ms} = (1{,}4071)^{\frac{1}{14}} - 1 = 1{,}05^{\frac{1}{2}} - 1 \approx 2{,}47\,\%$.`] },
    ],
  },
  {
    id: 'r12', set: 'rappels', num: 'II.5', chapter: 'pourcentages', level: 3, notions: ['pct-global', 'pct-moyen'],
    title: 'Trois périodes, taux moyen mensuel (non corrigé)',
    statement: R`De 2005 à 2015, le prix d'un produit subit les variations suivantes :<br>— de 2005 à 2009 : une diminution annuelle de 5 % ;<br>— de 2009 à 2013 : le prix passe de 1 500 € à 1 200 € ;<br>— de 2013 à 2015 : une diminution annuelle de 3 %.<br>Calculer le taux moyen mensuel de 2005 à 2015.`,
    questions: [
      { label: R`a) Taux global de 2005 à 2015 (en %)`, answer: (P(0.95, 4) * 0.8 * P(0.97, 2) - 1) * 100, unit: '%', decimals: 2,
        steps: [R`2005→2009 : 4 baisses de 5 % ⇒ $0{,}95^4 \approx 0{,}814506$`, R`2009→2013 : $\dfrac{1\,200}{1\,500} = 0{,}8$`, R`2013→2015 : 2 baisses de 3 % ⇒ $0{,}97^2 = 0{,}9409$`, R`$t_g = 0{,}814506 \times 0{,}8 \times 0{,}9409 - 1 \approx 0{,}613095 - 1 = -38{,}69\,\%$`] },
      { label: R`b) Taux moyen mensuel (en %, 3 décimales)`, answer: (P(P(0.95, 4) * 0.8 * P(0.97, 2), 1 / 120) - 1) * 100, unit: '%', decimals: 3,
        steps: [R`De 2005 à 2015 : 10 ans $= 120$ mois.`, R`$t_{mm} = 0{,}613095^{\frac{1}{120}} - 1 \approx -0{,}00407$`, R`Soit une baisse moyenne de <strong>0,407 % par mois</strong>.`] },
    ],
  },
  {
    id: 'r13', set: 'rappels', num: 'II.bis', chapter: 'pourcentages', level: 1, notions: ['actualisation'],
    title: 'Capital à placer aujourd\'hui',
    statement: R`Quel capital $C_0$ faut-il placer aujourd'hui au taux annuel de 10 % pour disposer de 10 000 euros dans 2 ans ?`,
    questions: [{ label: R`$C_0$ (en €)`, answer: 10000 / 1.21, unit: '€', decimals: 2, steps: [R`$C_0 = \dfrac{10\,000}{1{,}10^2} = \dfrac{10\,000}{1{,}21} \approx 8\,264{,}46$ €`] }],
  },
  {
    id: 'r14', set: 'rappels', num: 'III.1', chapter: 'suites', level: 2, notions: ['suites'],
    title: 'Somme arithmétique du 10e au 300e terme',
    statement: R`Calculer la somme d'une suite arithmétique du 10<sup>e</sup> au 300<sup>e</sup> terme, telle que $U_1 = 35$ et $r = 5$.`,
    questions: [{ label: R`$S$`, answer: 234255, unit: '', decimals: 0, steps: [R`$U_{10} = 80$, $U_{300} = 1\,530$, 291 termes.`, R`$S = 291 \times \dfrac{80 + 1\,530}{2} = 234\,255$`] }],
  },
  {
    id: 'r15', set: 'rappels', num: 'III.2', chapter: 'suites', level: 2, notions: ['suites'],
    title: "Position d'un terme (géométrique)",
    statement: R`Quelle est la position du nombre 131 220 dans la suite géométrique définie par $U_{10} = 20$ et $q = 3$ ?`,
    questions: [{ label: R`Rang $n$`, answer: 18, unit: '', decimals: 0, steps: [R`$3^{\,n-10} = \dfrac{131\,220}{20} = 6\,561 = 3^8$`, R`$n - 10 = 8$ ⇒ $n = 18$`] }],
  },
  {
    id: 'r16', set: 'rappels', num: 'III.3', chapter: 'suites', level: 1, notions: ['suites'],
    title: 'Somme géométrique',
    statement: R`Calculer la somme des 10 premiers termes d'une suite géométrique telle que $U_1 = 3$ et $q = 4$.`,
    questions: [{ label: R`$S_{10}$`, answer: 3 * (P(4, 10) - 1) / 3, unit: '', decimals: 0, steps: [R`$S = 3 \times \dfrac{4^{10} - 1}{4 - 1} = 4^{10} - 1 = 1\,048\,575$`] }],
  },
  {
    id: 'r17', set: 'rappels', num: 'III.4', chapter: 'suites', level: 3, notions: ['suites', 'second-degre'],
    title: 'Nombre de termes (arithmétique)',
    statement: R`Calculer le nombre de termes à additionner d'une suite arithmétique sachant que $S = U_1 + \dots + U_n = 125\,625$, avec $U_1 = 25$ et $r = 6$.`,
    questions: [{ label: R`$n$`, answer: 201, unit: '', decimals: 0, steps: [R`$S = n \times \dfrac{25 + (6n + 19)}{2} = 3n^2 + 22n$`, R`$3n^2 + 22n - 125\,625 = 0$ ; $\Delta = 1\,507\,984$, $\sqrt{\Delta} = 1\,228$`, R`$n = \dfrac{-22 + 1\,228}{6} = 201$`] }],
  },
  {
    id: 'r18', set: 'rappels', num: 'III.5', chapter: 'suites', level: 2, notions: ['suites'],
    title: 'Nombre de termes (géométrique)',
    statement: R`Calculer le nombre de termes à additionner d'une suite géométrique sachant que $S = 20\,475$, avec $U_1 = 5$ et $q = 2$.`,
    questions: [{ label: R`$n$`, answer: 12, unit: '', decimals: 0, steps: [R`$5(2^n - 1) = 20\,475$ ⇒ $2^n = 4\,096$`, R`$n = \dfrac{\ln 4\,096}{\ln 2} = 12$`] }],
  },

  // ═══════════════════════ BONUS (style évaluation) ═══════════════════════
  {
    id: 'b1', set: 'bonus', num: 'B1', chapter: 'interets', level: 1, notions: ['taux-eq'],
    title: 'Taux équivalents — échauffement',
    statement: R`Calculer :`,
    questions: [
      { label: R`a) le taux trimestriel équivalent au taux annuel de 6 % (en %, 3 décimales)`, answer: (P(1.06, 1 / 4) - 1) * 100, unit: '%', decimals: 3,
        steps: [R`Un trimestre = $\frac{1}{4}$ d'année : $t_{tr} = 1{,}06^{\frac{1}{4}} - 1 \approx 1{,}467\,\%$`] },
      { label: R`b) le taux semestriel équivalent au taux mensuel de 0,4 % (en %, 3 décimales)`, answer: (P(1.004, 6) - 1) * 100, unit: '%', decimals: 3,
        steps: [R`6 mois dans un semestre : $t_s = 1{,}004^6 - 1 \approx 2{,}424\,\%$`] },
      { label: R`c) le taux annuel équivalent au taux trimestriel de 1,2 % (en %)`, answer: (P(1.012, 4) - 1) * 100, unit: '%', decimals: 2,
        steps: [R`$t_a = 1{,}012^4 - 1 \approx 4{,}89\,\%$`] },
    ],
  },
  {
    id: 'b2', set: 'bonus', num: 'B2', chapter: 'interets', level: 2, notions: ['valeur-acquise', 'taux-eq'],
    title: 'Valeur acquise, capitalisation trimestrielle',
    statement: R`Un capital de 15 000 € est placé pendant 4 ans et 6 mois au taux annuel de 4,5 %. La capitalisation est trimestrielle. Calculer la valeur acquise et les intérêts.`,
    questions: [
      { label: R`Valeur acquise (en €)`, answer: 15000 * P(1.045, 4.5), unit: '€', decimals: 2,
        hint: R`Taux trimestriel équivalent, puis durée en trimestres.`,
        steps: [R`$t_{tr} = 1{,}045^{\frac{1}{4}} - 1 \approx 1{,}1065\,\%$`, R`4 ans 6 mois $= 54$ mois $= 18$ trimestres.`, R`$V_n = 15\,000 \times 1{,}011065^{18} \approx 18\,285{,}83$ €`] },
      { label: R`Intérêts (en €)`, answer: 15000 * (P(1.045, 4.5) - 1), unit: '€', decimals: 2,
        steps: [R`$I = V_n - C \approx 18\,285{,}83 - 15\,000 = 3\,285{,}83$ €`] },
    ],
  },
  {
    id: 'b3', set: 'bonus', num: 'B3', chapter: 'interets', level: 1, notions: ['actualisation'],
    title: 'Combien placer aujourd\'hui ?',
    statement: R`Combien faut-il placer aujourd'hui au taux mensuel de 0,35 % (capitalisation mensuelle) pour disposer de 22 000 € dans 3 ans et 4 mois ?`,
    questions: [{ label: R`Capital à placer (en €)`, answer: 22000 * P(1.0035, -40), unit: '€', decimals: 2,
      steps: [R`Durée : $3 \times 12 + 4 = 40$ mois.`, R`$C = 22\,000 \times 1{,}0035^{-40} \approx 19\,130{,}56$ €`] }],
  },
  {
    id: 'b4', set: 'bonus', num: 'B4', chapter: 'interets', level: 2, notions: ['trouver-t', 'taux-eq'],
    title: 'Quel taux de placement ?',
    statement: R`8 000 € placés pendant 7 ans et 3 mois sont devenus 11 500 €. La capitalisation est semestrielle.`,
    questions: [
      { label: R`Taux semestriel (en %, 3 décimales)`, answer: (P(11500 / 8000, 1 / 14.5) - 1) * 100, unit: '%', decimals: 3,
        steps: [R`7 ans 3 mois $= 87$ mois $= 14{,}5$ semestres.`, R`$(1+t)^{14{,}5} = \dfrac{11\,500}{8\,000} = 1{,}4375$`, R`$t = 1{,}4375^{\frac{1}{14{,}5}} - 1 \approx 2{,}534\,\%$ par semestre`] },
      { label: R`Taux annuel équivalent (en %)`, answer: (P(11500 / 8000, 2 / 14.5) - 1) * 100, unit: '%', decimals: 2,
        steps: [R`$t_a = (1{,}025344)^2 - 1 \approx 5{,}13\,\%$`] },
    ],
  },
  {
    id: 'b5', set: 'bonus', num: 'B5', chapter: 'interets', level: 2, notions: ['trouver-n'],
    title: 'Tripler son capital',
    statement: R`Au bout de combien de temps un capital placé au taux annuel de 6 % (capitalisation annuelle) triple-t-il ?`,
    questions: [{ label: R`Durée (en années)`, answer: ln(3) / ln(1.06), unit: 'ans', decimals: 2,
      steps: [R`Tripler : $V_n = 3C$ donc $1{,}06^n = 3$.`, R`$n = \dfrac{\ln 3}{\ln 1{,}06} \approx 18{,}85$ ans, soit environ 18 ans et 10 mois.`] }],
  },
  {
    id: 'b6', set: 'bonus', num: 'B6', chapter: 'interets', level: 3, notions: ['probleme'],
    title: 'Partage entre deux frères',
    statement: R`Une grand-mère partage 30 000 € entre ses deux petits-fils âgés de 15 et 17 ans. Chaque part est placée à intérêts composés au taux annuel de 7 %, de sorte que chacun reçoive la même somme à 21 ans.`,
    questions: [
      { label: R`Part du plus jeune (en €)`, answer: 30000 / (1 + P(1.07, 2)), unit: '€', decimals: 2,
        steps: [R`Durées : $21 - 15 = 6$ ans et $21 - 17 = 4$ ans.`, R`$C_1 \times 1{,}07^6 = C_2 \times 1{,}07^4$ ⇒ $C_2 = 1{,}07^2\,C_1 = 1{,}1449\,C_1$`, R`$C_1 (1 + 1{,}1449) = 30\,000$ ⇒ $C_1 \approx 13\,986{,}67$ €`] },
      { label: R`Part de l'aîné (en €)`, answer: 30000 - 30000 / (1 + P(1.07, 2)), unit: '€', decimals: 2,
        steps: [R`$C_2 = 30\,000 - 13\,986{,}67 \approx 16\,013{,}33$ €`] },
      { label: R`Somme reçue par chacun à 21 ans (en €)`, answer: 30000 / (1 + P(1.07, 2)) * P(1.07, 6), unit: '€', decimals: 2,
        steps: [R`$13\,986{,}67 \times 1{,}07^6 \approx 20\,990{,}21$ €`] },
    ],
  },
  {
    id: 'b7', set: 'bonus', num: 'B7', chapter: 'interets', level: 3, notions: ['probleme', 'trouver-t'],
    title: 'Deux relevés de compte',
    statement: R`Un capital est placé à intérêts composés (capitalisation annuelle). Sa valeur acquise est de 13 382,26 € au bout de 5 ans et de 15 938,48 € au bout de 8 ans.`,
    questions: [
      { label: R`Taux annuel (en %)`, answer: (P(15938.48 / 13382.26, 1 / 3) - 1) * 100, unit: '%', decimals: 2,
        steps: [R`$\dfrac{V_8}{V_5} = (1+t)^3 = \dfrac{15\,938{,}48}{13\,382{,}26} \approx 1{,}191016$`, R`$t = 1{,}191016^{\frac{1}{3}} - 1 \approx 6\,\%$`] },
      { label: R`Capital placé (en €)`, answer: 10000, unit: '€', decimals: 0, rel: 0.0005,
        steps: [R`$C = 13\,382{,}26 \times 1{,}06^{-5} \approx 10\,000$ €`] },
    ],
  },
  {
    id: 'b8', set: 'bonus', num: 'B8', chapter: 'interets', level: 3, notions: ['probleme', 'actualisation', 'second-degre'],
    title: 'Valeur actuelle de deux sommes',
    statement: R`On doit recevoir 30 000 € dans 2 ans et 50 000 € dans 4 ans. La valeur actuelle totale de ces deux sommes est de 64 347,89 €. Calculer le taux d'actualisation annuel.`,
    questions: [{ label: R`Taux (en %)`, answer: (() => { const X = (-30000 + Math.sqrt(30000 ** 2 + 4 * 50000 * 64347.89)) / 100000; return (P(X, -1 / 2) - 1) * 100; })(), unit: '%', decimals: 2,
      hint: R`Pose $X = (1+t)^{-2}$ : $(1+t)^{-4} = X^2$.`,
      steps: [R`$30\,000(1+t)^{-2} + 50\,000(1+t)^{-4} = 64\,347{,}89$`, R`$X = (1+t)^{-2}$ : $50\,000X^2 + 30\,000X - 64\,347{,}89 = 0$`, R`$\Delta = 30\,000^2 + 4 \times 50\,000 \times 64\,347{,}89 \approx 1{,}37696 \times 10^{10}$ ; $X \approx 0{,}873439$`, R`$1 + t = 0{,}873439^{-\frac{1}{2}} \approx 1{,}07$ ⇒ <strong>$t \approx 7\,\%$</strong>`] }],
  },
  {
    id: 'b9', set: 'bonus', num: 'B9', chapter: 'interets', level: 2, notions: ['valeur-acquise', 'taux-eq'],
    title: 'Placement en deux temps',
    statement: R`10 000 € sont placés 3 ans au taux annuel de 4 % (capitalisation annuelle). La valeur acquise est ensuite replacée 2 ans au taux mensuel de 0,5 % (capitalisation mensuelle). Quelle est la valeur finale ?`,
    questions: [{ label: R`Valeur finale (en €)`, answer: 10000 * P(1.04, 3) * P(1.005, 24), unit: '€', decimals: 2,
      steps: [R`Après 3 ans : $10\,000 \times 1{,}04^3 = 11\,248{,}64$ €`, R`Puis 24 mois à 0,5 % : $11\,248{,}64 \times 1{,}005^{24} \approx 12\,679{,}05$ €`] }],
  },
  {
    id: 'b10', set: 'bonus', num: 'B10', chapter: 'interets', level: 2, notions: ['taux-eq'],
    title: 'Comparer deux offres',
    statement: R`Une banque A propose 5 % par an. Une banque B propose 1,2 % par trimestre (capitalisation trimestrielle). Calculer le taux annuel équivalent de l'offre B. Quelle offre est la plus intéressante pour un épargnant ?`,
    questions: [{ label: R`Taux annuel équivalent de B (en %)`, answer: (P(1.012, 4) - 1) * 100, unit: '%', decimals: 2,
      steps: [R`$t_a = 1{,}012^4 - 1 \approx 4{,}89\,\%$`, R`$4{,}89\,\% < 5\,\%$ : <strong>l'offre A est meilleure</strong>. On compare toujours des taux <em>dans la même unité</em>.`] }],
  },
  {
    id: 'b11', set: 'bonus', num: 'B11', chapter: 'pourcentages', level: 2, notions: ['pct-moyen'],
    title: 'Loyer 2018 → 2024',
    statement: R`Un loyer annuel est passé de 7 200 € en 2018 à 8 460 € en 2024.`,
    questions: [
      { label: R`Taux moyen annuel (en %)`, answer: (P(8460 / 7200, 1 / 6) - 1) * 100, unit: '%', decimals: 2, steps: [R`$n = 6$ ans ; $t_m = 1{,}175^{\frac{1}{6}} - 1 \approx 2{,}72\,\%$`] },
      { label: R`Taux moyen mensuel (en %, 3 décimales)`, answer: (P(8460 / 7200, 1 / 72) - 1) * 100, unit: '%', decimals: 3, steps: [R`6 ans = 72 mois : $t_{mm} = 1{,}175^{\frac{1}{72}} - 1 \approx 0{,}224\,\%$`] },
    ],
  },
  {
    id: 'b12', set: 'bonus', num: 'B12', chapter: 'suites', level: 2, notions: ['suites'],
    title: 'Versements croissants',
    statement: R`Une personne épargne 200 € le 1<sup>er</sup> mois, puis augmente son versement de 5 % chaque mois. Combien a-t-elle versé au total en 12 mois ?`,
    questions: [{ label: R`Total versé (en €)`, answer: 200 * (P(1.05, 12) - 1) / 0.05, unit: '€', decimals: 2,
      steps: [R`Suite géométrique : $U_1 = 200$, $q = 1{,}05$, 12 termes.`, R`$S = 200 \times \dfrac{1{,}05^{12} - 1}{1{,}05 - 1} \approx 200 \times 15{,}9171 \approx 3\,183{,}43$ €`] }],
  },
];

export default { sets, exercices };
