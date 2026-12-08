// Matière : SAP S/4HANA pour la finance (FI/CO) — cours pour débutant complet.
import chapitres from './chapitres.js';
import ex from './exercices.js';
import quiz from './quiz.js';
import fiches from './fiches.js';
import { notions, generators, TCODES } from './generateurs.js';
import { pick } from '../../js/util.js';

export default {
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
