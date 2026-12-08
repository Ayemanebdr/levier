// Matières disponibles dans Levier.
// Pour ajouter une matière : créer content/<id>/index.js (même structure que maths-fi), puis l'ajouter ici.
import mathsFi from './maths-fi/index.js';
import compta from './compta/index.js';
import sap from './sap/index.js';

export const subjects = [mathsFi, compta, sap];
export const upcoming = [];
