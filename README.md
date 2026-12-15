# Levier — réviser, maîtriser, réussir

Application de révision (PWA) pour le **M1 Expert financier (IGENSIA)**.
Installable sur PC et téléphone, fonctionne hors ligne, se met à jour toute seule à chaque publication.

## Ce qu'elle contient (matière : Mathématiques financières)
- **Cours expliqué** — 4 chapitres (rappels d'algèbre, pourcentages, suites, intérêts composés), exemples résolus pas à pas, illustrations interactives.
- **Exercices corrigés** — TD OFLT I à IX, applications du cours, rappels, et 12 exercices bonus. Vérification automatique, indice, correction étape par étape.
- **Entraînement illimité** — 13 notions, énoncés générés avec de nouveaux nombres et corrigé détaillé.
- **Quiz**, **fiches mémo** (répétition espacée), **formulaire imprimable**, **examen blanc** chronométré noté sur 20, **calculatrice financière**, **suivi** de progression et **plan de révision** jusqu'à l'évaluation.

## Ajouter une matière
Chaque matière a sa propre interface : on adapte les outils au contenu (calculs, écritures, droit, logiciel…).
Champs utiles dans `content/<id>/index.js` :
- `templates` / `sheetHint` : formules du bouton « Formule » du brouillon et exemple affiché (propres à la matière ; vide = bouton masqué).
- `tools` : page Outils dédiée (`'compta'` plan de comptes + calculs, `'sap'` lexique des transactions) ; sinon calculatrice financière.
- `pcg` : plan de comptes, qui active la saisie d'écritures avec libellé automatique.
- Types de questions : nombre (défaut), `kind:'compte'`, `kind:'choice'`, `kind:'texte'`, `kind:'ecriture'` (journal : `lines: [[compte, débit, crédit], …]`).
- Partout : bouton « Demander à Claude » (énoncé + correction copiés en Markdown).

1. Créer `content/<id-matiere>/` sur le modèle de `content/maths-fi/` (chapitres, exercices, quiz, fiches, générateurs).
2. L'ajouter dans `content/registry.js`.
3. Incrémenter `VERSION` dans `sw.js` puis publier.

Aucune étape de build : HTML/CSS/JS natifs, KaTeX et polices embarqués.
