// Matière : SAP S/4HANA pour la finance (FI/CO) — cours pour débutant complet.
import chapitres from './chapitres.js';
import ex from './exercices.js';
import quiz from './quiz.js';
import fiches from './fiches.js';
import { notions, generators, TCODES } from './generateurs.js';
import { pick } from '../../js/util.js';

export default {
  templates: [
    ['HT → TTC (en-tête FB60)', 'HT = \ntaux = 0,2\nTVA = HT * taux\nTTC = HT + TVA'],
    ['TTC → HT', 'TTC = \nHT = TTC / 1,2\nTVA = TTC - HT'],
    ['Réception (MIGO)', 'quantite = \nprix_commande = \nEM_FR = quantite * prix_commande'],
    ['Écart de prix (MIRO)', 'quantite = \nprix_commande = \nprix_facture = \necart = (prix_facture - prix_commande) * quantite'],
    ['Solde EM/FR', 'receptions = \nfactures = \nsolde = receptions - factures // ≠ 0 : à justifier'],
    ['Écart budget (CO)', 'budget = \nreel = \necart = reel - budget\necart_pct = ecart / budget * 100'],
    ['Répartition analytique', 'montant = \ncle_A = \ncle_B = \npart_A = montant * cle_A / (cle_A + cle_B)\npart_B = montant - part_A'],
  ],
  sheetHint: `Brouillon : note tes étapes et tes calculs.
Chaque ligne de calcul est calculée toute seule :

HT = 5000
TTC = HT * 1,2
ecart = (12,8 - 12,5) * 400

Le bouton « Formule » insère un calcul à compléter.`,
  id: 'sap',
  name: 'SAP pour la finance',
  short: 'SAP',
  school: 'Formation personnelle — SAP S/4HANA FI/CO',
  icon: 'monitor',
  color: 'green',
  exam: null,
  sources: [
    { title: 'Cours rédigé pour Levier (bases SAP S/4HANA FI/CO)', file: 'Cours Levier' },
    { title: 'SAP Learning — parcours gratuits (learning.sap.com)', file: 'Pour aller plus loin' },
  ],
  chapters: chapitres,
  sets: ex.sets,
  exercises: ex.exercices,
  quiz,
  cards: fiches,
  notions,
  generators,
  tcodes: TCODES,
  tools: 'sap',
  mainSet: 'fi',
  weights: { fi: 2, integration: 2, co: 1.5 },
  focus: { label: 'FI + achats/ventes', chapters: ['fi', 'integration'] },
  retryTip: 'Relis la fiche du chapitre (clés, types de pièces, transactions) et réessaie.',
  exLead: 'Des cas pratiques d’entreprise : quelle transaction, quelle clé, quels montants dans les pièces.',
  examRules: ['Durée conseillée : <b>45 minutes</b>.', 'Pour un code (transaction, clé, type de pièce), tape-le tel quel : FB60, 31, KR.', 'Montants en euros, calculatrice autorisée.', 'Le lexique des transactions reste dans Outils, mais essaie sans !'],
  examBlueprint: r => ['tcode', 'cle', 'type-piece', 'piece', 'p2p', 'o2c', pick(r, ['ecart-co', 'repartition']), pick(r, ['orga', 'amort-sap', 'module'])],
  plan: [
    { id: 's1', title: 'Découvrir et naviguer', items: [['Lire les chapitres 1 et 2', '#/cours/decouvrir'], ['Exercices Bases 1 et 2', '#/exercices?set=bases'], ['Entraînement « Codes de transaction »', '#/entrainement/tcode']] },
    { id: 's2', title: 'Structure et données de base', items: [['Lire les chapitres 3 et 4', '#/cours/organisation'], ['Exercice Bases 3', '#/exercices/s3'], ['Quiz « Données de base »', '#/quiz/donnees']] },
    { id: 's3', title: 'Comptabilité financière', items: [['Lire le chapitre 5', '#/cours/fi'], ['Exercices FI 1 à 3', '#/exercices?set=fi'], ['Entraînement « Clés de comptabilisation »', '#/entrainement/cle']] },
    { id: 's4', title: 'Achats et ventes intégrés', items: [['Lire le chapitre 6', '#/cours/integration'], ['Exercices Processus 1 à 3', '#/exercices?set=processus'], ['Entraînement « Achats : MIGO et MIRO »', '#/entrainement/p2p']] },
    { id: 's5', title: 'Immobilisations et contrôle de gestion', items: [['Lire les chapitres 7 et 8', '#/cours/immos'], ['Exercices Processus 4 et CO 1-2', '#/exercices?set=co'], ['Entraînement « Répartition de coûts »', '#/entrainement/repartition']] },
    { id: 's6', title: 'Clôture et bilan', items: [['Lire les chapitres 9 et 10', '#/cours/cloture'], ['Exercice CO 3', '#/exercices/c3'], ['Examen blanc', '#/examen']] },
  ],
  dayJ: null,
};
