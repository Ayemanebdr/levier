// Matière : Mathématiques financières
import chapitres from './chapitres.js';
import ex from './exercices.js';
import quiz from './quiz.js';
import fiches from './fiches.js';
import { notions, generators } from './generateurs.js';

export default {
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
};
