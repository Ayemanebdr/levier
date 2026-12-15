// Générateurs d'exercices de comptabilité : nombres tirés au hasard, corrigé détaillé.
import { pick, int, step, shuffle, fmt } from '../../js/util.js';
const R = String.raw;

export const notions = [
  { id: 'principe', label: 'Reconnaître un principe', chapter: 'principes' },
  { id: 'classement', label: 'Classer un élément', chapter: 'bilan' },
  { id: 'bilan-equilibre', label: 'Équilibre du bilan', chapter: 'bilan' },
  { id: 'resultat-cr', label: 'Calculer un résultat', chapter: 'resultat' },
  { id: 'variation-stock', label: 'Variation de stock et marge', chapter: 'resultat' },
  { id: 'is-pme', label: 'Impôt sur les sociétés', chapter: 'resultat' },
  { id: 'compte-pcg', label: 'Trouver le bon compte', chapter: 'comptes' },
  { id: 'ecriture', label: 'Passer une écriture', chapter: 'comptes' },
  { id: 'solde-compte', label: "Solde d'un compte", chapter: 'comptes' },
  { id: 'tva-ht-ttc', label: 'HT, TVA, TTC', chapter: 'tva' },
  { id: 'tva-decaisser', label: 'TVA à décaisser', chapter: 'tva' },
  { id: 'amort-lineaire', label: 'Amortissement linéaire', chapter: 'amortissements' },
  { id: 'amort-degressif', label: 'Amortissement dégressif', chapter: 'amortissements' },
  { id: 'amort-uo', label: "Unités d'œuvre", chapter: 'amortissements' },
  { id: 'depreciation-creance', label: 'Créance douteuse', chapter: 'depreciations' },
];

const E = (x, d) => fmt(x, d ?? (Math.abs(x % 1) > 1e-9 ? 2 : 0)) + ' €';
const P = t => fmt(t, t % 1 ? 1 : 0) + ' %';
const r2 = x => Math.round(x * 100) / 100;
const ul = arr => `<ul class="data-list">${arr.map(x => `<li>${x}</li>`).join('')}</ul>`;
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const IS = b => 0.15 * Math.min(b, 42500) + 0.25 * Math.max(b - 42500, 0);

// ── Banques de situations
const PRINCIPES = [
  'Coût historique', 'Prudence', 'Séparation des exercices', "Continuité d'exploitation", 'Permanence des méthodes', 'Non-compensation', "Intangibilité du bilan d'ouverture", 'Image fidèle',
];
const SCEN = [
  ['Un terrain acheté 80 000 € il y a 10 ans vaut aujourd’hui 130 000 €. Il reste inscrit à 80 000 €.', 0],
  ['Un client est en redressement judiciaire : on constate une dépréciation de sa créance.', 1],
  ['Un stock prend de la valeur après une hausse des prix : on ne comptabilise aucun gain.', 1],
  ['Une prime d’assurance annuelle payée le 1er octobre N n’est rattachée à N que pour 3 mois.', 2],
  ['La facture d’électricité de décembre N, reçue en janvier N+1, est enregistrée en charge de N.', 2],
  ['Les machines sont amorties sur leur durée d’utilisation et non évaluées à leur prix de revente immédiate.', 3],
  ['L’entreprise utilise la même méthode d’évaluation des stocks que l’an dernier.', 4],
  ['L’entreprise ne peut pas passer du linéaire au dégressif d’une année sur l’autre pour améliorer son résultat.', 4],
  ['On n’enregistre pas seulement la différence entre une dotation sur un client et une reprise sur un autre.', 5],
  ['Une dette envers un fournisseur et une créance sur ce même fournisseur sont présentées séparément.', 5],
  ['Le bilan d’ouverture de N+1 reprend exactement le bilan de clôture de N.', 6],
  ['L’annexe explique une règle dont l’application aurait donné une vision trompeuse de la situation.', 7],
];
const CLASSES = ['Actif immobilisé', 'Actif circulant', 'Capitaux propres', 'Dettes', 'Charge', 'Produit'];
const ITEMS = [
  ['Matériel de transport', 0], ['Fonds commercial', 0], ['Logiciel acheté', 0], ['Prêt accordé à un salarié', 0], ['Dépôt de garantie versé au bailleur', 0], ['Terrain', 0], ['Titres de participation', 0],
  ['Stock de marchandises', 1], ['Créances clients', 1], ['Solde positif du compte bancaire', 1], ['Caisse', 1], ['Valeurs mobilières de placement', 1], ['TVA déductible', 1],
  ['Capital social', 2], ['Réserve légale', 2], ['Résultat de l’exercice (perte)', 2], ['Report à nouveau', 2],
  ['Découvert bancaire', 3], ['Emprunt bancaire', 3], ['Dettes fournisseurs', 3], ['TVA à décaisser', 3], ['Cotisations URSSAF à payer', 3], ['Salaires restant dus', 3], ['Compte courant d’associé', 3],
  ['Loyer du local', 4], ['Intérêts d’un emprunt', 4], ['Dotation aux amortissements', 4], ['Variation de stock de marchandises', 4], ['Amende fiscale', 4], ['Salaires bruts', 4], ['Taxe foncière', 4],
  ['Ventes de marchandises', 5], ['Production stockée', 5], ['Intérêts reçus sur un prêt accordé', 5], ['Prix de cession d’une machine', 5], ['Subvention d’exploitation reçue', 5], ['Reprise sur dépréciation', 5],
];
const OPS = [
  ['Achat de marchandises destinées à la revente', '607'], ['Achat de matières premières', '601'], ['Ventes de marchandises', '707'], ['Prestations de services facturées', '706'], ['Ventes de produits finis', '701'],
  ['Achat d’un ordinateur pour le bureau', '2183'], ['Achat d’une camionnette', '2182'], ['Achat de mobilier', '2184'], ['Achat d’une machine de production', '2154'], ['Acquisition d’un fonds commercial', '207'],
  ['Facture d’électricité', '6061'], ['Fournitures administratives', '6064'], ['Petit équipement de moins de 500 €', '6063'], ['Loyer du local', '6132'], ['Entretien et réparations', '615'], ['Prime d’assurance', '616'],
  ['Honoraires de l’expert-comptable', '6226'], ['Publicité', '623'], ['Transport sur achats', '6241'], ['Frais de téléphone et d’affranchissement', '626'], ['Frais bancaires', '627'],
  ['Salaires bruts', '641'], ['Cotisations patronales URSSAF', '645'], ['Taxe foncière', '63512'], ['Intérêts d’un emprunt', '661'], ['Pénalités et amendes', '658'],
  ['Dotation aux amortissements d’un matériel', '6811'], ['Dotation pour dépréciation d’une créance', '68174'], ['Perte sur créance irrécouvrable', '654'], ['Impôt sur les bénéfices', '695'],
  ['Intérêts reçus sur un prêt accordé', '762'], ['Prix de cession d’une machine (PCG 2025)', '757'], ['VNC d’une machine cédée (PCG 2025)', '657'], ['Reprise sur dépréciation d’une créance', '78174'],
  ['Clients', '411'], ['Fournisseurs de biens et services', '401'], ['Fournisseurs d’immobilisations', '404'], ['Client douteux', '416'], ['TVA collectée', '44571'], ['TVA déductible sur ABS', '44566'], ['TVA déductible sur immobilisations', '44562'], ['TVA à décaisser', '44551'], ['Crédit de TVA à reporter', '44567'],
  ['Banque', '512'], ['Caisse', '53'], ['Capital', '101'], ['Réserve légale', '1061'], ['Emprunt auprès d’une banque', '164'], ['Prélèvements de l’exploitant', '108'], ['Personnel, rémunérations dues', '421'], ['Sécurité sociale', '431'], ['Stock de marchandises', '37'], ['Variation des stocks de marchandises', '6037'],
];

export const generators = {
  principe(r) {
    const [txt, ans] = pick(r, SCEN);
    const opts = shuffle(r, [ans, ...shuffle(r, PRINCIPES.map((_, i) => i).filter(i => i !== ans)).slice(0, 3)]);
    return {
      statement: R`Quel principe comptable est appliqué ?<br><em>« ${txt} »</em>`,
      questions: [{ label: 'Principe', kind: 'choice', options: opts.map(i => PRINCIPES[i]), answer: opts.indexOf(ans), hint: 'Mesure (coût historique, prudence), observation (exercices, continuité, permanence) ou qualité de l’information ?', steps: [R`Il s'agit du principe de <strong>${PRINCIPES[ans].toLowerCase()}</strong>.`, R`Revois le tableau des principes dans le chapitre 1.`] }],
    };
  },

  classement(r) {
    const picks = shuffle(r, ITEMS).slice(0, 2);
    return {
      statement: 'Où classe-t-on chacun de ces éléments ?',
      questions: picks.map(([n, c]) => ({
        label: n, kind: 'choice', options: CLASSES, answer: c,
        hint: 'Bien durable ? Bien ou créance du cycle d’exploitation ? Ressource des associés ? Dette ? Appauvrissement ou enrichissement de l’exercice ?',
        steps: [R`<strong>${n}</strong> → ${CLASSES[c]}.`, c === 3 && /Découvert/.test(n) ? 'Un découvert est une dette envers la banque, même s’il apparaît dans le compte 512.' : c === 0 && /Prêt|Dépôt/.test(n) ? 'C’est une immobilisation financière : l’entreprise récupérera cet argent.' : c >= 4 ? 'Les charges et les produits vont au compte de résultat, pas au bilan.' : 'Ce poste figure au bilan.'],
      })),
    };
  },

  'bilan-equilibre'(r) {
    const actif = [['Matériel (net)', step(r, 10000, 90000, 1000)], ['Mobilier (net)', step(r, 2000, 20000, 500)], ['Stock de marchandises', step(r, 5000, 60000, 500)], ['Créances clients', step(r, 3000, 50000, 250)], ['Caisse', step(r, 200, 3000, 50)]];
    if (r() < .6) actif.push(['Prêt accordé à un salarié', step(r, 1000, 8000, 500)]);
    if (r() < .5) actif.push(['Dépôt de garantie versé', step(r, 1000, 6000, 500)]);
    const banque = r() < .5 ? ['Banque (solde débiteur)', step(r, 1000, 30000, 100)] : null;
    if (banque) actif.push(banque);
    const ta = actif.reduce((a, x) => a + x[1], 0);
    const capital = step(r, 20000, Math.max(25000, ta * 0.6), 1000);
    const dettes = [['Emprunt bancaire', step(r, 5000, 50000, 1000)], ['Fournisseurs', step(r, 3000, 40000, 250)], ['Dettes fiscales et sociales', step(r, 1000, 15000, 100)]];
    if (!banque) dettes.push(['Découvert bancaire', step(r, 500, 8000, 100)]);
    const td = dettes.reduce((a, x) => a + x[1], 0);
    const res = ta - capital - td;
    const all = shuffle(r, [...actif.map(x => [...x, 'A']), ['Capital', capital, 'P'], ...dettes.map(x => [...x, 'P'])]);
    return {
      statement: R`Une entreprise présente les postes suivants à la clôture :${ul(all.map(x => `${x[0]} : ${E(x[1])}`))}Le résultat de l'exercice est inconnu.`,
      questions: [
        { label: "Total de l'actif (en €)", answer: ta, unit: '€', decimals: 0, hint: 'Les prêts accordés et dépôts versés sont à l’actif ; le découvert est une dette.', steps: [R`Actif : ${actif.map(x => E(x[1])).join(' + ')} = <strong>${E(ta)}</strong>.`] },
        { label: 'Résultat de l’exercice (en €, négatif si perte)', answer: res, unit: '€', decimals: 0, hint: 'Résultat = actif − capital − dettes.', steps: [R`Dettes : ${dettes.map(x => E(x[1])).join(' + ')} = ${E(td)}.`, R`Résultat = ${E(ta)} − ${E(capital)} − ${E(td)} = <strong>${E(res)}</strong>${res < 0 ? ' : une perte, inscrite en négatif dans les capitaux propres' : ' : un bénéfice'}.`] },
      ],
    };
  },

  'resultat-cr'(r) {
    const ventes = step(r, 150000, 600000, 1000);
    const achats = Math.round(ventes * (0.4 + r() * 0.2) / 100) * 100;
    const si = step(r, 5000, 40000, 500), sf = step(r, 5000, 40000, 500);
    const ext = step(r, 8000, 60000, 100), imp = step(r, 1000, 9000, 100), sal = step(r, 20000, 120000, 500), soc = Math.round(sal * 0.42 / 10) * 10, dot = step(r, 2000, 20000, 100);
    const intp = step(r, 200, 5000, 10), intr = r() < .5 ? step(r, 100, 2000, 10) : 0;
    const cession = r() < .5 ? [step(r, 1000, 9000, 100), step(r, 500, 9000, 100)] : null;
    const remb = step(r, 3000, 20000, 100), immo = step(r, 5000, 40000, 500);
    const prExpl = ventes + (cession ? cession[0] : 0);
    const chExpl = achats + (si - sf) + ext + imp + sal + soc + dot + (cession ? cession[1] : 0);
    const re = prExpl - chExpl, rf = intr - intp;
    const items = [`Ventes de marchandises HT : ${E(ventes)}`, `Achats de marchandises HT : ${E(achats)}`, `Stock de marchandises : ${E(si)} au début, ${E(sf)} à la fin`, `Services extérieurs : ${E(ext)}`, `Impôts et taxes : ${E(imp)}`, `Salaires bruts : ${E(sal)}`, `Charges sociales patronales : ${E(soc)}`, `Dotations aux amortissements : ${E(dot)}`, `Intérêts de l'emprunt : ${E(intp)}`, `Remboursement du capital emprunté : ${E(remb)}`, `Achat d'un véhicule utilitaire : ${E(immo)} HT`];
    if (intr) items.push(`Intérêts reçus d'un prêt accordé : ${E(intr)}`);
    if (cession) items.push(`Cession d'une machine : prix ${E(cession[0])}, valeur nette comptable ${E(cession[1])}`);
    return {
      statement: R`Données de l'exercice (PCG 2025) :${ul(shuffle(r, items))}`,
      questions: [
        { label: "Résultat d'exploitation (en €)", answer: re, unit: '€', decimals: 0, hint: 'Ni le remboursement d’emprunt, ni l’achat du véhicule ne sont des charges. Les cessions sont en exploitation.', steps: [
          R`Variation de stock = ${E(si)} − ${E(sf)} = ${E(si - sf)}.`,
          R`Produits d'exploitation = ${E(ventes)}${cession ? ` + ${E(cession[0])} (757)` : ''} = ${E(prExpl)}.`,
          R`Charges d'exploitation = ${E(achats)} ${si - sf < 0 ? '−' : '+'} ${E(Math.abs(si - sf))} + ${E(ext)} + ${E(imp)} + ${E(sal)} + ${E(soc)} + ${E(dot)}${cession ? ` + ${E(cession[1])} (657)` : ''} = ${E(chExpl)}.`,
          R`Résultat d'exploitation = <strong>${E(re)}</strong>. Le remboursement (${E(remb)}) et le véhicule (${E(immo)}) vont au bilan.`] },
        { label: 'Résultat courant avant impôt (en €)', answer: re + rf, unit: '€', decimals: 0, steps: [R`Résultat financier = ${intr ? E(intr) + ' − ' : '−'}${E(intp)} = ${E(rf)}.`, R`Résultat courant = ${E(re)} ${rf < 0 ? '−' : '+'} ${E(Math.abs(rf))} = <strong>${E(re + rf)}</strong>.`] },
      ],
    };
  },

  'variation-stock'(r) {
    const pf = r() < .3;
    const si = step(r, 5000, 80000, 500), sf = step(r, 5000, 80000, 500);
    if (pf) {
      const prod = step(r, 100000, 500000, 1000);
      return {
        statement: R`Une entreprise industrielle a vendu sa production pour ${E(prod)} HT. Stock de produits finis : ${E(si)} au 1/01, ${E(sf)} au 31/12.`,
        questions: [
          { label: 'Production stockée (en €, négative si déstockage)', answer: sf - si, unit: '€', decimals: 0, hint: 'Compte 713 : stock final − stock initial.', steps: [R`Production stockée = SF − SI = ${E(sf)} − ${E(si)} = <strong>${E(sf - si)}</strong>.`, R`Elle s'inscrit en <strong>produits</strong>${sf < si ? ' (en négatif : déstockage)' : ''}.`] },
          { label: "Production de l'exercice (en €)", answer: prod + sf - si, unit: '€', decimals: 0, steps: [R`Production = vendue + stockée = ${E(prod)} ${sf - si < 0 ? '−' : '+'} ${E(Math.abs(sf - si))} = <strong>${E(prod + sf - si)}</strong>.`] },
        ],
      };
    }
    const achats = step(r, 50000, 300000, 500), ventes = Math.round((achats + si - sf) * (1.2 + r() * 0.6) / 100) * 100;
    const cam = achats + si - sf;
    return {
      statement: R`Un commerçant a acheté des marchandises pour ${E(achats)} HT et les a revendues pour ${E(ventes)} HT. Stock de marchandises : ${E(si)} au 1/01, ${E(sf)} au 31/12.`,
      questions: [
        { label: 'Variation de stock, compte 603 (en €)', answer: si - sf, unit: '€', decimals: 0, hint: 'Compte 603 : stock initial − stock final.', steps: [R`Variation = SI − SF = ${E(si)} − ${E(sf)} = <strong>${E(si - sf)}</strong>.`, si > sf ? 'Positive : le stock a baissé, on a consommé plus que les achats.' : 'Négative : le stock a augmenté, une partie des achats reste en stock.'] },
        { label: 'Coût d’achat des marchandises vendues (en €)', answer: cam, unit: '€', decimals: 0, steps: [R`${E(achats)} ${si - sf < 0 ? '−' : '+'} ${E(Math.abs(si - sf))} = <strong>${E(cam)}</strong>.`] },
        { label: 'Marge commerciale (en €)', answer: ventes - cam, unit: '€', decimals: 0, steps: [R`Marge = ventes − coût d'achat des marchandises vendues = ${E(ventes)} − ${E(cam)} = <strong>${E(ventes - cam)}</strong>.`] },
      ],
    };
  },

  'is-pme'(r) {
    const b = step(r, 8000, 180000, 100), pme = r() < .75;
    const is = pme ? IS(b) : b * 0.25;
    return {
      statement: R`Une société ${pme ? 'remplit les conditions du taux réduit PME' : 'ne remplit pas les conditions du taux réduit (capital détenu par une autre société)'}. Son résultat fiscal est de ${E(b)}.`,
      questions: [
        { label: 'Impôt sur les sociétés (en €)', answer: is, unit: '€', decimals: 2, hint: pme ? '15 % jusqu’à 42 500 €, 25 % au-delà.' : 'Taux normal unique.', steps: pme ? [R`15 % × ${E(Math.min(b, 42500))} = ${E(0.15 * Math.min(b, 42500), 2)}.`, b > 42500 ? R`25 % × (${E(b)} − 42 500 €) = 25 % × ${E(b - 42500)} = ${E(0.25 * (b - 42500), 2)}.` : 'Le bénéfice ne dépasse pas 42 500 € : tout est taxé à 15 %.', R`IS = <strong>${E(is, 2)}</strong>.`] : [R`25 % × ${E(b)} = <strong>${E(is, 2)}</strong>.`] },
        { label: 'Résultat net (en €)', answer: b - is, unit: '€', decimals: 2, steps: [R`${E(b)} − ${E(is, 2)} = <strong>${E(b - is, 2)}</strong>.`] },
      ],
    };
  },

  'compte-pcg'(r) {
    const picks = shuffle(r, OPS).slice(0, 2);
    return {
      statement: 'Quel compte du PCG utilise-t-on ? (3 à 6 chiffres acceptés)',
      questions: picks.map(([t, a]) => ({ label: t, kind: 'compte', answer: a, hint: 'Classe 1-2 : capitaux et immobilisations · 3 : stocks · 4 : tiers · 5 : trésorerie · 6 : charges · 7 : produits.', steps: [R`Compte <strong>${a}</strong>.`, 'Cherche-le dans Outils → Plan de comptes pour voir ses voisins.'] })),
    };
  },

  ecriture(r) {
    const t = pick(r, [0.2, 0.2, 0.2, 0.1, 0.055]);
    const ht = step(r, 500, 30000, 50), tva = r2(ht * t), ttc = r2(ht + tva);
    const tp = P(t * 100);
    // [énoncé, lignes [compte, débit, crédit], explications]
    const tpl = pick(r, [
      [`Vente de marchandises à crédit : ${E(ht)} HT, TVA ${tp}.`, [['411', ttc, 0], ['707', 0, ht], ['44571', 0, tva]], ['Le client doit le TTC : débit 411.', 'Produit HT au crédit du 707 ; TVA collectée au crédit du 44571 (dette envers l’État).']],
      [`Achat de marchandises à crédit : ${E(ht)} HT, TVA ${tp}.`, [['607', ht, 0], ['44566', tva, 0], ['401', 0, ttc]], ['Charge HT au débit du 607 ; TVA déductible au débit du 44566.', 'Dette fournisseur pour le TTC : crédit 401.']],
      [`Achat d'un ordinateur payé par chèque : ${E(ht)} HT, TVA ${tp}.`, [['2183', ht, 0], ['44562', tva, 0], ['512', 0, ttc]], ['Immobilisation au débit du 2183 (HT).', 'TVA sur immobilisation : 44562 (et non 44566). La banque paie le TTC : crédit 512.']],
      [`Prestation de services facturée à un client, payable à 30 jours : ${E(ht)} HT, TVA ${tp}.`, [['411', ttc, 0], ['706', 0, ht], ['44571', 0, tva]], ['Débit 411 pour le TTC.', 'Crédit 706 Prestations de services (HT) et 44571 (TVA collectée).']],
      [`Facture de réparation du matériel, réglée par virement : ${E(ht)} HT, TVA ${tp}.`, [['615', ht, 0], ['44566', tva, 0], ['512', 0, ttc]], ['Entretien et réparations : débit 615 (HT) ; TVA déductible 44566.', 'Payé par virement : crédit 512 (TTC).']],
      [`Achat d'un véhicule utilitaire à crédit : ${E(ht)} HT, TVA ${tp}.`, [['2182', ht, 0], ['44562', tva, 0], ['404', 0, ttc]], ['Immobilisation : débit 2182 (HT) et 44562 (TVA sur immobilisation).', 'Fournisseur d’immobilisation : crédit 404 (et non 401).']],
      [`Facture de publicité reçue, payable à 30 jours : ${E(ht)} HT, TVA ${tp}.`, [['623', ht, 0], ['44566', tva, 0], ['401', 0, ttc]], ['Publicité : débit 623 (HT) ; TVA déductible 44566.', 'Dette fournisseur : crédit 401 (TTC).']],
    ]);
    return {
      statement: R`${tpl[0]}<br>Passe l'écriture au journal : tape les comptes (le libellé s'affiche), puis les montants au débit ou au crédit.`,
      questions: [
        { label: 'Montant de la TVA (en €)', answer: tva, unit: '€', decimals: 2, steps: [R`TVA = ${E(ht, 2)} × ${tp} = <strong>${E(tva, 2)}</strong> ; TTC = ${E(ttc, 2)}.`] },
        { label: "L'écriture complète", kind: 'ecriture', lines: tpl[1], hint: 'Charges et produits en HT ; le client, le fournisseur ou la banque pour le TTC.', steps: tpl[2] },
      ],
    };
  },

  'solde-compte'(r) {
    const acc = pick(r, [['512', 'Banque', 'Apport en capital|Encaissement client|Vente au comptant|Déblocage d’emprunt', 'Paiement fournisseur|Loyer|Salaires|Remboursement d’emprunt|Achat de matériel'], ['411', 'Clients', 'Facture n° 12|Facture n° 13|Facture n° 14|Facture n° 15', 'Règlement par chèque|Virement reçu|Avoir accordé|Règlement en espèces'], ['401', 'Fournisseurs', 'Règlement par virement|Avoir reçu|Paiement par chèque|Effet accepté', 'Facture A|Facture B|Facture C|Facture D']]);
    const dl = shuffle(r, acc[2].split('|')).slice(0, int(r, 2, 4)), cl = shuffle(r, acc[3].split('|')).slice(0, int(r, 2, 4));
    const deb = dl.map(l => [l, step(r, 500, 15000, 50)]), cre = cl.map(l => [l, step(r, 500, 15000, 50)]);
    const D = deb.reduce((a, x) => a + x[1], 0), C = cre.reduce((a, x) => a + x[1], 0), s = D - C;
    return {
      statement: R`Mouvements du compte <strong>${acc[0]} ${acc[1]}</strong> :<div class="t-mini"><div><b>Débit</b>${deb.map(x => `<p><small>${x[0]}</small>${E(x[1])}</p>`).join('')}</div><div><b>Crédit</b>${cre.map(x => `<p><small>${x[0]}</small>${E(x[1])}</p>`).join('')}</div></div>`,
      questions: [
        { label: 'Montant du solde (en €, sans signe)', answer: Math.abs(s), unit: '€', decimals: 0, hint: 'Total des débits − total des crédits.', steps: [R`Débits : ${E(D)} ; crédits : ${E(C)}.`, R`|${E(D)} − ${E(C)}| = <strong>${E(Math.abs(s))}</strong>.`] },
        { label: 'Nature du solde', kind: 'choice', options: ['Débiteur', 'Créditeur', 'Nul (compte soldé)'], answer: s > 0 ? 0 : s < 0 ? 1 : 2, steps: [s > 0 ? 'Débits > crédits : solde débiteur.' : s < 0 ? 'Crédits > débits : solde créditeur.' : 'Compte soldé.', acc[0] === '512' && s < 0 ? 'Une banque créditrice est un découvert : une dette au passif.' : acc[0] === '411' && s < 0 ? 'Un client créditeur : on lui doit de l’argent (avoir, trop-perçu).' : acc[0] === '401' && s > 0 ? 'Un fournisseur débiteur : il nous doit de l’argent (avoir, acompte).' : 'C’est le sens normal de ce compte.'] },
      ],
    };
  },

  'tva-ht-ttc'(r) {
    const t = pick(r, [20, 20, 20, 10, 5.5]) / 100;
    const mode = pick(r, ['ttc', 'ht', 'ttc']);
    if (mode === 'ht') {
      const ht = step(r, 100, 50000, 10);
      return {
        statement: R`Une facture est de ${E(ht)} HT, au taux de ${P(t * 100)}.`,
        questions: [
          { label: 'Montant de la TVA (en €)', answer: ht * t, unit: '€', decimals: 2, steps: [R`TVA = ${E(ht)} × ${P(t * 100)} = <strong>${E(r2(ht * t), 2)}</strong>.`] },
          { label: 'Montant TTC (en €)', answer: ht * (1 + t), unit: '€', decimals: 2, steps: [R`TTC = ${E(ht)} × ${fmt(1 + t, 3).replace(/0+$/, '')} = <strong>${E(r2(ht * (1 + t)), 2)}</strong>.`] },
        ],
      };
    }
    const ttc = r2(step(r, 100, 60000, 1) + pick(r, [0, 0.5, 0.9, 0.48]));
    const ht = ttc / (1 + t);
    return {
      statement: R`Un ticket indique ${E(ttc, 2)} TTC, TVA à ${P(t * 100)}.`,
      questions: [
        { label: 'Montant HT (en €)', answer: ht, unit: '€', decimals: 2, hint: `HT = TTC / ${fmt(1 + t, 3).replace(/0+$/, '')}`, steps: [R`HT = ${E(ttc, 2)} / ${fmt(1 + t, 3).replace(/0+$/, '')} = <strong>${E(r2(ht), 2)}</strong>.`, 'Erreur classique : retirer 20 % du TTC donne un montant trop faible.'] },
        { label: 'Montant de la TVA (en €)', answer: ttc - ht, unit: '€', decimals: 2, steps: [R`TVA = TTC − HT = ${E(ttc, 2)} − ${E(r2(ht), 2)} = <strong>${E(r2(ttc - ht), 2)}</strong>.`] },
      ],
    };
  },

  'tva-decaisser'(r) {
    const ops = [];
    const v1 = step(r, 5000, 60000, 100); ops.push({ t: `Ventes en France : ${E(v1)} HT`, c: v1 * 0.2, why: `collectée ${E(v1 * 0.2, 2)}` });
    if (r() < .5) { const v = step(r, 1000, 20000, 100); ops.push({ t: `Ventes à un client professionnel en Allemagne : ${E(v)} HT`, why: 'non soumise à la TVA française' }); }
    const a1 = step(r, 2000, 40000, 100); ops.push({ t: `Achats de marchandises : ${E(a1)} HT`, d: a1 * 0.2, why: `déductible ${E(a1 * 0.2, 2)}` });
    if (r() < .6) { const im = step(r, 800, 20000, 100); ops.push({ t: `Achat d'un matériel : ${E(im)} HT`, d: im * 0.2, why: `déductible sur immobilisation ${E(im * 0.2, 2)}` }); }
    if (r() < .7) { const l = step(r, 600, 3000, 60); ops.push({ t: `Loyer payé : ${E(l)} TTC`, d: r2(l / 1.2 * 0.2), why: `déductible ${E(l)} / 1,2 × 20 % = ${E(r2(l / 1.2 * 0.2), 2)}` }); }
    if (r() < .5) { const s = step(r, 300, 3000, 30); ops.push({ t: `Facture d'un prestataire de services, pas encore payée : ${E(s)} HT`, why: 'service non payé : pas encore déductible' }); }
    pick(r, [() => { const h = step(r, 60, 400, 10); ops.push({ t: `Nuit d'hôtel d'un commercial : ${E(h)} TTC`, why: 'hébergement : exclu du droit à déduction' }); },
      () => { const g = step(r, 40, 200, 5); ops.push({ t: `Carburant de la voiture de tourisme du gérant : ${E(g)} TTC`, d: r2(g / 1.2 * 0.2 * 0.8), why: `gazole d'un véhicule de tourisme : 80 % de ${E(r2(g / 1.2 * 0.2), 2)} = ${E(r2(g / 1.2 * 0.2 * 0.8), 2)}` }); },
      () => { const c = step(r, 90, 250, 5); ops.push({ t: `Cadeau offert à un client : ${E(c)} TTC`, why: 'cadeau de plus de 73 € TTC : non déductible' }); },
      () => { const p = step(r, 20, 150, 5); ops.push({ t: `Timbres postaux : ${E(p)}`, why: 'opération hors champ de la TVA' }); }])();
    const credit = r() < .25 ? step(r, 200, 3000, 10) : 0;
    const C = ops.reduce((a, o) => a + (o.c || 0), 0), D = ops.reduce((a, o) => a + (o.d || 0), 0);
    const res = C - D - credit;
    return {
      statement: R`Opérations du mois (taux de 20 %, régime réel normal)${credit ? `. Crédit de TVA reporté du mois précédent : ${E(credit)}` : ''} :${ul(shuffle(r, ops.map(o => o.t)))}`,
      questions: [
        { label: 'TVA déductible totale (en €)', answer: D, unit: '€', decimals: 2, hint: 'Attention aux exclusions : hôtel, cadeaux > 73 € TTC, services non payés, carburant VP à 80 %…', steps: [...ops.map(o => R`${o.t} → ${o.why}.`), R`TVA déductible = <strong>${E(r2(D), 2)}</strong>.`] },
        { label: 'TVA à décaisser (en €, négative si crédit de TVA)', answer: res, unit: '€', decimals: 2, steps: [R`Collectée ${E(r2(C), 2)} − déductible ${E(r2(D), 2)}${credit ? ` − crédit antérieur ${E(credit)}` : ''} = <strong>${E(r2(res), 2)}</strong>.`, res < 0 ? 'Résultat négatif : crédit de TVA (compte 44567), reporté sur la déclaration suivante.' : 'À payer le mois suivant (compte 44551).'] },
      ],
    };
  },

  'amort-lineaire'(r) {
    const n = pick(r, [3, 4, 5, 5, 8, 10]);
    const B = step(r, 1500, 80000, 100);
    const m = int(r, 0, 11), dd = int(r, 1, 28);
    const y = 2026, d0 = new Date(y, m, dd, 12);
    const days = Math.round((new Date(y, 11, 31, 12) - d0) / 864e5) + 1;
    const a = B / n, first = a * days / 365;
    return {
      statement: R`Un bien de ${E(B)} HT est mis en service le ${dd === 1 ? '1er' : dd} ${MOIS[m]} N (année de 365 jours). Durée d'utilisation : ${n} ans, amortissement linéaire, exercice civil.`,
      questions: [
        { label: 'Dotation de l’exercice N (en €)', answer: first, unit: '€', decimals: 2, hint: `Compte les jours du ${dd} ${MOIS[m]} au 31 décembre inclus.`, steps: [R`Taux = 100 / ${n} = ${fmt(100 / n, 2)} % ; annuité pleine = ${E(r2(a), 2)}.`, R`Jours en N : <strong>${days}</strong> (du ${dd} ${MOIS[m]} au 31 décembre, inclus).`, R`Dotation N = ${E(r2(a), 2)} × ${days} / 365 = <strong>${E(r2(first), 2)}</strong>.`] },
        { label: 'VNC au 31/12/N+1 (en €)', answer: B - first - a, unit: '€', decimals: 2, steps: [R`Cumul fin N+1 = ${E(r2(first), 2)} + ${E(r2(a), 2)} = ${E(r2(first + a), 2)}.`, R`VNC = ${E(B)} − ${E(r2(first + a), 2)} = <strong>${E(r2(B - first - a), 2)}</strong>.`] },
      ],
    };
  },

  'amort-degressif'(r) {
    const n = pick(r, [3, 4, 5, 6, 7, 8, 10]);
    const coef = n <= 4 ? 1.25 : n <= 6 ? 1.75 : 2.25;
    const t = coef / n;
    const B = step(r, 3000, 90000, 100), m = int(r, 0, 11), months = 12 - m;
    const a1 = B * t * months / 12, a2 = (B - a1) * t;
    return {
      statement: R`Un matériel industriel neuf de ${E(B)} HT est acquis et mis en service le ${int(r, 2, 27)} ${MOIS[m]} N. Durée : ${n} ans, amortissement dégressif.`,
      questions: [
        { label: 'Taux dégressif (en %)', answer: t * 100, unit: '%', decimals: 2, hint: 'Coefficient 1,25 (3-4 ans), 1,75 (5-6 ans), 2,25 (au-delà).', steps: [R`Taux linéaire = 100 / ${n} = ${fmt(100 / n, 2)} %.`, R`Coefficient ${fmt(coef, 2)} → taux dégressif = <strong>${fmt(t * 100, 2)} %</strong>.`] },
        { label: 'Dotation N (en €)', answer: a1, unit: '€', decimals: 2, hint: 'Prorata en mois, à partir du 1er jour du mois d’acquisition.', steps: [R`Mois retenus : de ${MOIS[m]} à décembre = ${months} mois.`, R`${E(B)} × ${fmt(t * 100, 2)} % × ${months}/12 = <strong>${E(r2(a1), 2)}</strong>.`] },
        { label: 'Dotation N+1 (en €)', answer: a2, unit: '€', decimals: 2, steps: [R`VNC début N+1 = ${E(B)} − ${E(r2(a1), 2)} = ${E(r2(B - a1), 2)}.`, R`${E(r2(B - a1), 2)} × ${fmt(t * 100, 2)} % = <strong>${E(r2(a2), 2)}</strong> (le linéaire sur ${n - 1} ans restants donnerait ${E(r2((B - a1) / (n - 1)), 2)}${(B - a1) / (n - 1) > a2 ? ' : on basculerait déjà en linéaire !' : ', on reste en dégressif'}).`] },
      ].map((q, i) => i === 2 && (B - a1) / (n - 1) > a2 ? { ...q, answer: (B - a1) / (n - 1), steps: [q.steps[0], R`Dégressif : ${E(r2(a2), 2)} ; linéaire sur ${n - 1} ans : ${E(r2((B - a1) / (n - 1)), 2)}. Le linéaire est plus élevé : on <strong>bascule</strong>, dotation = <strong>${E(r2((B - a1) / (n - 1)), 2)}</strong>.`] } : q),
    };
  },

  'amort-uo'(r) {
    const kind = pick(r, [['Un camion', 'km', 'kilomètres', 100000, 600000, 10000], ['Une machine', 'heures', 'heures de fonctionnement', 5000, 40000, 500], ['Un moule', 'pièces', 'pièces', 100000, 2000000, 50000]]);
    const B = step(r, 20000, 300000, 1000), tot = step(r, kind[3], kind[4], kind[5]);
    const u1 = Math.round(tot * (0.1 + r() * 0.3) / kind[5]) * kind[5] || kind[5];
    return {
      statement: R`${kind[0]} de ${E(B)} HT est prévu pour ${fmt(tot, 0)} ${kind[2]}. En N : ${fmt(u1, 0)} ${kind[1]}.`,
      questions: [{ label: 'Dotation N (en €)', answer: B * u1 / tot, unit: '€', decimals: 2, hint: 'Base × unités de l’année / unités totales.', steps: [R`${E(B)} × ${fmt(u1, 0)} / ${fmt(tot, 0)} = <strong>${E(r2(B * u1 / tot), 2)}</strong>.`, R`Soit ${fmt(B / tot, 4)} € par unité. Pas de prorata temporis.`] }],
    };
  },

  'depreciation-creance'(r) {
    const ht = step(r, 1000, 30000, 100), ttc = ht * 1.2;
    const p = pick(r, [20, 30, 40, 50, 60, 70, 80]);
    const recu = Math.round(ttc * (1 - p / 100 + (r() - .5) * .2) / 10) * 10;
    const perteTTC = ttc - recu, perteHT = perteTTC / 1.2;
    return {
      statement: R`Le client Durel doit ${E(ttc)} TTC (dont TVA 20 %). À la clôture de N, il est en difficulté : on estime la perte probable à ${p} %. En N+1, il verse ${E(recu)} pour solde de tout compte.`,
      questions: [
        { label: 'Dépréciation au 31/12/N (en €)', answer: ht * p / 100, unit: '€', decimals: 2, hint: 'Sur le montant HT seulement.', steps: [R`HT = ${E(ttc)} / 1,2 = ${E(ht)}.`, R`Dépréciation = ${E(ht)} × ${p} % = <strong>${E(ht * p / 100, 2)}</strong> (débit 68174, crédit 491).`] },
        { label: 'Perte définitive HT en N+1 (en €)', answer: perteHT, unit: '€', decimals: 2, steps: [R`Impayé TTC = ${E(ttc)} − ${E(recu)} = ${E(perteTTC)}.`, R`HT = ${E(perteTTC)} / 1,2 = <strong>${E(r2(perteHT), 2)}</strong> (compte 654) ; la TVA de ${E(r2(perteTTC - perteHT), 2)} est récupérée (débit 44571).`, R`Fin N+1, reprise de la dépréciation de ${E(ht * p / 100, 2)} (débit 491, crédit 78174).`] },
      ],
    };
  },
};
