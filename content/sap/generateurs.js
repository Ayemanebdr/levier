// Générateurs d'exercices SAP : situations tirées au hasard, corrigés détaillés.
import { pick, int, step, shuffle, fmt } from '../../js/util.js';
const R = String.raw;
const E = (x, d) => fmt(x, d ?? (Math.abs(x % 1) > 1e-9 ? 2 : 0)) + ' €';

export const notions = [
  { id: 'module', label: 'Le bon module', chapter: 'decouvrir' },
  { id: 'tcode', label: 'Codes de transaction', chapter: 'naviguer' },
  { id: 'message', label: 'Messages et touches', chapter: 'naviguer' },
  { id: 'orga', label: 'Unités organisationnelles', chapter: 'organisation' },
  { id: 'donnee', label: 'Données de base', chapter: 'donnees' },
  { id: 'cle', label: 'Clés de comptabilisation', chapter: 'fi' },
  { id: 'type-piece', label: 'Types de pièces', chapter: 'fi' },
  { id: 'piece', label: 'Construire une pièce', chapter: 'fi' },
  { id: 'p2p', label: 'Achats : MIGO et MIRO', chapter: 'integration' },
  { id: 'o2c', label: 'Ventes : livraison et facture', chapter: 'integration' },
  { id: 'amort-sap', label: 'Immobilisations et AFAB', chapter: 'immos' },
  { id: 'ecart-co', label: 'Budget et écarts', chapter: 'co' },
  { id: 'repartition', label: 'Répartition de coûts', chapter: 'co' },
];

export const TCODES = [
  ['FB50', 'Saisir une écriture sur comptes généraux'], ['FB60', 'Saisir une facture fournisseur (sans commande)'], ['FB70', 'Saisir une facture client (sans SD)'],
  ['FB03', 'Afficher une pièce comptable'], ['FB08', 'Extourner (annuler) une pièce'], ['FBL3N', 'Afficher les postes d\'un compte général'], ['FBL1N', 'Afficher les postes d\'un fournisseur'], ['FBL5N', 'Afficher les postes d\'un client'],
  ['F-28', 'Enregistrer un encaissement client'], ['F110', 'Lancer le programme de paiement automatique'], ['FS00', 'Créer ou afficher un compte général'], ['BP', 'Créer un partenaire (client ou fournisseur)'],
  ['ME21N', 'Créer une commande d\'achat'], ['MIGO', 'Saisir une réception de marchandises'], ['MIRO', 'Saisir une facture fournisseur liée à une commande'], ['VA01', 'Créer une commande client'], ['VF01', 'Créer une facture client (SD)'],
  ['AS01', 'Créer une fiche d\'immobilisation'], ['AW01N', 'Consulter les valeurs d\'une immobilisation (Asset Explorer)'], ['AFAB', 'Lancer le programme d\'amortissement'],
  ['KS01', 'Créer un centre de coûts'], ['KSB1', 'Afficher les postes réels d\'un centre de coûts'], ['KP06', 'Saisir le budget d\'un centre de coûts'], ['KSU5', 'Exécuter une imputation (répartition de coûts)'], ['KO01', 'Créer un ordre interne'],
  ['OB52', 'Ouvrir ou fermer les périodes comptables'], ['FAGL_FCV', 'Évaluer les postes en devises'], ['FAGLGVTR', 'Reporter les soldes sur le nouvel exercice'],
];
const CLES = [['40', 'Débit d\'un compte général'], ['50', 'Crédit d\'un compte général'], ['01', 'Facture client (débit du client)'], ['11', 'Avoir client (crédit du client)'], ['15', 'Encaissement client (crédit du client)'], ['31', 'Facture fournisseur (crédit du fournisseur)'], ['21', 'Avoir fournisseur (débit du fournisseur)'], ['25', 'Paiement fournisseur (débit du fournisseur)'], ['70', 'Débit d\'une immobilisation (acquisition)'], ['75', 'Crédit d\'une immobilisation (sortie)']];
const TYPES = [['SA', 'Écriture de compte général'], ['KR', 'Facture fournisseur'], ['KG', 'Avoir fournisseur'], ['KZ', 'Paiement fournisseur'], ['DR', 'Facture client'], ['DG', 'Avoir client'], ['DZ', 'Encaissement client'], ['WE', 'Entrée de marchandises (MIGO)'], ['RE', 'Facture contrôlée (MIRO)'], ['WA', 'Sortie de marchandises'], ['AF', 'Amortissements (AFAB)']];
const MODULES = ['FI', 'CO', 'MM', 'SD', 'PP'];
const MOD_Q = [
  ['Saisir les factures fournisseurs et payer les fournisseurs', 0], ['Établir le bilan et le compte de résultat', 0], ['Suivre les immobilisations et leurs amortissements', 0],
  ['Comparer le budget et le réalisé d\'un service', 1], ['Répartir les coûts de l\'informatique sur les autres services', 1], ['Mesurer la marge par produit ou par client', 1],
  ['Créer une commande d\'achat chez un fournisseur', 2], ['Enregistrer la réception de marchandises en stock', 2], ['Gérer les stocks d\'un entrepôt', 2],
  ['Créer une commande client', 3], ['Livrer et facturer un client', 3], ['Calculer un prix de vente avec remise', 3],
  ['Planifier la fabrication dans l\'usine', 4], ['Gérer les ordres de fabrication', 4],
];
const ORGA = ['Mandant', 'Société', 'Périmètre analytique', 'Division', 'Organisation d\'achats'];
const ORGA_Q = [
  ['L\'environnement SAP complet (test, formation ou production), identifié par 3 chiffres', 0], ['Une entité juridique qui établit son propre bilan', 1], ['Le niveau où l\'on enregistre toutes les pièces comptables FI', 1],
  ['Le cadre du contrôle de gestion, qui peut regrouper plusieurs sociétés', 2], ['Une usine, un entrepôt ou un magasin', 3], ['L\'équipe qui négocie avec les fournisseurs', 4],
];
const DONNEES = [['Un fournisseur', 'base'], ['Un compte général', 'base'], ['Un centre de coûts', 'base'], ['Une fiche d\'immobilisation', 'base'], ['Un client', 'base'], ['Une facture fournisseur', 'mvt'], ['Un encaissement client', 'mvt'], ['Une réception de marchandises', 'mvt'], ['Une commande client', 'mvt'], ['Une écriture de régularisation', 'mvt']];
const MSG = [
  ['Un message en vert indique…', ['un succès', 'un avertissement', 'une erreur'], 0],
  ['Un message en rouge indique…', ['un succès', 'un avertissement', 'une erreur bloquante'], 2],
  ['Un message en jaune indique…', ['un succès', 'un avertissement : on peut continuer', 'une erreur bloquante'], 1],
  ['La touche pour afficher la liste des valeurs possibles d\'un champ', ['F1', 'F3', 'F4', 'F8'], 2],
  ['La touche pour obtenir l\'aide sur un champ', ['F1', 'F3', 'F4', 'F8'], 0],
  ['La touche pour revenir à l\'écran précédent', ['F1', 'F3', 'F4', 'F8'], 1],
  ['La touche pour exécuter un rapport', ['F1', 'F3', 'F4', 'F8'], 3],
  ['Le préfixe pour ouvrir une transaction dans une nouvelle fenêtre', ['/n', '/o', '/i', '/x'], 1],
  ['Le préfixe pour ouvrir une transaction dans la même fenêtre', ['/n', '/o', '/i', '/x'], 0],
  ['Le format d\'une date dans SAP GUI (paramétrage français)', ['JJ.MM.AAAA', 'AAAA-MM-JJ', 'MM/JJ/AAAA'], 0],
];

export const generators = {
  module(r) {
    const [t, a] = pick(r, MOD_Q);
    return { statement: 'Quel module SAP utilise-t-on pour cette tâche ?', questions: [{ label: t, kind: 'choice', options: ['FI — comptabilité financière', 'CO — contrôle de gestion', 'MM — achats et stocks', 'SD — ventes', 'PP — production'], answer: a, steps: [R`Module <b>${MODULES[a]}</b>.`, 'FI : vision légale (société, comptes) · CO : pilotage interne · MM : achats/stocks · SD : ventes · PP : production.'] }] };
  },
  tcode(r) {
    const picks = shuffle(r, TCODES).slice(0, 2);
    return { statement: 'Quelle transaction tapes-tu dans le champ de commande ?', questions: picks.map(([c, l]) => ({ label: l, kind: 'texte', answer: c, hint: 'F = finance, K = contrôle de gestion, ME = achats, V = ventes, A = immobilisations ; 01 créer, 02 modifier, 03 afficher.', steps: [R`<code>${c}</code> : ${l.toLowerCase()}.`, 'Le lexique complet est dans Outils.'] })) };
  },
  message(r) {
    const [q, opts, a] = pick(r, MSG);
    return { statement: 'Naviguer dans SAP GUI', questions: [{ label: q, kind: 'choice', options: opts, answer: a, steps: [R`Réponse : <b>${opts[a]}</b>.`, 'Vert = succès (S), jaune = avertissement (W), rouge = erreur (E). F1 aide, F3 retour, F4 valeurs possibles, F8 exécuter.'] }] };
  },
  orga(r) {
    const [t, a] = pick(r, ORGA_Q);
    return { statement: 'De quelle unité organisationnelle s\'agit-il ?', questions: [{ label: t, kind: 'choice', options: ORGA, answer: a, steps: [R`<b>${ORGA[a]}</b>.`, 'Mandant (3 chiffres) > société (juridique, bilan) ; périmètre analytique pour CO ; division = site physique.'] }] };
  },
  donnee(r) {
    const picks = shuffle(r, DONNEES).slice(0, 2);
    return { statement: 'Donnée de base ou donnée de mouvement ?', questions: picks.map(([t, k]) => ({ label: t, kind: 'choice', options: ['Donnée de base (stable, réutilisée)', 'Donnée de mouvement (une opération)'], answer: k === 'base' ? 0 : 1, steps: [k === 'base' ? R`<b>${t}</b> est créé une fois et réutilisé dans de nombreuses opérations : donnée de base.` : R`<b>${t}</b> est une opération datée qui utilise des données de base : donnée de mouvement.`] })) };
  },
  cle(r) {
    const picks = shuffle(r, CLES).slice(0, 2);
    return { statement: 'Quelle clé de comptabilisation SAP correspond à cette ligne ?', questions: picks.map(([c, l]) => ({ label: l, kind: 'texte', answer: c, placeholder: 'Clé', hint: 'Clients : 0x débit, 1x crédit · fournisseurs : 2x débit, 3x crédit · généraux : 40/50 · immobilisations : 70/75.', steps: [R`Clé <b>${c}</b> : ${l.toLowerCase()}.`] })) };
  },
  'type-piece'(r) {
    const [c, l] = pick(r, TYPES);
    return { statement: 'Quel type de pièce SAP (2 lettres) ?', questions: [{ label: l, kind: 'texte', answer: c, placeholder: 'Type', hint: 'K = fournisseur (Kreditor), D = client (Debitor), S = compte général.', steps: [R`Type <b>${c}</b> : ${l.toLowerCase()}.`, 'Les lettres viennent de l\'allemand : Kreditor = fournisseur, Debitor = client.'] }] };
  },
  piece(r) {
    const t = pick(r, [0.2, 0.2, 0.1, 0.055]);
    const ht = step(r, 200, 20000, 10), tva = Math.round(ht * t * 100) / 100, ttc = ht + tva;
    const sens = pick(r, ['f', 'c']);
    if (sens === 'f') {
      return {
        statement: R`Facture d'un fournisseur de fournitures de bureau : ${E(ht)} HT, TVA ${fmt(t * 100, t === 0.055 ? 1 : 0)} %. Saisie dans <code>FB60</code>.`,
        questions: [
          { label: 'Montant TTC saisi dans l\'en-tête (en €)', answer: ttc, unit: '€', decimals: 2, steps: [R`${E(ht)} × ${fmt(1 + t, 3).replace(/0+$/, '')} = <b>${E(ttc, 2)}</b>.`] },
          { label: 'Clé de la ligne fournisseur', kind: 'texte', answer: '31', placeholder: 'Clé', steps: ['Clé 31 : facture fournisseur, au crédit.'] },
          { label: 'Montant de la TVA déductible calculée (en €)', answer: tva, unit: '€', decimals: 2, steps: [R`${E(ht)} × ${fmt(t * 100, t === 0.055 ? 1 : 0)} % = <b>${E(tva, 2)}</b>, au débit (clé 40).`] },
        ],
      };
    }
    return {
      statement: R`Facture à un client pour une prestation : ${E(ht)} HT, TVA ${fmt(t * 100, t === 0.055 ? 1 : 0)} %. Saisie dans <code>FB70</code>.`,
      questions: [
        { label: 'Clé de la ligne client', kind: 'texte', answer: '01', placeholder: 'Clé', steps: ['Clé 01 : facture client, au débit.'] },
        { label: 'Montant au débit du client (en €)', answer: ttc, unit: '€', decimals: 2, steps: [R`Le client doit le TTC : <b>${E(ttc, 2)}</b>.`] },
        { label: 'Montant au crédit du compte de produits (en €)', answer: ht, unit: '€', decimals: 2, steps: [R`Le produit est enregistré HT (clé 50) : <b>${E(ht)}</b> ; la TVA collectée (${E(tva, 2)}) est aussi au crédit (clé 50).`] },
      ],
    };
  },
  p2p(r) {
    const q = step(r, 20, 800, 10), pu = step(r, 2, 90, 0.5), recu = q - (r() < 0.35 ? step(r, 5, Math.max(5, q / 2), 5) : 0);
    const gr = recu * pu;
    return {
      statement: R`Commande de ${fmt(q, 0)} articles à ${E(pu, 2)} HT. La réception (<code>MIGO</code>) porte sur ${fmt(recu, 0)} articles. La facture du fournisseur, arrivée ensuite, correspond exactement à la quantité reçue (TVA 20 %).`,
      questions: [
        { label: 'Montant au crédit du compte EM/FR à la réception (en €)', answer: gr, unit: '€', decimals: 2, hint: 'On valorise la quantité réellement reçue, au prix de la commande.', steps: [R`${fmt(recu, 0)} × ${E(pu, 2)} = <b>${E(gr, 2)}</b> (débit stock, crédit EM/FR).`] },
        { label: 'Montant au crédit du fournisseur dans MIRO (en €)', answer: gr * 1.2, unit: '€', decimals: 2, steps: [R`${E(gr, 2)} HT + TVA 20 % = <b>${E(gr * 1.2, 2)}</b>. Le compte EM/FR est débité de ${E(gr, 2)} et se retrouve soldé.`] },
      ],
    };
  },
  o2c(r) {
    const q = step(r, 10, 500, 5), pv = step(r, 20, 150, 1), cu = Math.round(pv * (0.4 + r() * 0.35) * 2) / 2;
    return {
      statement: R`Vente de ${fmt(q, 0)} produits à ${E(pv)} HT pièce (TVA 20 %). Coût en stock : ${E(cu, 2)} par pièce.`,
      questions: [
        { label: 'Sortie de stock lors de la livraison (en €)', answer: q * cu, unit: '€', decimals: 2, steps: [R`${fmt(q, 0)} × ${E(cu, 2)} = <b>${E(q * cu, 2)}</b> : débit coût des ventes, crédit stock (pièce WA).`] },
        { label: 'Montant débité au client à la facturation (en €)', answer: q * pv * 1.2, unit: '€', decimals: 2, steps: [R`${fmt(q, 0)} × ${E(pv)} × 1,2 = <b>${E(q * pv * 1.2, 2)}</b> (clé 01).`] },
        { label: 'Marge de la vente (en €)', answer: q * (pv - cu), unit: '€', decimals: 2, steps: [R`Chiffre d'affaires HT ${E(q * pv)} − coût ${E(q * cu, 2)} = <b>${E(q * (pv - cu), 2)}</b>.`] },
      ],
    };
  },
  'amort-sap'(r) {
    const n = pick(r, [3, 4, 5, 8, 10]), B = step(r, 1200, 60000, 120);
    const y = int(r, 1, n - 1);
    return {
      statement: R`Une immobilisation de ${E(B)} HT est mise en service le 1er janvier N, clé d'amortissement linéaire, durée ${n} ans. Le programme <code>AFAB</code> tourne chaque mois.`,
      questions: [
        { label: 'Dotation mensuelle comptabilisée par AFAB (en €)', answer: B / n / 12, unit: '€', decimals: 2, steps: [R`Annuelle : ${E(B)} / ${n} = ${E(B / n, 2)} ; mensuelle : / 12 = <b>${E(B / n / 12, 2)}</b>.`] },
        { label: R`VNC affichée dans AW01N après ${y} an${y > 1 ? 's' : ''} (en €)`, answer: B - y * B / n, unit: '€', decimals: 2, steps: [R`Cumul : ${y} × ${E(B / n, 2)} = ${E(y * B / n, 2)}. VNC = ${E(B)} − ${E(y * B / n, 2)} = <b>${E(B - y * B / n, 2)}</b>.`] },
      ],
    };
  },
  'ecart-co'(r) {
    const bud = step(r, 1000, 40000, 100), real = Math.round(bud * (0.75 + r() * 0.5) / 10) * 10, e = real - bud;
    return {
      statement: R`Centre de coûts ${pick(r, ['MKT-300 (marketing)', 'LOG-400 (logistique)', 'RH-500 (ressources humaines)', 'IT-200 (informatique)'])} : budget du mois ${E(bud)}, réalisé ${E(real)}.`,
      questions: [
        { label: 'Écart réalisé − budget (en €)', answer: e, unit: '€', decimals: 0, steps: [R`${E(real)} − ${E(bud)} = <b>${E(e)}</b>.`] },
        { label: 'Écart en % du budget', answer: e / bud * 100, unit: '%', decimals: 2, steps: [R`${E(e)} / ${E(bud)} = <b>${fmt(e / bud * 100, 2)} %</b> : ${e > 0 ? 'défavorable (dépense supérieure au budget)' : e < 0 ? 'favorable (dépense inférieure au budget)' : 'conforme au budget'}.`] },
      ],
    };
  },
  repartition(r) {
    const key = pick(r, [['m²', 'de surface'], ['postes', 'de postes de travail'], ['salariés', "d'effectif"], ['heures', "d'heures d'utilisation"]]);
    const names = ['Ventes', 'Production', 'Administration', 'Logistique'];
    const vals = names.map(() => step(r, 5, 300, 5));
    const tot = vals.reduce((a, x) => a + x, 0);
    const total = Math.round(tot * step(r, 10, 120, 1) / 100) * 100;
    const i = int(r, 0, 3);
    return {
      statement: R`Le centre « Services généraux » a coûté ${E(total)}. On le répartit au prorata ${key[1]} : ${names.map((n, j) => `${n} ${fmt(vals[j], 0)} ${key[0]}`).join(', ')}.`,
      questions: [
        { label: R`Montant imputé au centre ${names[i]} (en €)`, answer: total * vals[i] / tot, unit: '€', decimals: 2, steps: [R`Total de la clé : ${fmt(tot, 0)} ${key[0]}.`, R`${E(total)} × ${fmt(vals[i], 0)} / ${fmt(tot, 0)} = <b>${E(total * vals[i] / tot, 2)}</b>.`, 'Dans SAP : cycle d\'imputation exécuté avec KSU5.'] },
      ],
    };
  },
};
