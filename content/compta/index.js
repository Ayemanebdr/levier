// Matière : Comptabilité approfondie (Gestion comptable et financière)
import chapitres from './chapitres.js';
import ex from './exercices.js';
import quiz from './quiz.js';
import fiches from './fiches.js';
import pcg from './pcg.js';
import { notions, generators } from './generateurs.js';
import { pick } from '../../js/util.js';

export default {
  id: 'compta',
  name: 'Comptabilité approfondie',
  short: 'Compta',
  school: 'IGENSIA — M1 Expert financier',
  icon: 'scale',
  color: 'sky',
  // Date d'évaluation non communiquée : l'utilisateur peut la fixer dans Progression.
  exam: null,
  sources: [
    { title: 'Gestion comptable et financière — support de cours (V. Edmond)', file: 'Support cours (126 pages)' },
    { title: 'Principes comptables — plan de cours et exemples', file: 'Principes comptables' },
    { title: "Support d'exercices — principes comptables", file: 'Exercices bilan, compte de résultat, journal, TVA' },
    { title: 'Exercices bilan et compte de résultat (Rémy, MIXA, Cartier…)', file: 'Exercices scannés' },
    { title: 'Applications Bosco, Dauphin, Treny', file: 'Applications du cours' },
    { title: 'Plan comptable général 2025', file: 'Liste des comptes' },
  ],
  chapters: chapitres,
  sets: ex.sets,
  exercises: ex.exercices,
  quiz,
  cards: fiches,
  notions,
  generators,
  pcg,
  tools: 'compta',
  mainSet: 'cr',
  weights: { resultat: 2, bilan: 1.5, tva: 1.5 },
  focus: { label: 'Bilan + compte de résultat', chapters: ['bilan', 'resultat'] },
  retryTip: 'Vérifie le classement (bilan ou résultat ? HT ou TTC ?) et réessaie.',
  examRules: ['Durée conseillée : <b>60 minutes</b> (chrono affiché).', 'Calculatrice autorisée. Le plan de comptes reste accessible dans Outils.', 'Montants en euros ; une perte ou un crédit de TVA se tape en négatif.', 'Pour un compte, 3 à 6 chiffres sont acceptés (607 ou 607000).'],
  examBlueprint: r => ['bilan-equilibre', 'resultat-cr', 'variation-stock', 'tva-decaisser', pick(r, ['amort-lineaire', 'amort-degressif']), 'depreciation-creance', 'ecriture', pick(r, ['is-pme', 'tva-ht-ttc', 'compte-pcg'])],
  plan: [
    { id: 'c1', title: 'Bases et bilan', items: [['Lire les chapitres 1 et 2', '#/cours/principes'], ['Exercices bilan 1 à 5', '#/exercices?set=bilan'], ['Quiz « Le bilan »', '#/quiz/bilan']] },
    { id: 'c2', title: 'Compte de résultat', items: [['Lire le chapitre 3', '#/cours/resultat'], ['Exercices 1 à 4 + Bosco', '#/exercices?set=cr'], ['Entraînement « Variation de stock »', '#/entrainement/variation-stock']] },
    { id: 'c3', title: 'Synthèse bilan + résultat', items: [['Rémy, MIXA, Cartier', '#/exercices?set=synthese'], ['Entraînement « Calculer un résultat »', '#/entrainement/resultat-cr'], ['Fiches bilan et résultat', '#/fiches']] },
    { id: 'c4', title: 'Fonctionnement des comptes', items: [['Lire le chapitre 4', '#/cours/comptes'], ['Domi, Dupuis, Leconte', '#/exercices?set=comptes'], ['Entraînement « Trouver le bon compte »', '#/entrainement/compte-pcg']] },
    { id: 'c5', title: 'La TVA', items: [['Lire le chapitre 5', '#/cours/tva'], ['Thierry, Treny, Dutoit, Mougin, Tournier', '#/exercices?set=tva'], ['Entraînement « TVA à décaisser »', '#/entrainement/tva-decaisser']] },
    { id: 'c6', title: 'Amortissements et dépréciations', items: [['Lire les chapitres 6 et 7', '#/cours/amortissements'], ['Exercices amortissements + Perrier', '#/exercices?set=amort'], ['Entraînement « Amortissement dégressif »', '#/entrainement/amort-degressif']] },
    { id: 'c7', title: 'Clôture et examen blanc', items: [['Lire le chapitre 8', '#/cours/cloture'], ['Examen blanc chronométré', '#/examen'], ['Revoir les erreurs', '#/suivi']] },
  ],
  dayJ: [['Relire les fiches (10 min)', '#/fiches/formulaire'], ['Les pièges TVA et bilan', '#/cours/tva/tva-exigibilite']],
};
