// Matière : Mathématiques financières
import chapitres from './chapitres.js';
import ex from './exercices.js';
import quiz from './quiz.js';
import fiches from './fiches.js';
import { notions, generators } from './generateurs.js';
import { pick } from '../../js/util.js';

export default {
  // Formules du brouillon (bouton « Formule »)
  templates: [
    ['Valeur acquise', 'Vn = C * (1 + t)^n'],
    ['Capital', 'C = Vn * (1 + t)^-n'],
    ['Taux', 't = (Vn / C)^(1/n) - 1'],
    ['Durée', 'n = ln(Vn / C) / ln(1 + t)'],
    ['Taux équivalent', 't2 = (1 + t1)^(n1/n2) - 1'],
    ['Taux moyen', 'tm = (P1 / P0)^(1/n) - 1'],
    ['Discriminant', 'D = b^2 - 4*a*c'],
  ],
  id: 'maths-fi',
  name: 'Mathématiques financières',
  short: 'Maths fi',
  school: 'IGENSIA — M1 Expert financier',
  accent: '#c2410c',
  // Évaluation annoncée : mercredi 9 décembre 2026
  exam: { date: '2026-12-09', label: 'Évaluation de mathématiques financières' },
  sources: [
    { title: 'Rappels mathématiques', date: '7 octobre 2026', file: 'RAPPEL_MATHS_FI_7_OCTO_2026.docx' },
    { title: 'Cours OFLT (intérêts composés)', date: '27 octobre 2026', file: 'COURS_OFLT_M1_27_OCTO.docx' },
    { title: 'TD Opérations financières à long terme', date: '27 octobre 2026', file: 'EXO_OFLT_27_OCTO_26.pdf' },
  ],
  chapters: chapitres,
  sets: ex.sets,
  exercises: ex.exercices,
  quiz,
  cards: fiches,
  notions,
  generators,
  icon: 'sigma',
  color: 'orange',
  mainSet: 'td',
  weights: { interets: 2 },
  focus: { label: 'Tout « Intérêts composés »', chapters: ['interets'] },
  retryTip: 'Vérifie les unités (taux et durée) et réessaie.',
  examRules: ['Durée conseillée : <b>60 minutes</b> (chrono affiché).', 'Calculatrice autorisée — utilise la tienne, comme le jour J.', 'Arrondis à 2 décimales (3 pour les petits taux).', "Un écart d'arrondi est accepté, comme par un correcteur."],
  examBlueprint: r => ['taux-eq', 'valeur-acquise', 'trouver-t', 'trouver-n', 'actualisation', 'probleme', 'pct-moyen', pick(r, ['suites', 'pct-global', 'second-degre'])],
  plan: [
    { id: 't1', title: "Rappels d'algèbre", items: [['Lire le chapitre 1', '#/cours/rappels'], ['Exercices Rappels I.1 à I.6', '#/exercices?set=rappels'], ['Quiz chapitre 1', '#/quiz/rappels']] },
    { id: 't2', title: 'Pourcentages & suites', items: [['Lire les chapitres 2 et 3', '#/cours/pourcentages'], ['Exercices II et III des rappels', '#/exercices?set=rappels'], ['Quiz pourcentages + suites', '#/quiz/pourcentages']] },
    { id: 't3', title: 'Valeur acquise & taux équivalents', items: [['Lire Intérêts composés §1 à 4', '#/cours/interets'], ['TD I et II + exemples du cours', '#/exercices/td1'], ['10 questions « Taux équivalents »', '#/entrainement/taux-eq']] },
    { id: 't4', title: 'Trouver t, n et actualiser', items: [['Lire §5 et 6', '#/cours/interets/ic-applications'], ['TD III, IV, VII', '#/exercices/td3'], ['Entraînement « Trouver la durée »', '#/entrainement/trouver-n']] },
    { id: 't5', title: 'Les problèmes du TD', items: [['Lire la méthode §7', '#/cours/interets/ic-problemes'], ['TD V, VI, VIII, IX', '#/exercices/td5'], ['Bonus B6 à B8', '#/exercices/b6']] },
    { id: 't6', title: 'Mélange & automatismes', items: [['Entraînement mixte (20 questions)', '#/entrainement'], ['Quiz Intérêts composés', '#/quiz/interets'], ['Fiches mémo : toutes', '#/fiches']] },
    { id: 't7', title: 'Examen blanc', items: [['Examen blanc chronométré', '#/examen'], ['Revoir les erreurs', '#/suivi'], ['Fiches à revoir', '#/fiches']] },
  ],
  dayJ: [['Relire le formulaire (10 min)', '#/fiches/formulaire'], ['Calculatrice : vérifier les parenthèses', '#/cours/rappels/r-calculatrice']],
};
