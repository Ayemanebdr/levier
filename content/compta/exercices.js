// Exercices de comptabilité : ceux des supports (principes comptables + gestion comptable et financière)
// et des exercices complémentaires. Les réponses sont CALCULÉES dans le code.
// kind: 'compte' → la réponse est un numéro de compte du PCG (comparé chiffre à chiffre).
// Les pertes sont des nombres négatifs (ex. −135 000).
const R = String.raw;
const sum = (...a) => a.reduce((s, x) => s + x, 0);
const r2 = x => Math.round(x * 100) / 100;

const sets = {
  bilan: { label: 'Le bilan', short: 'Bilan' },
  cr: { label: 'Le compte de résultat', short: 'Résultat' },
  synthese: { label: 'Synthèse : bilan et compte de résultat', short: 'Synthèse' },
  comptes: { label: 'Fonctionnement des comptes', short: 'Comptes' },
  tva: { label: 'La TVA', short: 'TVA' },
  amort: { label: 'Amortissements et dépréciations', short: 'Amort.' },
  journal: { label: 'Passer les écritures au journal', short: 'Journal' },
  bonus: { label: 'Exercices bonus (style évaluation)', short: 'Bonus' },
};

// ───────── données
const BI2 = { actif: sum(15000, 900000, 750000, 120000, 150000, 240000), passif: sum(900000, 150000, 960000, 300000) };
const BI3 = { passif: sum(156000, 25200, 60000, 479245), actif: sum(363000, 45000, 93645, 81993, 22275) };
const BI4 = { actif: sum(54000, 9000, 120000, 90000), passif: sum(225000, 60000, 120000) };
const DUR = { cap: sum(300000, 60000, 5000, 500, 12000, 60000, 2500) };
const CR1 = { prod: 270560 + 960, ch: sum(212600, 9200, 40850, 20210, 7206, 9270, 1320, 2980), int: 900, si: 20500, sf: 47200 };
const PEG = { expl: 786000 - sum(430000, 85000 - 98000, 3400, 18600, 22600, 13200, 32000, 15800, 14000), fin: 5730 - 6915 };
const FOU = {
  chExpl: sum(456780, 156876 - 145267, 87600, 23486 - 34156, 234179, 6458, 458934, 213567, 5289),
  prExpl: sum(1567820, 426578 - 435782, 17685), fin: 6532 - 12765, is: 55000,
};
const DUV = { prExpl: 184000 + 210000, chExpl: sum(121000, 700, 36000, 18200, 140000, 14000, 6000), fin: 1000 - 12000, exc: 600 - 1600 };
const REMY = { prod: 891000, fin: 2500 - 7800, ch: sum(561200, 39000 - 35000, 108000, 38000, 21000, 120000, 14000, 2000) };
const MIXA = {
  prExpl: sum(10924, 7752, 2950 - 3100), chExpl: sum(4950, 745 - 923, 2320, 110 - 95, 841, 4330, 960, 438, 1850, 500, 200),
  fin: 201 - 260 - 346, exc: 239 - 277, is: 650,
  actif: sum(200, 1529, 588, 739, 923, 95, 2950, 2186, 212, 55), passifHR: sum(1850, 2560, 1390, 390, 1200, 880),
};
const CART = {
  chExpl: sum(15713, 109855, 9066, 570000, 38493.5 - 20000, 813, 5016.5, 2000, 1000),
  prExpl: sum(860000, 30000 - 67082, 25000), fin: 785 - 1992,
};
const DOMI = { prod: 2000 + 32000 + 4000, ch: sum(7200, 600, 100, 200, 400, 3600, 1500 / 3 + 4000 / 5, 200) };
const THI = { coll: 7500 * 0.2, immo: 800 * 0.2, abs: sum(440, 100, 50, 240, r2(29.9 / 1.2 * 0.2), r2(50 / 1.2 * 0.2)) };
const DUT = { n: r2(40242.72 / 1.2 * 0.2), r: r2(75741 / 1.055 * 0.055), ded: 8407.18 };
const MOU = { a: 56588.74 - 47315, b: 30931.12 - 29318.6 };
const TOU = [[500000, 130000 + 95000, 15000, 0], [350000, 200000 + 120000, 180000, 4380], [400000, 140000 + 85000, 8000, 0]];
const tou = (() => { let credit = 0; return TOU.map(([ca, abs, im, rev]) => { const d = ca * 0.2 + rev - abs * 0.2 - im * 0.2 - credit; credit = d < 0 ? -d : 0; return d; }); })();
const L1 = 12000 * 0.2 * 227 / 365;
const IS = b => 0.15 * Math.min(b, 42500) + 0.25 * Math.max(b - 42500, 0);

const exercices = [
  // ═══════════════════════ BILAN ═══════════════════════
  {
    id: 'bi1', set: 'bilan', num: '1', chapter: 'bilan', level: 1, notions: ['bilan-equilibre'],
    title: 'Établir un bilan simple',
    statement: R`Une entreprise établit son bilan au 31/12/N. Elle possède : du matériel pour 130 000 €, des marchandises pour 84 000 €, des espèces en caisse pour 3 000 €, des créances sur les clients pour 22 000 €. Elle doit : aux fournisseurs 103 000 €, à l'État 72 000 €, à la banque 42 000 €. Le capital est de 20 000 €.`,
    questions: [
      { label: R`1/ Total de l'actif (en €)`, answer: 239000, unit: '€', decimals: 0, hint: 'Additionne tout ce que l’entreprise possède.', steps: [R`Actif immobilisé : matériel 130 000 €.`, R`Actif circulant : marchandises 84 000 + clients 22 000 + caisse 3 000.`, R`Total actif $= 130\,000 + 84\,000 + 22\,000 + 3\,000 = 239\,000$ €.`] },
      { label: R`2/ Total des dettes (en €)`, answer: 217000, unit: '€', decimals: 0, hint: 'Fournisseurs, État, banque.', steps: [R`$103\,000 + 72\,000 + 42\,000 = 217\,000$ €.`] },
      { label: R`3/ Résultat de l'exercice (en €, négatif si perte)`, answer: 2000, unit: '€', decimals: 0, hint: 'Le bilan doit être équilibré : résultat = actif − dettes − capital.', steps: [R`Capitaux propres $= \text{Actif} - \text{Dettes} = 239\,000 - 217\,000 = 22\,000$ €.`, R`Résultat $= 22\,000 - 20\,000 \text{ (capital)} = 2\,000$ €.`, R`<strong>Bénéfice de 2 000 €</strong>, inscrit au passif dans les capitaux propres.`] },
    ],
  },
  {
    id: 'bi2', set: 'bilan', num: '2', chapter: 'bilan', level: 1, notions: ['bilan-equilibre'],
    title: 'Un bilan qui révèle une perte',
    statement: R`Postes du bilan : capital 900 000 € ; banque 15 000 € ; stock de marchandises 900 000 € ; dettes fiscales 150 000 € ; fournisseurs 960 000 € ; matériel 750 000 € ; caisse 120 000 € ; emprunt à un associé 300 000 € ; aménagements 150 000 € ; créances clients 240 000 €.`,
    questions: [
      { label: R`1/ Total de l'actif (en €)`, answer: BI2.actif, unit: '€', decimals: 0, hint: 'Actif : matériel, aménagements, stock, clients, banque, caisse.', steps: [R`Immobilisé : matériel 750 000 + aménagements 150 000 = 900 000 €.`, R`Circulant : stock 900 000 + clients 240 000 + banque 15 000 + caisse 120 000 = 1 275 000 €.`, R`Total $= 2\,175\,000$ €.`] },
      { label: R`2/ Passif hors résultat (en €)`, answer: BI2.passif, unit: '€', decimals: 0, hint: 'Capital + toutes les dettes (l’emprunt à un associé est une dette).', steps: [R`Capital 900 000 + emprunt associé 300 000 + fournisseurs 960 000 + dettes fiscales 150 000 = 2 310 000 €.`] },
      { label: R`3/ Résultat (en €, négatif si perte)`, answer: BI2.actif - BI2.passif, unit: '€', decimals: 0, hint: 'Résultat = actif − passif hors résultat.', steps: [R`$2\,175\,000 - 2\,310\,000 = -135\,000$ €.`, R`<strong>Perte de 135 000 €</strong>. Elle s'inscrit au passif, en négatif, dans les capitaux propres (qui tombent à 765 000 €).`] },
    ],
  },
  {
    id: 'bi3', set: 'bilan', num: '3', chapter: 'bilan', level: 2, notions: ['bilan-equilibre'],
    title: 'Retrouver le stock manquant',
    statement: R`Un bilan au 30 avril comporte : mobilier de bureau 363 000 € ; prêt à un salarié 45 000 € ; capital 156 000 € ; matériel de transport 93 645 € ; bénéfice 25 200 € ; emprunt bancaire 60 000 € ; clients 81 993 € ; caisse 22 275 € ; stock de marchandises : à déterminer ; fournisseurs 479 245 €.`,
    questions: [
      { label: R`1/ Total du passif (en €)`, answer: BI3.passif, unit: '€', decimals: 0, hint: 'Le prêt à un salarié n’est pas au passif !', steps: [R`Capital 156 000 + bénéfice 25 200 + emprunt 60 000 + fournisseurs 479 245 = 720 445 €.`, R`Le <strong>prêt accordé</strong> au salarié est une créance de l'entreprise : actif (immobilisation financière).`] },
      { label: R`2/ Valeur du stock de marchandises (en €)`, answer: BI3.passif - BI3.actif, unit: '€', decimals: 0, hint: 'Total actif = total passif.', steps: [R`Actif connu : $363\,000 + 45\,000 + 93\,645 + 81\,993 + 22\,275 = 605\,913$ €.`, R`Stock $= 720\,445 - 605\,913 = 114\,532$ €.`] },
    ],
  },
  {
    id: 'bi4', set: 'bilan', num: '4', chapter: 'bilan', level: 2, notions: ['bilan-equilibre'],
    title: 'Capitaux propres négatifs',
    statement: R`À la fin d'un exercice : clients 54 000 € ; fournisseurs 225 000 € ; caisse 9 000 € ; marchandises 120 000 € ; prêteur Durand 60 000 € ; capital 120 000 € ; matériel 90 000 €.`,
    questions: [
      { label: R`1/ Résultat de l'exercice (en €, négatif si perte)`, answer: BI4.actif - BI4.passif, unit: '€', decimals: 0, hint: 'Le « prêteur Durand » est une personne qui a prêté de l’argent : c’est une dette.', steps: [R`Actif $= 90\,000 + 120\,000 + 54\,000 + 9\,000 = 273\,000$ €.`, R`Passif hors résultat $= 120\,000 + 60\,000 + 225\,000 = 405\,000$ €.`, R`Résultat $= 273\,000 - 405\,000 = -132\,000$ € : <strong>perte</strong>.`] },
      { label: R`2/ Montant des capitaux propres (en €)`, answer: 120000 + BI4.actif - BI4.passif, unit: '€', decimals: 0, hint: 'Capital + résultat.', steps: [R`$120\,000 - 132\,000 = -12\,000$ €.`, R`Les capitaux propres sont <strong>négatifs</strong> : l'entreprise doit plus qu'elle ne possède. Situation critique : les associés doivent reconstituer les capitaux propres (ou l'entreprise risque la cessation de paiements).`] },
    ],
  },
  {
    id: 'bi5', set: 'bilan', num: '5', chapter: 'bilan', level: 2, notions: ['bilan-equilibre'],
    title: 'M. Durand : un bilan qui évolue',
    statement: R`a) Le 5 mars, M. Durand ouvre un commerce de jouets. Il apporte : un local 300 000 €, un mobilier 60 000 €, 2 ordinateurs 5 000 €, une machine à affranchir 500 €, des aménagements 12 000 €, 60 000 € déposés à la BNP et 2 500 € en caisse.<br>b) Le 8 mars, il reçoit des marchandises pour 30 000 € : il paie 15 000 € par chèque et paiera le reste dans 3 mois.<br>c) Le 10 mars, les ventes réglées en espèces s'élèvent à 5 000 € (marchandises achetées 3 600 €).`,
    questions: [
      { label: R`1/ Capital de l'entreprise (en €)`, answer: DUR.cap, unit: '€', decimals: 0, hint: 'Tout ce qui est apporté constitue le capital.', steps: [R`$300\,000 + 60\,000 + 5\,000 + 500 + 12\,000 + 60\,000 + 2\,500 = 440\,000$ €.`] },
      { label: R`2/ Total du bilan au 8 mars (en €)`, answer: DUR.cap + 15000, unit: '€', decimals: 0, hint: 'Stock +30 000, banque −15 000, dette fournisseur +15 000.', steps: [R`Actif : stock +30 000, banque $60\,000 - 15\,000 = 45\,000$.`, R`Passif : dette fournisseur Alain 15 000 €.`, R`Total $= 440\,000 + 15\,000 = 455\,000$ €. Les ressources ont augmenté d'une ressource <strong>externe</strong> (crédit fournisseur).`] },
      { label: R`3/ Résultat dégagé par la vente du 10 mars (en €)`, answer: 1400, unit: '€', decimals: 0, hint: 'Prix de vente − coût d’achat des marchandises vendues.', steps: [R`Caisse $+5\,000$, stock $-3\,600$ : l'actif augmente de 1 400 €.`, R`Cette augmentation est une ressource <strong>interne</strong> créée par l'activité : un bénéfice de <strong>1 400 €</strong>.`, R`Nouveau total du bilan : $455\,000 + 1\,400 = 456\,400$ €.`] },
    ],
  },
  {
    id: 'dauphin', set: 'bilan', num: 'A', chapter: 'bilan', level: 2, notions: ['bilan-equilibre'],
    title: 'Application du cours : Mme Dauphin',
    statement: R`Reprends les données de l'application du cours (chapitre « Le bilan ») : droit au bail 46 300 € ; caution 3 000 € ; matériel 28 500 € (amorti 17 100) ; agencements 30 000 € (amortis 9 000) ; camionnette 20 500 € (amortie 4 100) ; stocks 3 160 € et 800 € ; clients 3 750 € ; banque 12 200 € ; caisse 990 € ; capital 40 000 € ; réserves 1 000 € et 8 600 € ; bénéfice 10 200 € ; emprunt 29 250 € ; fournisseurs 11 020 € ; organismes sociaux 16 610 € ; TVA 1 880 € ; IS 440 €.`,
    questions: [
      { label: R`1/ Actif immobilisé net (en €)`, answer: 98100, unit: '€', decimals: 0, hint: 'Valeur brute − amortissements pour chaque bien, + droit au bail + caution.', steps: [R`$46\,300 + (28\,500 - 17\,100) + (30\,000 - 9\,000) + (20\,500 - 4\,100) + 3\,000$`, R`$= 46\,300 + 11\,400 + 21\,000 + 16\,400 + 3\,000 = 98\,100$ €.`] },
      { label: R`2/ Capitaux propres (en €)`, answer: 59800, unit: '€', decimals: 0, steps: [R`$40\,000 + 1\,000 + 8\,600 + 10\,200 = 59\,800$ €.`] },
      { label: R`3/ Total du bilan (en €)`, answer: 119000, unit: '€', decimals: 0, steps: [R`Actif circulant : $3\,960 + 3\,750 + 12\,200 + 990 = 20\,900$ €. Actif $= 98\,100 + 20\,900 = 119\,000$ €.`, R`Dettes : $29\,250 + 11\,020 + 16\,610 + 1\,880 + 440 = 59\,200$ €. Passif $= 59\,800 + 59\,200 = 119\,000$ €.`] },
    ],
  },

  // ═══════════════════════ COMPTE DE RÉSULTAT ═══════════════════════
  {
    id: 'cr1', set: 'cr', num: '1', chapter: 'resultat', level: 1, notions: ['variation-stock', 'resultat-cr'],
    title: 'Résultat et variation de stock',
    statement: R`Une entreprise commerciale a réalisé : achats de marchandises 212 600 € ; achats d'emballages 9 200 € ; salaires bruts 40 850 € ; charges sociales 20 210 € ; réparations 7 206 € ; ventes de marchandises 270 560 € ; assurance 9 270 € ; intérêts d'emprunt 900 € ; téléphone 1 320 € ; frais de mission 2 980 € ; frais de transport refacturés aux clients 960 €. Stock initial de marchandises 20 500 €, stock final 47 200 €.`,
    questions: [
      { label: R`1/ Résultat sans tenir compte des stocks (en €)`, answer: CR1.prod - CR1.ch - CR1.int, unit: '€', decimals: 0, hint: 'Produits − charges (le transport refacturé est un produit).', steps: [R`Produits $= 270\,560 + 960 = 271\,520$ €.`, R`Charges $= 212\,600 + 9\,200 + 40\,850 + 20\,210 + 7\,206 + 9\,270 + 1\,320 + 2\,980 + 900 = 304\,536$ €.`, R`Résultat $= 271\,520 - 304\,536 = -33\,016$ €.`] },
      { label: R`2/ Variation du stock de marchandises (en €)`, answer: CR1.si - CR1.sf, unit: '€', decimals: 0, hint: 'Compte 603 : stock initial − stock final.', steps: [R`$20\,500 - 47\,200 = -26\,700$ €.`, R`Négative : le stock a augmenté, une partie des achats n'a pas été consommée.`] },
      { label: R`3/ Résultat définitif (en €)`, answer: CR1.prod - CR1.ch - CR1.int - (CR1.si - CR1.sf), unit: '€', decimals: 0, hint: 'La variation négative diminue les charges.', steps: [R`Charges corrigées $= 304\,536 - 26\,700 = 277\,836$ €.`, R`Résultat $= 271\,520 - 277\,836 = -6\,316$ € : la perte est beaucoup plus faible.`] },
    ],
  },
  {
    id: 'pegase', set: 'cr', num: '2', chapter: 'resultat', level: 2, notions: ['variation-stock', 'resultat-cr'],
    title: 'Société Pégase (sellerie)',
    statement: R`Achats de marchandises 430 000 € ; fournitures de bureau 3 400 € ; chiffre d'affaires 786 000 € ; eau et électricité 18 600 € ; salaires 32 000 € ; charges sociales patronales 15 800 € ; revenus de placements 5 730 € ; intérêts d'emprunt 6 915 € ; télécommunications 22 600 € ; taxes 13 200 € ; dotations aux amortissements 14 000 €. Stock de marchandises : 85 000 € au 1/01, 98 000 € au 31/12.`,
    questions: [
      { label: R`1/ Résultat d'exploitation (en €)`, answer: PEG.expl, unit: '€', decimals: 0, hint: 'Variation = 85 000 − 98 000.', steps: [R`Variation de stock $= 85\,000 - 98\,000 = -13\,000$ €.`, R`Charges d'exploitation $= 430\,000 - 13\,000 + 3\,400 + 18\,600 + 22\,600 + 13\,200 + 32\,000 + 15\,800 + 14\,000 = 536\,600$ €.`, R`Résultat d'exploitation $= 786\,000 - 536\,600 = 249\,400$ €.`] },
      { label: R`2/ Résultat de l'exercice (en €)`, answer: PEG.expl + PEG.fin, unit: '€', decimals: 0, steps: [R`Résultat financier $= 5\,730 - 6\,915 = -1\,185$ €.`, R`Résultat $= 249\,400 - 1\,185 = 248\,215$ €.`] },
    ],
  },
  {
    id: 'fournier', set: 'cr', num: '3', chapter: 'resultat', level: 3, notions: ['variation-stock', 'resultat-cr'],
    title: 'Société Fournier (industrielle)',
    statement: R`Achats de matières premières 456 780 € ; matières consommables 87 600 € ; production vendue 1 567 820 € ; charges externes 234 179 € ; impôts et taxes 6 458 € ; salaires 458 934 € ; charges sociales 213 567 € ; intérêts sur emprunts 12 765 € ; valeur comptable des éléments d'actif cédés 5 289 € ; revenus des VMP 6 532 € ; impôt sur les bénéfices 55 000 € ; produits des cessions 17 685 €.<br>Stocks initiaux / finaux : matières premières 156 876 / 145 267 ; matières consommables 23 486 / 34 156 ; produits finis 435 782 / 426 578.`,
    questions: [
      { label: R`1/ Production stockée (en €)`, answer: 426578 - 435782, unit: '€', decimals: 0, hint: 'Produits finis : stock final − stock initial (compte 713).', steps: [R`$426\,578 - 435\,782 = -9\,204$ € : déstockage, il vient diminuer les produits.`] },
      { label: R`2/ Résultat d'exploitation (en €)`, answer: FOU.prExpl - FOU.chExpl, unit: '€', decimals: 0, hint: 'Depuis 2025, les cessions (757 et 657) sont en exploitation.', steps: [R`Variations (603) : MP $156\,876 - 145\,267 = 11\,609$ ; consommables $23\,486 - 34\,156 = -10\,670$.`, R`Charges d'exploitation $= 456\,780 + 11\,609 + 87\,600 - 10\,670 + 234\,179 + 6\,458 + 458\,934 + 213\,567 + 5\,289 = 1\,463\,746$ €.`, R`Produits d'exploitation $= 1\,567\,820 - 9\,204 + 17\,685 = 1\,576\,301$ €.`, R`Résultat d'exploitation $= 112\,555$ €.`] },
      { label: R`3/ Résultat net (en €)`, answer: FOU.prExpl - FOU.chExpl + FOU.fin - FOU.is, unit: '€', decimals: 0, steps: [R`Résultat financier $= 6\,532 - 12\,765 = -6\,233$ €.`, R`Avant impôt : $112\,555 - 6\,233 = 106\,322$ €.`, R`Net $= 106\,322 - 55\,000 = 51\,322$ €.`, R`Avec l'ancienne présentation (cessions en exceptionnel), le résultat net est identique.`] },
    ],
  },
  {
    id: 'duverger', set: 'cr', num: '4', chapter: 'resultat', level: 2, notions: ['resultat-cr'],
    title: 'Entreprise Duverger : classer les soldes',
    statement: R`Soldes de fin décembre : achats de marchandises 121 000 ; ventes de marchandises 184 000 ; pénalités, amendes fiscales 700 ; revenus des VMP 1 000 ; rémunération du personnel 36 000 ; charges de sécurité sociale 18 200 ; achats de matières premières 140 000 ; ventes de produits finis 210 000 ; taxe professionnelle 14 000 ; intérêts des emprunts 12 000 ; frais postaux et télécommunications 6 000 ; charges exceptionnelles diverses 1 600 ; produits exceptionnels sur opérations de gestion 600.`,
    questions: [
      { label: R`1/ Compte des pénalités et amendes (PCG 2025)`, kind: 'compte', answer: '658', hint: 'Autres charges de gestion courante (classe 65).', steps: [R`Depuis la réforme du PCG, les pénalités sont des charges d'exploitation : compte <strong>658</strong> « Pénalités et autres charges ».`] },
      { label: R`2/ Résultat d'exploitation (en €)`, answer: DUV.prExpl - DUV.chExpl, unit: '€', decimals: 0, steps: [R`Produits $= 184\,000 + 210\,000 = 394\,000$ €.`, R`Charges $= 121\,000 + 140\,000 + 36\,000 + 18\,200 + 14\,000 + 6\,000 + 700 = 335\,900$ €.`, R`Résultat d'exploitation $= 58\,100$ €.`] },
      { label: R`3/ Résultat de l'exercice (en €)`, answer: DUV.prExpl - DUV.chExpl + DUV.fin + DUV.exc, unit: '€', decimals: 0, steps: [R`Financier $= 1\,000 - 12\,000 = -11\,000$. Exceptionnel $= 600 - 1\,600 = -1\,000$.`, R`Résultat $= 58\,100 - 11\,000 - 1\,000 = 46\,100$ € (bénéfice).`, R`Soldes débiteurs : toutes les charges. Soldes créditeurs : les ventes, les revenus des VMP et les produits exceptionnels.`] },
    ],
  },
  {
    id: 'bosco', set: 'cr', num: 'A', chapter: 'resultat', level: 3, notions: ['resultat-cr', 'is-pme'],
    title: 'Application du cours : M. Bosco',
    statement: R`Reprends l'application Bosco (chapitre « Le compte de résultat ») : CA TTC 240 648 € ; achats 130 440 € HT ; stock 18 000 → 20 070 € ; services extérieurs 14 970 € ; impôts 3 090 € ; dotations 7 980 € ; salaire 1 600 €/mois + saisonniers 6 000 € ; charges sociales 8 780 € ; intérêts 680 € et remboursements 8 240 € ; véhicule neuf 25 000 € HT ; ancien repris 5 000 € HT (VNC 4 400 €) ; IS à 15 %.`,
    questions: [
      { label: R`1/ Marge commerciale (en €)`, answer: 240648 / 1.2 - (130440 + 18000 - 20070), unit: '€', decimals: 0, hint: 'CA HT − (achats + SI − SF).', steps: [R`CA HT $= 240\,648 / 1{,}2 = 200\,540$ €.`, R`Coût d'achat des marchandises vendues $= 130\,440 + 18\,000 - 20\,070 = 128\,370$ €.`, R`Marge $= 72\,170$ €.`] },
      { label: R`2/ Résultat avant impôt (en €)`, answer: 12070, unit: '€', decimals: 0, steps: [R`Exploitation : $200\,540 + 5\,000 - 128\,370 - 14\,970 - 3\,090 - 25\,200 - 8\,780 - 7\,980 - 4\,400 = 12\,750$ €.`, R`Financier : $-680$ €. Avant impôt : $12\,070$ €.`] },
      { label: R`3/ Résultat net (en €)`, answer: 12070 - Math.round(12070 * 0.15), unit: '€', decimals: 0, steps: [R`IS $= 12\,070 \times 15\,\% = 1\,810{,}50 \approx 1\,811$ €.`, R`Résultat net $= 10\,259$ €.`] },
    ],
  },

  // ═══════════════════════ SYNTHÈSE ═══════════════════════
  {
    id: 'remy', set: 'synthese', num: '1', chapter: 'resultat', level: 2, notions: ['resultat-cr', 'bilan-equilibre'],
    title: 'Entreprise Rémy',
    statement: R`Éléments au 28/02/N : fonds commercial 150 000 € ; banque (avoir) 32 500 € ; achats de marchandises 561 200 € ; stock initial 39 000 € ; mobilier 14 000 € ; salaires 108 000 € ; créances clients 55 000 € ; fournisseurs 30 000 € ; impôts et taxes 21 000 € ; dettes fiscales 15 000 € ; charges sociales 38 000 € ; prêt 30 000 € ; amendes et pénalités 2 000 € ; capital 200 000 € ; loyer commercial 120 000 € ; emprunt 80 000 € ; stock final 35 000 € ; ventes de marchandises 891 000 € ; intérêts du prêt 2 500 € ; télécommunications 14 000 € ; matériel de bureau 26 000 € ; intérêts de l'emprunt 7 800 €.`,
    questions: [
      { label: R`1/ Résultat de l'exercice (en €)`, answer: REMY.prod + REMY.fin - REMY.ch, unit: '€', decimals: 0, hint: 'Le « prêt » (30 000) est accordé par l’entreprise : ses intérêts sont un produit financier.', steps: [R`Charges d'exploitation $= 561\,200 + (39\,000 - 35\,000) + 108\,000 + 38\,000 + 21\,000 + 120\,000 + 14\,000 + 2\,000 = 868\,200$ €.`, R`Résultat d'exploitation $= 891\,000 - 868\,200 = 22\,800$ €.`, R`Financier : intérêts reçus 2 500 − intérêts payés 7 800 $= -5\,300$ €.`, R`Résultat $= 17\,500$ €.`] },
      { label: R`2/ Total du bilan (en €)`, answer: sum(150000, 14000, 26000, 30000, 35000, 55000, 32500), unit: '€', decimals: 0, hint: 'Le stock au bilan est le stock FINAL.', steps: [R`Actif : fonds 150 000 + mobilier 14 000 + matériel 26 000 + prêt 30 000 + stock final 35 000 + clients 55 000 + banque 32 500 = 342 500 €.`, R`Passif : capital 200 000 + résultat 17 500 + emprunt 80 000 + fournisseurs 30 000 + dettes fiscales 15 000 = 342 500 €. Équilibré.`] },
    ],
  },
  {
    id: 'mixa', set: 'synthese', num: '2', chapter: 'resultat', level: 3, notions: ['resultat-cr', 'bilan-equilibre', 'variation-stock'],
    title: 'Entreprise MIXA',
    statement: R`Soldes : fonds commercial 200 ; capital 1 850 ; constructions 1 529 ; caisse 55 ; achats de marchandises 4 950 ; emprunt 2 560 ; agencements 588 ; VMP 212 ; ventes de marchandises 10 924 ; terrains 739 ; produits exceptionnels sur opérations de gestion 239 ; fournisseurs 1 390 ; achats de matières premières 2 320 ; impôts et taxes 841 ; clients 2 186 ; ventes de produits finis 7 752 ; découvert bancaire 390 ; salaires 4 330 ; dettes envers l'État 1 200 ; locations 960 ; intérêts d'emprunt 260 ; assurance 438 ; charges sociales 1 850 ; URSSAF 880 ; intérêts perçus 201 ; honoraires 500 ; IS 650 ; électricité 200 ; charges exceptionnelles sur opérations de gestion 277 ; perte sur cession de VMP 346.<br>Stocks (1/01 → 31/12) : marchandises 745 → 923 ; matières premières 110 → 95 ; produits finis 3 100 → 2 950.`,
    questions: [
      { label: R`1/ Résultat d'exploitation (en €)`, answer: MIXA.prExpl - MIXA.chExpl, unit: '€', decimals: 0, hint: 'Trois variations : 603 marchandises (745 − 923), 603 MP (110 − 95), 713 produits finis (2 950 − 3 100).', steps: [R`Produits : $10\,924 + 7\,752 + (2\,950 - 3\,100) = 18\,526$ €.`, R`Charges : $4\,950 - 178 + 2\,320 + 15 + 841 + 4\,330 + 1\,850 + 960 + 438 + 500 + 200 = 16\,226$ €.`, R`Résultat d'exploitation $= 2\,300$ €.`] },
      { label: R`2/ Résultat net (en €)`, answer: MIXA.prExpl - MIXA.chExpl + MIXA.fin + MIXA.exc - MIXA.is, unit: '€', decimals: 0, steps: [R`Financier : $201 - 260 - 346 = -405$ € (la perte sur cession de VMP est une charge financière).`, R`Exceptionnel : $239 - 277 = -38$ €.`, R`Net $= 2\,300 - 405 - 38 - 650 = 1\,207$ €.`] },
      { label: R`3/ Total du bilan (en €)`, answer: MIXA.actif, unit: '€', decimals: 0, steps: [R`Actif : $200 + 739 + 1\,529 + 588 + 923 + 95 + 2\,950 + 2\,186 + 212 + 55 = 9\,477$ €.`, R`Passif : $1\,850 + 1\,207 + 2\,560 + 390 + 1\,390 + 1\,200 + 880 = 9\,477$ €. Contrôle réussi : le résultat du bilan est le même que celui du compte de résultat.`] },
    ],
  },
  {
    id: 'cartier', set: 'synthese', num: '3', chapter: 'resultat', level: 3, notions: ['resultat-cr', 'variation-stock'],
    title: 'Entreprise Cartier (compte de résultat)',
    statement: R`Soldes au 31/12/06 avant détermination du résultat : impôts et taxes 15 713 ; capital 250 000 ; réserves 10 000 ; salaires 109 855 ; caisse 3 618,50 ; honoraires de l'expert-comptable 9 066 ; fournisseurs 69 713 ; actions (VMP) 6 011,50 ; achats de matières premières 570 000 ; constructions 113 727,50 ; installations techniques 40 608,50 ; terrains 70 255 ; fonds de commerce 101 363 ; prêt consenti à un salarié 7 500 ; Banque populaire (découvert) 40 000 ; intérêts sur emprunts 1 992 ; BNP (disponible) 16 914,50 ; matériel de bureau 9 467,50 ; personnel, rémunération due 6 151 ; clients 50 783 ; emprunt 10 000 ; personnel intérimaire 813 ; ventes de produits finis 860 000 ; charges sociales à payer 4 773,50 ; amendes fiscales 1 000 ; mobilier 7 572 ; revenus des actions 785 ; TVA à payer 2 429,50 ; réparations et entretien 5 016,50 ; loyer d'un hangar encaissé 25 000 ; eau et électricité 2 000.<br>Stocks initial / final : matières premières 38 493,50 / 20 000 ; produits finis 67 082 / 30 000.`,
    questions: [
      { label: R`1/ Production stockée (en €)`, answer: 30000 - 67082, unit: '€', decimals: 0, steps: [R`$30\,000 - 67\,082 = -37\,082$ € (déstockage de produits finis).`] },
      { label: R`2/ Résultat d'exploitation (en €)`, answer: CART.prExpl - CART.chExpl, unit: '€', decimals: 2, steps: [R`Charges : $570\,000 + (38\,493{,}50 - 20\,000) + 15\,713 + 109\,855 + 9\,066 + 813 + 5\,016{,}50 + 2\,000 + 1\,000 = 731\,957$ €.`, R`Produits : $860\,000 - 37\,082 + 25\,000 = 847\,918$ € (le loyer encaissé est un produit d'exploitation, compte 752).`, R`Résultat d'exploitation $= 115\,961$ €.`] },
      { label: R`3/ Résultat de l'exercice (en €)`, answer: CART.prExpl - CART.chExpl + CART.fin, unit: '€', decimals: 2, steps: [R`Financier $= 785 - 1\,992 = -1\,207$ €.`, R`Résultat $= 114\,754$ €.`, R`<em>Attention</em> : avec les soldes de bilan de l'énoncé, l'actif (477 821) moins le passif (393 067) donne 84 754 €, soit un écart de 30 000 € avec le compte de résultat. Les données de l'énoncé ne sont pas cohérentes (probablement une coquille sur un montant) : signale-le à ta professeure.`] },
    ],
  },

  // ═══════════════════════ FONCTIONNEMENT DES COMPTES ═══════════════════════
  {
    id: 'domi', set: 'comptes', num: 'A', chapter: 'comptes', level: 2, notions: ['solde-compte', 'resultat-cr'],
    title: 'Application du cours : M. Domi, kinésithérapeute',
    statement: R`Premier exercice : apport en banque 5 000 € ; apport d'un ordinateur 1 500 € ; caution 1 800 € ; emprunt 3 000 € ; matériel 4 000 € (payé) ; recettes 2 000 € en espèces et 32 000 € par chèques ; cours facturés à une école 4 000 € (3 500 € reçus) ; loyers 7 200 € ; téléphone 600 € ; timbres 100 € et fournitures 200 € en espèces ; diverses fournitures 400 € par chèque ; prélèvements personnels 24 000 € ; remise d'espèces en banque 1 500 € ; cotisations sociales 3 600 € ; intérêts 200 € et remboursement 900 € ; amortissements linéaires : informatique 3 ans, matériel de kiné 5 ans. Activité non soumise à TVA.`,
    questions: [
      { label: R`1/ Dotations aux amortissements (en €)`, answer: 1500 / 3 + 4000 / 5, unit: '€', decimals: 0, steps: [R`$1\,500 / 3 + 4\,000 / 5 = 500 + 800 = 1\,300$ €.`] },
      { label: R`2/ Résultat de l'exercice (en €)`, answer: DOMI.prod - DOMI.ch, unit: '€', decimals: 0, hint: 'Les prélèvements et le remboursement d’emprunt ne sont pas des charges.', steps: [R`Produits $= 2\,000 + 32\,000 + 4\,000 = 38\,000$ €.`, R`Charges $= 7\,200 + 600 + 100 + 200 + 400 + 3\,600 + 1\,300 + 200 = 13\,600$ €.`, R`Bénéfice $= 24\,400$ €.`] },
      { label: R`3/ Solde du compte 512 Banque (en €)`, answer: 5000 - 1800 + 3000 - 4000 + 32000 + 3500 - 7200 - 600 - 400 - 24000 + 1500 - 3600 - 200 - 900, unit: '€', decimals: 0, hint: 'Débits : 5 000, 3 000, 32 000, 3 500, 1 500.', steps: [R`Débits $= 5\,000 + 3\,000 + 32\,000 + 3\,500 + 1\,500 = 45\,000$ €.`, R`Crédits $= 1\,800 + 4\,000 + 7\,200 + 600 + 400 + 24\,000 + 3\,600 + 200 + 900 = 42\,700$ €.`, R`Solde débiteur $= 2\,300$ €.`] },
      { label: R`4/ Total du bilan (en €)`, answer: 9000, unit: '€', decimals: 0, steps: [R`Actif : informatique $1\,500 - 500$, kiné $4\,000 - 800$, caution 1 800, client école 500, banque 2 300, caisse $2\,000 - 100 - 200 - 1\,500 = 200$ → 9 000 €.`, R`Passif : capitaux propres $6\,500 - 24\,000 + 24\,400 = 6\,900$ + emprunt $3\,000 - 900 = 2\,100$ → 9 000 €.`] },
    ],
  },
  {
    id: 'dupuis', set: 'comptes', num: '1', chapter: 'comptes', level: 2, notions: ['ecriture', 'solde-compte'],
    title: 'Entreprise Dupuis : le premier mois',
    statement: R`Janvier N (comptes à 6 chiffres) : apport en banque 20 000 € ; emprunt 10 000 € ; mobilier 3 000 € et matériel informatique 2 500 € achetés à crédit puis payés ; véhicule 12 000 € à crédit puis payé ; achats de marchandises 18 000 € à crédit ; ventes 20 000 € à crédit, encaissées ; loyer 1 200 € (facture puis paiement) ; ventes 16 000 € à crédit dont 11 000 € encaissés ; entretien 350 € à crédit ; règlement de 18 000 € au fournisseur de marchandises ; taxe d'apprentissage 100 € à payer ; salaire 1 200 € (puis payé) ; électricité 80 € à crédit. (Exercice simplifié, sans TVA.)`,
    questions: [
      { label: R`1/ Compte à débiter pour l'achat du véhicule (6 chiffres acceptés)`, kind: 'compte', answer: '2182', hint: 'Immobilisation corporelle « matériel de transport ».', steps: [R`<strong>218200</strong> Matériel de transport, au débit ; crédit <strong>404000</strong> Fournisseurs d'immobilisations.`] },
      { label: R`2/ Solde du compte 411000 Clients (en €)`, answer: 36000 - 31000, unit: '€', decimals: 0, steps: [R`Débits : $20\,000 + 16\,000 = 36\,000$. Crédits : $20\,000 + 11\,000 = 31\,000$.`, R`Solde débiteur $= 5\,000$ € : il reste 5 000 € à encaisser.`] },
      { label: R`3/ Solde du compte 512000 Banque (en €)`, answer: 61000 - 37900, unit: '€', decimals: 0, steps: [R`Débits : $20\,000 + 10\,000 + 20\,000 + 11\,000 = 61\,000$ €.`, R`Crédits : $5\,500 + 12\,000 + 1\,200 + 18\,000 + 1\,200 = 37\,900$ €.`, R`Solde débiteur $= 23\,100$ €.`] },
      { label: R`4/ Résultat de janvier (en €)`, answer: 36000 - sum(18000, 1200, 350, 80, 100, 1200), unit: '€', decimals: 0, steps: [R`Produits : ventes $20\,000 + 16\,000 = 36\,000$ €.`, R`Charges : $18\,000 + 1\,200 + 350 + 80 + 100 + 1\,200 = 20\,930$ € (sans variation de stock).`, R`Résultat $= 15\,070$ €.`] },
    ],
  },
  {
    id: 'leconte', set: 'comptes', num: '2', chapter: 'comptes', level: 1, notions: ['ecriture'],
    title: 'Entreprise Leconte : balance de novembre',
    statement: R`Au 31/10, la balance par sommes de l'entreprise Leconte totalise 3 237 000 € au débit et au crédit. En novembre : achat de marchandises à crédit 48 000 € ; prélèvement de l'annuité d'emprunt 25 000 € dont 2 000 € d'intérêts ; ventes au comptant par chèque 55 000 € ; entretien payé en espèces 350 € ; virement d'un client 85 000 € ; facture de publicité 5 000 € à 30 jours ; téléphone prélevé 750 € ; ventes à crédit 25 000 € ; transport sur achat payé en espèces 800 € ; prélèvement personnel de M. Leconte par chèque 10 000 €.`,
    questions: [
      { label: R`1/ Compte débité pour les 23 000 € de remboursement`, kind: 'compte', answer: '164', hint: 'Emprunts auprès des établissements de crédit.', steps: [R`Le remboursement diminue la dette : débit <strong>164</strong> (ou 16) Emprunts, 23 000 € ; débit 661 intérêts 2 000 € ; crédit 512 Banque 25 000 €.`] },
      { label: R`2/ Compte débité pour le prélèvement personnel`, kind: 'compte', answer: '108', steps: [R`Débit <strong>108</strong> Compte de l'exploitant, crédit 512 Banque. Ce n'est pas une charge.`] },
      { label: R`3/ Totaux de la balance par sommes au 30/11 (en €)`, answer: 3237000 + 254900, unit: '€', decimals: 0, steps: [R`Opérations du mois : $48\,000 + 25\,000 + 55\,000 + 350 + 85\,000 + 5\,000 + 750 + 25\,000 + 800 + 10\,000 = 254\,900$ €.`, R`Totaux $= 3\,237\,000 + 254\,900 = 3\,491\,900$ € au débit comme au crédit.`] },
      { label: R`4/ Passe l'écriture du prélèvement de l'annuité d'emprunt (25 000 € dont 2 000 € d'intérêts)`, kind: 'ecriture', date: 'Novembre N', libelle: 'Annuité d’emprunt', lines: [['164', 23000, 0], ['661', 2000, 0], ['512', 0, 25000]], hint: 'Trois lignes : la part de capital diminue la dette, les intérêts sont une charge, la banque paie le tout.', steps: [R`Le capital remboursé ($25\,000 - 2\,000 = 23\,000$ €) <strong>diminue la dette</strong> : débit 164 Emprunts.`, R`Les intérêts (2 000 €) sont une <strong>charge financière</strong> : débit 661.`, R`La banque paie l'annuité entière : crédit 512 pour 25 000 €. Contrôle : $23\,000 + 2\,000 = 25\,000$.`] },
      { label: R`5/ Passe l'écriture de l'achat de marchandises à crédit (48 000 €, sans TVA dans cet exercice)`, kind: 'ecriture', date: 'Novembre N', libelle: 'Achat de marchandises', lines: [['607', 48000, 0], ['401', 0, 48000]], steps: [R`La charge augmente : débit <strong>607</strong> Achats de marchandises.`, R`On doit de l'argent au fournisseur : crédit <strong>401</strong> Fournisseurs.`] },
    ],
  },

  // ═══════════════════════ TVA ═══════════════════════
  {
    id: 'thierry', set: 'tva', num: 'A', chapter: 'tva', level: 3, notions: ['tva-decaisser'],
    title: 'Application du cours : Mlle Thierry',
    statement: R`Juin : ventes France 7 500 € HT (à 30 jours) ; ventes en Italie 2 000 € HT (comptant) ; perles 2 200 € HT ; loyer réglé 600 € TTC ; timbres 50 € ; ordinateur 800 € HT ; réparation de la camionnette 750 € HT dont un tiers payé ; pierres 1 200 € HT + transport 100 € HT (à 30 jours) ; téléphone prélevé 29,90 € TTC ; gazole de la camionnette 50 € TTC ; hôtel 40 € pour une visite chez un fournisseur. Taux 20 %.`,
    questions: [
      { label: R`1/ TVA collectée (en €)`, answer: THI.coll, unit: '€', decimals: 0, hint: 'Les ventes en Italie ne sont pas soumises à la TVA française.', steps: [R`$7\,500 \times 20\,\% = 1\,500$ €.`] },
      { label: R`2/ TVA déductible sur ABS (en €)`, answer: THI.abs, unit: '€', decimals: 2, hint: 'Services : TVA déductible seulement sur la part payée. Hôtel exclu.', steps: [R`Perles 440 + loyer $600/1{,}2 \times 0{,}2 = 100$ + réparation (1/3 payé) 50 + pierres 240.`, R`Téléphone $29{,}90 / 1{,}2 \times 0{,}2 = 4{,}98$ ; gazole (utilitaire) $50 / 1{,}2 \times 0{,}2 = 8{,}33$.`, R`Exclus : timbres (hors champ), transport non payé, hôtel. Total <strong>843,31 €</strong>.`] },
      { label: R`3/ TVA à décaisser (en €, arrondie)`, answer: Math.round(THI.coll - THI.immo - THI.abs), unit: '€', decimals: 0, steps: [R`TVA sur immobilisation : ordinateur $800 \times 20\,\% = 160$ €.`, R`$1\,500 - 160 - 843{,}31 = 496{,}69 \approx 497$ €.`] },
    ],
  },
  {
    id: 'treny', set: 'tva', num: '1', chapter: 'tva', level: 1, notions: ['tva-ht-ttc'],
    title: 'Treny : retrouver les montants HT',
    statement: R`Les factures de l'entreprise Treny sont données TTC, au taux normal de 20 %. Retrouve les montants HT.`,
    questions: [14200, 2990, 65780, 143.52, 7176].map((x, i) => ({
      label: R`${i + 1}/ ${x.toLocaleString('fr-FR').replace(/ /g, ' ')} € TTC → montant HT (en €)`, answer: x / 1.2, unit: '€', decimals: 2,
      hint: i ? 'HT = TTC / 1,20' : 'On divise par 1,20 (et non : TTC − 20 %).',
      steps: [R`$\text{HT} = ${String(x).replace('.', '{,}')} / 1{,}20 = ${(x / 1.2).toFixed(2).replace('.', '{,}')}$ €.`, R`TVA $= ${String(x).replace('.', '{,}')} - ${(x / 1.2).toFixed(2).replace('.', '{,}')} = ${(x - x / 1.2).toFixed(2).replace('.', '{,}')}$ €.`],
    })),
  },
  {
    id: 'dutoit', set: 'tva', num: '2', chapter: 'tva', level: 2, notions: ['tva-ht-ttc', 'tva-decaisser'],
    title: 'Dutoit : TVA collectée à partir du TTC',
    statement: R`Chiffre d'affaires TTC de juin : ventes au taux normal (20 %) 40 242,72 € ; ventes au taux réduit (5,5 %) 75 741,00 €. TVA déductible de juin : 8 407,18 €.`,
    questions: [
      { label: R`1/ TVA collectée en juin (en €)`, answer: DUT.n + DUT.r, unit: '€', decimals: 2, hint: 'TVA = TTC × t / (1 + t), pour chaque taux.', steps: [R`Taux normal : $40\,242{,}72 \times \frac{0{,}20}{1{,}20} = 6\,707{,}12$ €.`, R`Taux réduit : $75\,741 \times \frac{0{,}055}{1{,}055} = 3\,948{,}58$ €.`, R`Total : <strong>10 655,70 €</strong>.`] },
      { label: R`2/ TVA à décaisser en juillet (en €)`, answer: DUT.n + DUT.r - DUT.ded, unit: '€', decimals: 2, steps: [R`$10\,655{,}70 - 8\,407{,}18 = 2\,248{,}52$ €.`, R`L'énoncé d'origine date de l'époque du taux normal à 19,6 % : avec ce taux on trouverait 2 136,36 €. La méthode est la même.`] },
    ],
  },
  {
    id: 'mougin', set: 'tva', num: '3', chapter: 'tva', level: 2, notions: ['tva-decaisser'],
    title: 'Mougin : retrouver les taux',
    statement: R`Mougin vend deux articles. En mai : article A, 56 588,74 € TTC pour 47 315,00 € HT ; article B, 30 931,12 € TTC pour 29 318,60 € HT. TVA déductible : 2 019 € sur immobilisations et 7 182,45 € sur autres biens et services.`,
    questions: [
      { label: R`1/ Taux de TVA de l'article A (en %)`, answer: (56588.74 / 47315 - 1) * 100, unit: '%', decimals: 1, hint: 't = TTC / HT − 1', steps: [R`$56\,588{,}74 / 47\,315 = 1{,}196$ → $t = 19{,}6\,\%$ (l'ancien taux normal, aujourd'hui 20 %).`] },
      { label: R`2/ Taux de TVA de l'article B (en %)`, answer: (30931.12 / 29318.6 - 1) * 100, unit: '%', decimals: 1, steps: [R`$30\,931{,}12 / 29\,318{,}60 = 1{,}055$ → $t = 5{,}5\,\%$.`] },
      { label: R`3/ TVA à décaisser en juin (en €)`, answer: MOU.a + MOU.b - 2019 - 7182.45, unit: '€', decimals: 2, steps: [R`Collectée : $(56\,588{,}74 - 47\,315) + (30\,931{,}12 - 29\,318{,}60) = 9\,273{,}74 + 1\,612{,}52 = 10\,886{,}26$ €.`, R`À décaisser $= 10\,886{,}26 - 2\,019 - 7\,182{,}45 = 1\,684{,}81$ €.`] },
    ],
  },
  {
    id: 'ambroise', set: 'tva', num: '4', chapter: 'tva', level: 2, notions: ['tva-decaisser', 'ecriture'],
    title: 'Établissements Ambroise : comptes de TVA',
    statement: R`Report au 1/01 : compte 44551 créditeur de 440,00 € (TVA de décembre). Janvier : matériel de bureau 2 392,00 € (dont TVA 392,00) ; marchandises 2 033,20 € (dont TVA 333,20) ; ventes 6 530,16 € (dont TVA 1 070,16). La TVA de décembre est payée le 24 janvier par chèque.`,
    questions: [
      { label: R`1/ Compte débité de 392 € à l'achat du matériel`, kind: 'compte', answer: '44562', steps: [R`TVA sur une immobilisation : <strong>44562</strong>.`] },
      { label: R`2/ TVA à décaisser au titre de janvier (en €)`, answer: 1070.16 - 392 - 333.2, unit: '€', decimals: 2, steps: [R`$1\,070{,}16 - 392{,}00 - 333{,}20 = 344{,}96$ €.`, R`Écriture de fin janvier : débit 44571 1 070,16 ; crédit 44562 392,00, 44566 333,20 et 44551 344,96.`] },
      { label: R`3/ Compte débité lors du paiement du 24 janvier`, kind: 'compte', answer: '44551', steps: [R`Débit <strong>44551</strong> TVA à décaisser 440 € / crédit 512 Banque 440 €. Le compte 44551 est soldé puis repart avec 344,96 € pour janvier.`] },
      { label: R`4/ Passe l'écriture de liquidation de la TVA de janvier (fin janvier)`, kind: 'ecriture', date: '31/01/N', libelle: 'TVA à décaisser de janvier', lines: [['44571', 1070.16, 0], ['44562', 0, 392], ['44566', 0, 333.2], ['44551', 0, 344.96]], hint: 'On solde la TVA collectée (débit) et les deux TVA déductibles (crédit) ; la différence va au 44551.', steps: [R`On <strong>solde</strong> la TVA collectée (créditrice pendant le mois) en la débitant : 44571, 1 070,16 €.`, R`On solde les TVA déductibles (débitrices) en les créditant : 44562 pour 392,00 € et 44566 pour 333,20 €.`, R`La différence est la dette envers l'État : crédit <strong>44551</strong> TVA à décaisser, $1\,070{,}16 - 392 - 333{,}20 = 344{,}96$ €.`] },
      { label: R`5/ Passe l'écriture du paiement du 24 janvier (TVA de décembre)`, kind: 'ecriture', date: '24/01/N', libelle: 'Paiement TVA de décembre', lines: [['44551', 440, 0], ['512', 0, 440]], steps: [R`La dette envers l'État disparaît : débit 44551, 440 €.`, R`La banque diminue : crédit 512, 440 €.`] },
    ],
  },
  {
    id: 'tournier', set: 'tva', num: '5', chapter: 'tva', level: 3, notions: ['tva-decaisser'],
    title: 'SARL Tournier : un crédit de TVA',
    statement: R`Taux normal (20 %) sur tout. Données HT : octobre — CA 500 000, achats 130 000, charges externes 95 000, immobilisations 15 000 ; novembre — CA 350 000, achats 200 000, charges externes 120 000, immobilisations 180 000, plus 4 380 € de TVA à reverser sur la cession d'une immobilisation ; décembre — CA 400 000, achats 140 000, charges externes 85 000, immobilisations 8 000. On considère toute la TVA déductible dans le mois.`,
    questions: [
      { label: R`1/ TVA à décaisser d'octobre (en €)`, answer: tou[0], unit: '€', decimals: 0, steps: [R`Collectée $100\,000$ ; déductible ABS $(130\,000 + 95\,000) \times 20\,\% = 45\,000$ ; immobilisations $3\,000$.`, R`À décaisser $= 100\,000 - 45\,000 - 3\,000 = 52\,000$ €.`] },
      { label: R`2/ Crédit de TVA de novembre (en €, positif)`, answer: -tou[1], unit: '€', decimals: 0, hint: 'Les gros investissements de novembre font passer la déductible au-dessus de la collectée.', steps: [R`Collectée $70\,000 + 4\,380 = 74\,380$ € ; déductible $64\,000 + 36\,000 = 100\,000$ €.`, R`$74\,380 - 100\,000 = -25\,620$ € : <strong>crédit de TVA de 25 620 €</strong> (compte 44567), reporté sur décembre.`] },
      { label: R`3/ TVA à décaisser de décembre (en €)`, answer: tou[2], unit: '€', decimals: 0, steps: [R`Collectée $80\,000$ ; déductible $45\,000 + 1\,600 = 46\,600$ ; crédit reporté $25\,620$.`, R`$80\,000 - 46\,600 - 25\,620 = 7\,780$ €.`] },
    ],
  },

  // ═══════════════════════ AMORTISSEMENTS & DÉPRÉCIATIONS ═══════════════════════
  {
    id: 'am1', set: 'amort', num: '1', chapter: 'amortissements', level: 2, notions: ['amort-lineaire'],
    title: 'Linéaire avec prorata en jours',
    statement: R`Un matériel de 12 000 € HT est mis en service le 19 mai N. Durée d'utilisation : 5 ans, amortissement linéaire, exercice civil, année de 365 jours.`,
    questions: [
      { label: R`1/ Dotation de l'exercice N (en €)`, answer: L1, unit: '€', decimals: 2, hint: 'Du 19 mai au 31 décembre inclus : 227 jours.', steps: [R`Annuité pleine $= 12\,000 \times 20\,\% = 2\,400$ €.`, R`$2\,400 \times \frac{227}{365} = 1\,492{,}60$ €.`] },
      { label: R`2/ VNC au 31/12/N+1 (en €)`, answer: 12000 - L1 - 2400, unit: '€', decimals: 2, steps: [R`Cumul $= 1\,492{,}60 + 2\,400 = 3\,892{,}60$ €.`, R`VNC $= 12\,000 - 3\,892{,}60 = 8\,107{,}40$ €.`] },
      { label: R`3/ Dernière annuité, en N+5 (en €)`, answer: 2400 - L1, unit: '€', decimals: 2, steps: [R`$2\,400 - 1\,492{,}60 = 907{,}40$ €.`] },
    ],
  },
  {
    id: 'am2', set: 'amort', num: '2', chapter: 'amortissements', level: 3, notions: ['amort-degressif'],
    title: 'Dégressif et basculement',
    statement: R`Un bien neuf de 12 000 € HT est acquis et mis en service en mai N. Durée : 5 ans, amortissement dégressif.`,
    questions: [
      { label: R`1/ Taux dégressif (en %)`, answer: 35, unit: '%', decimals: 1, steps: [R`Linéaire 20 % × coefficient 1,75 (durée 5 ans) = 35 %.`] },
      { label: R`2/ Dotation N (en €)`, answer: 2800, unit: '€', decimals: 2, hint: 'Prorata en mois à partir du 1er jour du mois d’acquisition.', steps: [R`$12\,000 \times 35\,\% \times \frac{8}{12} = 2\,800$ €.`] },
      { label: R`3/ Dotation N+2 (en €)`, answer: (12000 - 2800) * 0.65 * 0.35, unit: '€', decimals: 2, steps: [R`N+1 : $9\,200 \times 35\,\% = 3\,220$ €, VNC 5 980 €.`, R`N+2 : $5\,980 \times 35\,\% = 2\,093$ € (supérieur au linéaire $5\,980 / 3 = 1\,993{,}33$).`] },
      { label: R`4/ Dotation N+3 (en €)`, answer: 1943.5, unit: '€', decimals: 2, steps: [R`VNC début N+3 $= 5\,980 - 2\,093 = 3\,887$ €.`, R`Dégressif $1\,360{,}45$ &lt; linéaire $3\,887 / 2 = 1\,943{,}50$ : on bascule en linéaire.`] },
    ],
  },
  {
    id: 'am3', set: 'amort', num: '3', chapter: 'amortissements', level: 1, notions: ['amort-uo', 'ecriture'],
    title: "Unités d'œuvre et écriture",
    statement: R`Un moule de 200 000 € HT est prévu pour produire 800 000 pièces. En N, l'entreprise produit 150 000 pièces.`,
    questions: [
      { label: R`1/ Dotation N (en €)`, answer: 200000 * 150000 / 800000, unit: '€', decimals: 0, steps: [R`$200\,000 / 800\,000 = 0{,}25$ € par pièce.`, R`$150\,000 \times 0{,}25 = 37\,500$ €.`] },
      { label: R`2/ Compte débité pour la dotation`, kind: 'compte', answer: '6811', steps: [R`<strong>6811</strong> Dotations aux amortissements sur immobilisations incorporelles et corporelles.`] },
      { label: R`3/ Compte crédité (moule = outillage industriel)`, kind: 'compte', answer: '2815', hint: 'L’outillage est en 2155 ; son amortissement prend un 8 en 2e position.', steps: [R`<strong>2815</strong> (28155) Amortissements des installations, matériel et outillage industriels.`] },
      { label: R`4/ Passe l'écriture complète de la dotation N`, kind: 'ecriture', date: '31/12/N', libelle: 'Dotation aux amortissements du moule', lines: [['6811', 37500, 0], [['2815', '28154'], 0, 37500]], steps: [R`Charge calculée de l'exercice : débit <strong>6811</strong>, 37 500 €.`, R`On ne touche pas au compte 2155 (le moule reste à son coût d'achat) : on crédite le compte d'amortissement <strong>2815</strong>, qui viendra en déduction à l'actif.`] },
    ],
  },
  {
    id: 'perrier', set: 'amort', num: 'A', chapter: 'depreciations', level: 3, notions: ['depreciation-creance', 'ecriture'],
    title: 'Application du cours : Perrier et Maillard',
    statement: R`Le 15 mai N, Perrier facture 3 000 € TTC (2 500 € HT + 500 € de TVA) à Maillard. Le 15 décembre, le liquidateur de Maillard annonce qu'il ne pourra pas payer plus de 30 %. Le 23 juin N+1, Perrier reçoit 960 € pour solde de tout compte.`,
    questions: [
      { label: R`1/ Compte où l'on isole la créance au 31.12.N`, kind: 'compte', answer: '416', steps: [R`<strong>416</strong> Clients douteux ou litigieux, pour 3 000 € TTC (crédit 411).`] },
      { label: R`2/ Dépréciation au 31.12.N (en €)`, answer: 2500 * 0.7, unit: '€', decimals: 0, hint: 'Sur le HT, et la perte probable est de 70 %.', steps: [R`$2\,500 \times 70\,\% = 1\,750$ € : débit 68174, crédit 491.`] },
      { label: R`3/ Perte définitive HT au 23.06.N+1 (en €)`, answer: 2040 / 1.2, unit: '€', decimals: 0, steps: [R`Impayé TTC $= 3\,000 - 960 = 2\,040$ €.`, R`HT $= 2\,040 / 1{,}20 = 1\,700$ € → compte 654. TVA collectée récupérée : 340 €.`] },
      { label: R`4/ Compte crédité pour la reprise au 31.12.N+1`, kind: 'compte', answer: '78174', steps: [R`Débit 491 / crédit <strong>78174</strong> Reprises sur dépréciations des créances, 1 750 €.`] },
      { label: R`5/ Passe l'écriture de dépréciation au 31.12.N`, kind: 'ecriture', date: '31.12.N', libelle: 'Dépréciation de la créance Maillard', lines: [['68174', 1750, 0], ['491', 0, 1750]], steps: [R`Charge calculée : débit <strong>68174</strong> Dotations aux dépréciations des créances, 1 750 €.`, R`La créance n'est pas diminuée directement : crédit <strong>491</strong> Dépréciations des comptes de clients.`] },
      { label: R`6/ Passe l'écriture du règlement pour solde du 23.06.N+1`, kind: 'ecriture', date: '23.06.N+1', libelle: 'Règlement Maillard pour solde', lines: [['512', 960, 0], ['654', 1700, 0], ['44571', 340, 0], ['416', 0, 3000]], hint: 'On solde toute la créance (3 000 € TTC) : ce qu’on encaisse, la perte HT et la TVA qu’on récupère.', steps: [R`La banque reçoit 960 € : débit 512.`, R`La perte définitive est HT : $2\,040 / 1{,}2 = 1\,700$ € au débit de <strong>654</strong> Pertes sur créances irrécouvrables.`, R`La TVA collectée sur la part perdue est récupérée : débit 44571, 340 €.`, R`On solde le client douteux : crédit 416 pour 3 000 €. Contrôle : $960 + 1\,700 + 340 = 3\,000$.`] },
    ],
  },
  {
    id: 'dep2', set: 'amort', num: '4', chapter: 'depreciations', level: 2, notions: ['depreciation-creance'],
    title: 'Ajuster des dépréciations existantes',
    statement: R`Au 31/12/N, le client Lucas doit 4 800 € TTC (TVA 20 %) ; il était déjà déprécié de 1 200 € fin N−1. On estime désormais la perte probable à 60 %. Le client Morel (2 400 € TTC), déprécié de 800 €, a réglé intégralement en N.`,
    questions: [
      { label: R`1/ Dépréciation nécessaire pour Lucas au 31/12/N (en €)`, answer: 4800 / 1.2 * 0.6, unit: '€', decimals: 0, steps: [R`HT $= 4\,800 / 1{,}2 = 4\,000$ €. Dépréciation $= 4\,000 \times 60\,\% = 2\,400$ €.`] },
      { label: R`2/ Dotation complémentaire pour Lucas (en €)`, answer: 4800 / 1.2 * 0.6 - 1200, unit: '€', decimals: 0, steps: [R`$2\,400 - 1\,200 = 1\,200$ € : débit 68174, crédit 491.`] },
      { label: R`3/ Reprise pour Morel (en €)`, answer: 800, unit: '€', decimals: 0, steps: [R`La créance est encaissée, la dépréciation devient sans objet : reprise de 800 € (débit 491, crédit 78174).`, R`Principe de non-compensation : on n'écrit pas une dotation nette de 400 €, on passe les deux écritures.`] },
    ],
  },

  // ═══════════════════════ JOURNAL (saisie d'écritures) ═══════════════════════
  {
    id: 'j1', set: 'journal', num: 'J1', chapter: 'comptes', level: 1, notions: ['ecriture'],
    title: 'Création de l’entreprise Dupuis (sans TVA)',
    statement: R`Reprends les opérations de janvier de l'entreprise Dupuis (exercice simplifié, <strong>sans TVA</strong>). Pour chaque opération, tape les numéros de compte : le libellé s'affiche tout seul. Mets chaque montant au <strong>débit</strong> ou au <strong>crédit</strong>, et vérifie que l'écriture est équilibrée.`,
    questions: [
      { label: R`1/ M. Dupuis apporte 20 000 € sur le compte bancaire de l'entreprise.`, kind: 'ecriture', date: '02/01/N', libelle: 'Apport en capital', lines: [['512', 20000, 0], ['101', 0, 20000]], steps: [R`L'argent arrive à la banque : <strong>débit 512</strong> (un compte d'actif augmente au débit).`, R`L'entreprise « doit » cet apport à son propriétaire : <strong>crédit 101</strong> Capital (une ressource augmente au crédit).`] },
      { label: R`2/ La banque accorde un emprunt de 10 000 €, versé sur le compte.`, kind: 'ecriture', date: '05/01/N', libelle: 'Déblocage de l’emprunt', lines: [['512', 10000, 0], ['164', 0, 10000]], steps: [R`La banque augmente : débit 512.`, R`Une dette apparaît : crédit <strong>164</strong> Emprunts auprès des établissements de crédit.`] },
      { label: R`3/ Achat d'un véhicule de 12 000 €, payable dans 30 jours.`, kind: 'ecriture', date: '08/01/N', libelle: 'Achat du véhicule', lines: [['2182', 12000, 0], ['404', 0, 12000]], hint: 'Un véhicule est une immobilisation ; le fournisseur n’est pas un fournisseur de marchandises.', steps: [R`Le véhicule reste plusieurs années : c'est une <strong>immobilisation</strong>, débit 2182 Matériel de transport (et non une charge).`, R`Dette envers un fournisseur d'immobilisation : crédit <strong>404</strong> (et non 401, réservé aux achats courants).`] },
      { label: R`4/ Achat de marchandises à crédit : 18 000 €.`, kind: 'ecriture', date: '10/01/N', libelle: 'Achat de marchandises', lines: [['607', 18000, 0], ['401', 0, 18000]], steps: [R`Charge : débit 607 Achats de marchandises.`, R`Dette fournisseur : crédit 401.`] },
      { label: R`5/ Ventes de marchandises à crédit : 20 000 €.`, kind: 'ecriture', date: '15/01/N', libelle: 'Ventes de marchandises', lines: [['411', 20000, 0], ['707', 0, 20000]], steps: [R`Le client nous doit 20 000 € : débit 411 Clients.`, R`Produit : crédit 707 Ventes de marchandises.`] },
      { label: R`6/ Salaire du mois : 1 200 €, payé par virement le jour même.`, kind: 'ecriture', date: '31/01/N', libelle: 'Salaire de janvier', lines: [[['641', '6411'], 1200, 0], ['512', 0, 1200]], hint: 'Version courte : la charge, et la banque qui paie.', steps: [R`Charge de personnel : débit <strong>641</strong> Rémunérations du personnel.`, R`Payé tout de suite : crédit 512. (En pratique on passe souvent par le 421 « Personnel, rémunérations dues » : débit 641 / crédit 421, puis débit 421 / crédit 512.)`] },
    ],
  },
  {
    id: 'j2', set: 'journal', num: 'J2', chapter: 'tva', level: 2, notions: ['ecriture', 'tva-ht-ttc'],
    title: 'Achats et ventes avec TVA à 20 %',
    statement: R`La SARL Atelier Lumière (TVA à 20 %) enregistre ses opérations de mars. Rappel : les charges et les produits s'enregistrent <strong>HT</strong>, le tiers (client, fournisseur, banque) pour le <strong>TTC</strong>.`,
    questions: [
      { label: R`1/ Achat de marchandises à crédit : 5 000 € HT.`, kind: 'ecriture', date: '03/03/N', libelle: 'Facture fournisseur F-118', lines: [['607', 5000, 0], ['44566', 1000, 0], ['401', 0, 6000]], steps: [R`TVA $= 5\,000 \times 20\,\% = 1\,000$ € ; TTC $= 6\,000$ €.`, R`Débit 607 (HT) et débit <strong>44566</strong> TVA déductible sur autres biens et services.`, R`Crédit 401 pour le TTC.`] },
      { label: R`2/ Vente de marchandises à crédit : 8 000 € HT.`, kind: 'ecriture', date: '07/03/N', libelle: 'Facture client V-042', lines: [['411', 9600, 0], ['707', 0, 8000], ['44571', 0, 1600]], steps: [R`TVA $= 1\,600$ € ; TTC $= 9\,600$ €.`, R`Le client doit le TTC : débit 411, 9 600 €.`, R`Crédit 707 (HT) et crédit <strong>44571</strong> TVA collectée (dette envers l'État).`] },
      { label: R`3/ Achat d'un ordinateur payé par chèque : 1 500 € HT.`, kind: 'ecriture', date: '12/03/N', libelle: 'Achat ordinateur', lines: [['2183', 1500, 0], ['44562', 300, 0], ['512', 0, 1800]], hint: 'Immobilisation : la TVA va dans un compte de TVA différent de celui des achats courants.', steps: [R`Immobilisation : débit 2183 Matériel de bureau et informatique, 1 500 €.`, R`TVA sur immobilisation : débit <strong>44562</strong> (et non 44566), 300 €.`, R`Payé par chèque : crédit 512, 1 800 €.`] },
      { label: R`4/ Facture d'électricité prélevée : 250 € HT.`, kind: 'ecriture', date: '20/03/N', libelle: 'Électricité de mars', lines: [['6061', 250, 0], ['44566', 50, 0], ['512', 0, 300]], steps: [R`Fourniture non stockable : débit <strong>6061</strong>, 250 €.`, R`TVA déductible : débit 44566, 50 €.`, R`Prélèvement : crédit 512, 300 €.`] },
      { label: R`5/ Le client de la vente du 7 mars règle sa facture par virement.`, kind: 'ecriture', date: '28/03/N', libelle: 'Règlement facture V-042', lines: [['512', 9600, 0], ['411', 0, 9600]], steps: [R`La banque reçoit le TTC : débit 512, 9 600 €.`, R`La créance disparaît : crédit 411. On ne touche plus à la TVA ni au 707.`] },
    ],
  },
  {
    id: 'j3', set: 'journal', num: 'J3', chapter: 'amortissements', level: 2, notions: ['ecriture', 'amort-lineaire'],
    title: 'Amortir puis céder un bien : d’où vient la VNC',
    statement: R`C'est la logique du bilan de Mme Dauphin (« camionnette 20 500 €, amortie 4 100 »). Une camionnette est achetée 20 500 € HT le 2 janvier N, payée par virement. Durée d'utilisation : 5 ans, amortissement linéaire. On ne modifie jamais le compte 2182 : l'usure s'accumule dans le compte 28182, et le bilan affiche brut − amortissements = VNC.`,
    questions: [
      { label: R`1/ Achat de la camionnette (TVA récupérable 20 %).`, kind: 'ecriture', date: '02/01/N', libelle: 'Achat camionnette', lines: [['2182', 20500, 0], ['44562', 4100, 0], ['512', 0, 24600]], steps: [R`Débit 2182 Matériel de transport pour le HT : 20 500 € (c'est la <strong>valeur brute</strong>).`, R`Débit 44562 pour la TVA : 4 100 €. Crédit 512 pour le TTC : 24 600 €.`] },
      { label: R`2/ Dotation aux amortissements au 31/12/N.`, kind: 'ecriture', date: '31/12/N', libelle: 'Dotation N', lines: [['6811', 4100, 0], ['28182', 0, 4100]], steps: [R`Annuité $= 20\,500 / 5 = 4\,100$ € (année complète).`, R`Débit 6811 (charge) ; crédit <strong>28182</strong> Amortissements du matériel de transport. Le 2182 reste à 20 500 €.`, R`Au bilan du 31/12/N : brut 20 500 − amortissements 4 100 = <strong>VNC 16 400 €</strong>, exactement la présentation de Mme Dauphin.`] },
      { label: R`3/ VNC de la camionnette au 31/12/N+2 (en €)`, answer: 20500 - 3 * 4100, unit: '€', decimals: 0, steps: [R`Cumul des amortissements après 3 ans : $3 \times 4\,100 = 12\,300$ €.`, R`VNC $= 20\,500 - 12\,300 = 8\,200$ €.`] },
      { label: R`4/ Le 31/12/N+2 (après la dotation), la camionnette est sortie du patrimoine. Passe l'écriture de sortie.`, kind: 'ecriture', date: '31/12/N+2', libelle: 'Sortie de la camionnette', lines: [['28182', 12300, 0], ['657', 8200, 0], ['2182', 0, 20500]], hint: 'On solde le 2182 (crédit) et le 28182 (débit) ; la différence est une charge.', steps: [R`On solde le compte d'immobilisation : crédit 2182, 20 500 €.`, R`On solde les amortissements accumulés : débit 28182, 12 300 €.`, R`La VNC (8 200 €) devient une charge : débit <strong>657</strong>. Le prix de vente éventuel irait au crédit du 757.`] },
    ],
  },

  // ═══════════════════════ BONUS ═══════════════════════
  {
    id: 'bx1', set: 'bonus', num: 'B1', chapter: 'resultat', level: 2, notions: ['is-pme'],
    title: "Calculer l'IS d'une PME",
    statement: R`Une SAS remplit les conditions du taux réduit. Son résultat fiscal est de 78 400 €.`,
    questions: [
      { label: R`1/ Impôt sur les sociétés (en €)`, answer: IS(78400), unit: '€', decimals: 0, steps: [R`$42\,500 \times 15\,\% = 6\,375$ €.`, R`$(78\,400 - 42\,500) \times 25\,\% = 35\,900 \times 0{,}25 = 8\,975$ €.`, R`IS $= 15\,350$ €.`] },
      { label: R`2/ Taux moyen d'imposition (en %)`, answer: IS(78400) / 78400 * 100, unit: '%', decimals: 2, steps: [R`$15\,350 / 78\,400 = 19{,}58\,\%$ : entre 15 % et 25 %.`] },
    ],
  },
  {
    id: 'bx2', set: 'bonus', num: 'B2', chapter: 'resultat', level: 2, notions: ['resultat-cr', 'ecriture'],
    title: "Cession d'une immobilisation (PCG 2025)",
    statement: R`Une machine achetée 40 000 € HT, amortie à hauteur de 31 000 €, est vendue 6 500 € HT.`,
    questions: [
      { label: R`1/ Valeur nette comptable (en €)`, answer: 9000, unit: '€', decimals: 0, steps: [R`$40\,000 - 31\,000 = 9\,000$ €.`] },
      { label: R`2/ Compte du prix de cession`, kind: 'compte', answer: '757', steps: [R`Depuis 2025 : <strong>757</strong> Produits des cessions d'immobilisations (exploitation). Avant : 775 (exceptionnel).`] },
      { label: R`3/ Incidence de la cession sur le résultat (en €, négatif si moins-value)`, answer: 6500 - 9000, unit: '€', decimals: 0, steps: [R`Produit 757 : 6 500 € ; charge 657 (VNC) : 9 000 €.`, R`$6\,500 - 9\,000 = -2\,500$ € : moins-value de cession.`] },
      { label: R`4/ Passe l'écriture de sortie de la machine du patrimoine (compte 2154)`, kind: 'ecriture', libelle: 'Sortie de la machine cédée', lines: [[['28154', '2815'], 31000, 0], ['657', 9000, 0], [['2154', '215'], 0, 40000]], hint: 'On annule les amortissements, on solde le compte de la machine, la différence (la VNC) est une charge.', steps: [R`La machine figure à l'actif à son coût d'achat (40 000 €) : on la sort en créditant <strong>2154</strong>.`, R`On annule aussi les amortissements accumulés : débit <strong>28154</strong>, 31 000 €.`, R`Ce qui reste, la VNC ($40\,000 - 31\,000 = 9\,000$ €), est la charge de la cession : débit <strong>657</strong> Valeurs comptables des immobilisations cédées.`] },
    ],
  },
  {
    id: 'bx3', set: 'bonus', num: 'B3', chapter: 'cloture', level: 1, notions: [],
    title: "Quelle annexe pour l'entreprise ?",
    statement: R`Une SARL au régime réel normal clôture avec : total du bilan 3,2 M€, chiffre d'affaires 9,5 M€, 42 salariés en moyenne.`,
    questions: [
      { label: R`1/ Nombre de seuils « petite entreprise » dépassés`, answer: 1, unit: '', decimals: 0, steps: [R`Bilan 3,2 M€ ≤ 4 M€ ; CA 9,5 M€ &gt; 8 M€ ; 42 ≤ 50. Un seul seuil dépassé.`, R`Elle ne dépasse pas 2 seuils sur 3 : c'est une <strong>petite entreprise</strong>, elle peut présenter une <strong>annexe simplifiée</strong>.`] },
    ],
  },
];

export default { sets, exercices };
