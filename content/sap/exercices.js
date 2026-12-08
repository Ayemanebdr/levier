// Exercices SAP : cas pratiques d'entreprise. Réponses calculées ; kind 'texte' = code (transaction, clé, type de pièce).
const R = String.raw;
const f2 = x => x.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ /g, ' ');

const sets = {
  bases: { label: 'Bases : navigation et structure', short: 'Bases' },
  fi: { label: 'Saisies en comptabilité (FI)', short: 'FI' },
  processus: { label: 'Achats, ventes et immobilisations', short: 'Processus' },
  co: { label: 'Contrôle de gestion (CO) et clôture', short: 'CO' },
};

const exercices = [
  // ═════════ BASES
  {
    id: 's1', set: 'bases', num: '1', chapter: 'naviguer', level: 1, notions: ['tcode'],
    title: 'Premier jour dans SAP',
    statement: R`C'est ton premier jour de stage chez Lumio France (société FR01). Ta tutrice te demande d'ouvrir plusieurs écrans dans SAP GUI. Indique à chaque fois ce que tu tapes dans le champ de commande.`,
    questions: [
      { label: R`1/ Ouvrir la saisie d'une écriture de compte général, depuis le menu d'accueil`, kind: 'texte', answer: 'FB50', steps: [R`<code>FB50</code> : saisie d'une écriture sur comptes généraux (pièce de type SA).`] },
      { label: R`2/ Tu es déjà dans FB50 et tu veux ouvrir l'affichage d'une pièce (FB03) dans une NOUVELLE fenêtre`, kind: 'texte', answer: '/oFB03', placeholder: 'Commande', hint: 'Le préfixe /o ouvre une nouvelle session.', steps: [R`<code>/oFB03</code> : le préfixe <b>/o</b> ouvre une nouvelle session ; <b>/n</b> remplacerait l'écran en cours (et abandonnerait ta saisie).`] },
      { label: R`3/ Revenir au menu d'accueil en abandonnant l'écran en cours`, kind: 'texte', answer: '/n', placeholder: 'Commande', steps: [R`<code>/n</code> seul ramène au menu d'accueil SAP Easy Access.`] },
      { label: R`4/ Quelle touche affiche la liste des valeurs possibles d'un champ (pour trouver un compte) ?`, kind: 'texte', answer: 'F4', placeholder: 'Touche', steps: [R`<b>F4</b> : aide à la recherche. <b>F1</b> donne l'aide sur le champ, <b>F3</b> revient en arrière, <b>F8</b> exécute.`] },
    ],
  },
  {
    id: 's2', set: 'bases', num: '2', chapter: 'naviguer', level: 1, notions: ['message'],
    title: 'Lire les messages de SAP',
    statement: R`Pendant tes saisies, la barre d'état affiche différents messages. Pour chacun, dis ce qu'il signifie.`,
    questions: [
      { label: R`1/ « Pièce 1900000234 enregistrée dans la société FR01 » en vert`, kind: 'choice', options: ['Succès : la saisie est terminée', 'Avertissement : à vérifier', 'Erreur : saisie bloquée'], answer: 0, steps: [R`Message de <b>succès</b> (S). Note le numéro de pièce : il te servira à la retrouver avec FB03.`] },
      { label: R`2/ « Le solde dans la devise de transaction n'est pas nul » en rouge`, kind: 'choice', options: ['Succès : la saisie est terminée', 'Avertissement : on peut continuer avec Entrée', 'Erreur : il faut corriger avant d\'enregistrer'], answer: 2, steps: [R`Erreur (E) : total débit ≠ total crédit. Il manque une ligne ou un montant est faux. SAP refuse toute pièce déséquilibrée.`] },
      { label: R`3/ « Période 11 non ouverte pour la société FR01 » : que faire en premier ?`, kind: 'choice', options: ['Recommencer la saisie à l\'identique', 'Vérifier la date comptable (la période de novembre est fermée)', 'Changer de mandant'], answer: 1, steps: [R`La date comptable tombe dans une période fermée (transaction OB52). On utilise une date dans la période ouverte, ou on demande la réouverture au responsable comptable.`] },
    ],
  },
  {
    id: 's3', set: 'bases', num: '3', chapter: 'organisation', level: 2, notions: ['orga'],
    title: "Cartographier l'entreprise",
    statement: R`Le groupe Lumio possède deux entités juridiques : Lumio France SAS et Lumio Belgique SA. La France a une usine à Lyon et un entrepôt à Paris ; la Belgique a un site à Bruxelles. Le contrôle de gestion suit les deux pays ensemble. Tout est dans le mandant 100.`,
    questions: [
      { label: R`1/ Combien de sociétés (company codes) faut-il créer ?`, answer: 2, unit: '', decimals: 0, steps: [R`Une société par <b>entité juridique</b> qui établit son bilan : FR01 et BE01.`] },
      { label: R`2/ Combien de divisions (plants) ?`, answer: 3, unit: '', decimals: 0, steps: [R`Une division par <b>site physique</b> : Lyon, Paris, Bruxelles.`] },
      { label: R`3/ Combien de périmètres analytiques (controlling areas) ?`, answer: 1, unit: '', decimals: 0, steps: [R`Le contrôle de gestion suit les deux pays ensemble : <b>un seul</b> périmètre analytique, auquel on rattache FR01 et BE01 (même plan de comptes et même variante d'exercice).`] },
      { label: R`4/ Avec la variante d'exercice K4, combien de périodes comptables au total ?`, answer: 16, unit: '', decimals: 0, steps: [R`12 périodes mensuelles + 4 périodes spéciales (13 à 16) pour les écritures de clôture = <b>16</b>.`] },
    ],
  },

  // ═════════ FI
  {
    id: 'f1', set: 'fi', num: '1', chapter: 'fi', level: 2, notions: ['cle', 'piece'],
    title: 'Saisir une facture fournisseur (FB60)',
    statement: R`Lumio France reçoit la facture n° HON-7781 du cabinet Audit Plus (fournisseur 300045) : honoraires 2 400 € HT, TVA 20 %. La charge concerne le service comptabilité (centre de coûts FIN-100), compte 622600.`,
    questions: [
      { label: R`1/ Quelle transaction utilises-tu (facture sans commande) ?`, kind: 'texte', answer: 'FB60', steps: [R`<code>FB60</code> : facture fournisseur, type de pièce KR. (Si la facture correspondait à une commande, ce serait <code>MIRO</code>.)`] },
      { label: R`2/ Montant TTC à saisir dans l'en-tête (en €)`, answer: 2880, unit: '€', decimals: 2, steps: [R`$2\,400 \times 1{,}20 = 2\,880$ €. Dans FB60, on saisit le montant <b>TTC</b> de la facture dans l'en-tête.`] },
      { label: R`3/ Clé de comptabilisation de la ligne fournisseur`, kind: 'texte', answer: '31', placeholder: 'Clé', steps: [R`<b>31</b> : facture fournisseur, au <b>crédit</b> du compte fournisseur (qui met à jour le collectif 401000).`] },
      { label: R`4/ Clé de la ligne d'honoraires (charge au débit)`, kind: 'texte', answer: '40', placeholder: 'Clé', steps: [R`<b>40</b> : débit d'un compte général. La TVA déductible (480 €) est aussi au débit, clé 40, calculée automatiquement grâce au code TVA.`] },
      { label: R`5/ Quel objet analytique est obligatoire sur la ligne de charge ?`, kind: 'choice', options: ['Un centre de coûts', 'Une division', 'Un mandant'], answer: 0, steps: [R`Compte de charges primaires → imputation analytique obligatoire : ici le <b>centre de coûts FIN-100</b>. L'écriture apparaît aussitôt en CO.`] },
    ],
  },
  {
    id: 'f2', set: 'fi', num: '2', chapter: 'fi', level: 2, notions: ['cle', 'type-piece'],
    title: "Reconstituer une pièce comptable",
    statement: R`Voici des lignes vues dans <code>FB03</code> pour la pièce 1800000412 :<table class="tbl"><thead><tr><th>Clé</th><th>Compte</th><th>Montant</th></tr></thead><tbody><tr><td>01</td><td>Client 200087</td><td>6 600,00</td></tr><tr><td>50</td><td>707000 Ventes</td><td>5 500,00</td></tr><tr><td>50</td><td>445710 TVA collectée</td><td>1 100,00</td></tr></tbody></table>`,
    questions: [
      { label: R`1/ La ligne client est-elle au débit ou au crédit ?`, kind: 'choice', options: ['Débit', 'Crédit'], answer: 0, steps: [R`Clé <b>01</b> : facture client, <b>débit</b> du client. Les clés 0x sont au débit, 1x au crédit.`] },
      { label: R`2/ Type de pièce le plus probable (facture client saisie en FI)`, kind: 'texte', answer: 'DR', placeholder: 'Type', steps: [R`<b>DR</b> : facture client (saisie par FB70). Une facture venant de SD aurait le type RV.`] },
      { label: R`3/ Taux de TVA appliqué (en %)`, answer: 20, unit: '%', decimals: 1, steps: [R`$1\,100 / 5\,500 = 0{,}20$, soit <b>20 %</b>.`] },
      { label: R`4/ Le client paie. Clé de comptabilisation de la ligne client à l'encaissement`, kind: 'texte', answer: '15', placeholder: 'Clé', steps: [R`<b>15</b> : encaissement, au crédit du client. La banque est débitée (clé 40). Transaction <code>F-28</code>, type de pièce DZ.`] },
    ],
  },
  {
    id: 'f3', set: 'fi', num: '3', chapter: 'fi', level: 2, notions: ['tcode'],
    title: 'Retrouver et corriger une erreur',
    statement: R`Un collègue a saisi le loyer de décembre (3 000 €) sur le mauvais centre de coûts. Il te demande de l'aider à vérifier puis à corriger.`,
    questions: [
      { label: R`1/ Transaction pour afficher la pièce à partir de son numéro`, kind: 'texte', answer: 'FB03', steps: [R`<code>FB03</code> : afficher une pièce (FB02 permet de modifier seulement certains champs, comme les textes).`] },
      { label: R`2/ Transaction pour annuler la pièce par une extourne`, kind: 'texte', answer: 'FB08', steps: [R`<code>FB08</code> : extourne. On ne supprime jamais une pièce : on passe l'écriture inverse, puis on ressaisit correctement. La piste d'audit est conservée.`] },
      { label: R`3/ Transaction pour lister les postes du compte général 613200 (loyers)`, kind: 'texte', answer: ['FBL3N', 'FBL3H'], steps: [R`<code>FBL3N</code> : postes individuels d'un compte général (en Fiori : « Gérer les écritures de journal »). FBL1N = fournisseurs, FBL5N = clients.`] },
    ],
  },

  // ═════════ PROCESSUS
  {
    id: 'p1', set: 'processus', num: '1', chapter: 'integration', level: 2, notions: ['p2p'],
    title: 'Procure-to-Pay complet',
    statement: R`Lumio France commande 400 abat-jour à 12,50 € HT (commande ME21N). Le 3 décembre, 400 abat-jour sont reçus. Le 10 décembre arrive la facture : 400 × 12,50 € HT + TVA 20 %.`,
    questions: [
      { label: R`1/ Transaction de la réception de marchandises`, kind: 'texte', answer: 'MIGO', steps: [R`<code>MIGO</code>, mouvement 101 (entrée de marchandises sur commande).`] },
      { label: R`2/ Montant au crédit du compte d'attente EM/FR (GR/IR) à la réception (en €)`, answer: 400 * 12.5, unit: '€', decimals: 2, steps: [R`$400 \times 12{,}50 = 5\,000$ € : débit stock, crédit EM/FR (pièce de type WE).`] },
      { label: R`3/ Transaction pour enregistrer la facture du fournisseur`, kind: 'texte', answer: 'MIRO', steps: [R`<code>MIRO</code> : contrôle des factures (rapprochement avec la commande et la réception).`] },
      { label: R`4/ Montant au crédit du fournisseur dans la pièce MIRO (en €)`, answer: 5000 * 1.2, unit: '€', decimals: 2, steps: [R`Facture TTC : $5\,000 \times 1{,}2 = 6\,000$ €. Écriture : EM/FR débité de 5 000 € (il est soldé), TVA déductible 1 000 €, fournisseur crédité de 6 000 €.`] },
      { label: R`5/ Solde du compte EM/FR après les deux étapes (en €)`, answer: 0, unit: '€', decimals: 2, steps: [R`Crédit 5 000 € à la réception, débit 5 000 € à la facture : <b>solde nul</b>. Tout est cohérent.`] },
    ],
  },
  {
    id: 'p2', set: 'processus', num: '2', chapter: 'integration', level: 3, notions: ['p2p'],
    title: 'Analyser le compte EM/FR à la clôture',
    statement: R`Au 31 décembre, le compte EM/FR (GR/IR) de Lumio France présente un solde <b>créditeur de 8 200 €</b>. L'analyse montre : une réception de 7 000 € (3 décembre) dont la facture n'est pas arrivée, et une réception de 1 200 € (30 décembre) non facturée non plus.`,
    questions: [
      { label: R`1/ Que représente ce solde créditeur ?`, kind: 'choice', options: ['Des factures reçues mais pas encore livrées', 'Des marchandises reçues dont la facture n\'est pas arrivée', 'Une erreur de TVA'], answer: 1, steps: [R`Un solde <b>créditeur</b> du compte EM/FR = des réceptions sans facture. C'est l'équivalent des <b>factures non parvenues</b> (FNP) de la comptabilité française.`] },
      { label: R`2/ Montant des factures non parvenues à justifier (en €)`, answer: 8200, unit: '€', decimals: 2, steps: [R`$7\,000 + 1\,200 = 8\,200$ €. Le contrôleur vérifie chaque ligne (relance du fournisseur, quantité reçue exacte) et les reclasse au bilan en dettes fournisseurs (factures non parvenues).`] },
    ],
  },
  {
    id: 'p3', set: 'processus', num: '3', chapter: 'integration', level: 2, notions: ['o2c'],
    title: 'Order-to-Cash et marge',
    statement: R`Un magasin commande 120 lampes à 48 € HT. Le coût en stock est de 27,50 € par lampe. TVA 20 %.`,
    questions: [
      { label: R`1/ Transaction de création de la commande client`, kind: 'texte', answer: 'VA01', steps: [R`<code>VA01</code> (SD). Puis livraison <code>VL01N</code> et facturation <code>VF01</code>.`] },
      { label: R`2/ Montant de la sortie de stock lors de la livraison (en €)`, answer: 120 * 27.5, unit: '€', decimals: 2, steps: [R`$120 \times 27{,}50 = 3\,300$ € : débit coût des marchandises vendues (clé 81), crédit stock (clé 99). Pièce WA, mouvement 601.`] },
      { label: R`3/ Montant débité au client à la facturation (en €)`, answer: 120 * 48 * 1.2, unit: '€', decimals: 2, steps: [R`$120 \times 48 = 5\,760$ € HT ; TTC $= 5\,760 \times 1{,}2 = 6\,912$ € au débit du client (clé 01).`] },
      { label: R`4/ Marge sur cette vente (en €)`, answer: 120 * (48 - 27.5), unit: '€', decimals: 2, steps: [R`$5\,760 - 3\,300 = 2\,460$ €. CO-PA (comptabilité de résultat) peut afficher cette marge par client ou par produit.`] },
    ],
  },
  {
    id: 'p4', set: 'processus', num: '4', chapter: 'immos', level: 2, notions: ['amort-sap'],
    title: "Le cycle d'un véhicule",
    statement: R`Lumio France achète un véhicule utilitaire de 24 000 € HT, mis en service le 1er janvier N, amorti en linéaire sur 4 ans (catégorie « Véhicules »).`,
    questions: [
      { label: R`1/ Transaction de création de la fiche d'immobilisation`, kind: 'texte', answer: 'AS01', steps: [R`<code>AS01</code> (AS02 modifier, AS03 afficher).`] },
      { label: R`2/ Dotation comptabilisée chaque mois par AFAB (en €)`, answer: 24000 / 4 / 12, unit: '€', decimals: 2, steps: [R`Annuelle : $24\,000 / 4 = 6\,000$ €. Mensuelle : $6\,000 / 12 = 500$ €.`] },
      { label: R`3/ Valeur nette comptable affichée dans AW01N au 31/12/N+1 (en €)`, answer: 24000 - 2 * 6000, unit: '€', decimals: 2, steps: [R`Cumul après 2 ans : 12 000 €. VNC $= 24\,000 - 12\,000 = 12\,000$ €.`] },
      { label: R`4/ Le véhicule est vendu 13 500 € HT le 31/12/N+1. Résultat de cession (en €)`, answer: 13500 - 12000, unit: '€', decimals: 2, steps: [R`Prix − VNC $= 13\,500 - 12\,000 = 1\,500$ € de plus-value. Saisie avec <code>F-92</code> (sortie avec client) : SAP calcule ce résultat automatiquement.`] },
    ],
  },

  // ═════════ CO
  {
    id: 'c1', set: 'co', num: '1', chapter: 'co', level: 2, notions: ['ecart-co'],
    title: 'Analyser un centre de coûts',
    statement: R`Rapport <code>S_ALR_87013611</code>, centre de coûts IT-200 (informatique), novembre :<table class="tbl"><thead><tr><th>Compte</th><th>Budget</th><th>Réalisé</th></tr></thead><tbody><tr><td>Licences logicielles</td><td>4 000</td><td>4 600</td></tr><tr><td>Maintenance</td><td>2 500</td><td>2 100</td></tr><tr><td>Matériel &lt; 500 €</td><td>1 500</td><td>1 950</td></tr></tbody></table>`,
    questions: [
      { label: R`1/ Écart total réalisé − budget (en €)`, answer: (4600 + 2100 + 1950) - (4000 + 2500 + 1500), unit: '€', decimals: 0, steps: [R`Réalisé $= 8\,650$ € ; budget $= 8\,000$ € ; écart $= +650$ €.`] },
      { label: R`2/ Écart en % du budget`, answer: 650 / 8000 * 100, unit: '%', decimals: 2, steps: [R`$650 / 8\,000 = 8{,}13\,\%$ : <b>défavorable</b> (on a dépensé plus que prévu).`] },
      { label: R`3/ Quel compte explique le plus l'écart ?`, kind: 'choice', options: ['Licences logicielles', 'Maintenance', 'Matériel < 500 €'], answer: 0, steps: [R`Licences +600 €, maintenance −400 €, matériel +450 €. Le plus gros écart vient des <b>licences</b>.`] },
      { label: R`4/ Transaction pour voir les factures à l'origine de l'écart sur ce centre`, kind: 'texte', answer: 'KSB1', steps: [R`<code>KSB1</code> : postes individuels réels du centre de coûts. Un double-clic ouvre la pièce FI d'origine.`] },
    ],
  },
  {
    id: 'c2', set: 'co', num: '2', chapter: 'co', level: 2, notions: ['repartition'],
    title: 'Répartir les coûts informatiques',
    statement: R`Le centre IT-200 a coûté 18 000 € en décembre. On le répartit sur les autres centres selon le <b>nombre de postes de travail</b> : Ventes 25, Production 40, Administration 15, Comptabilité 10.`,
    questions: [
      { label: R`1/ Coût par poste de travail (en €)`, answer: 18000 / 90, unit: '€', decimals: 2, steps: [R`Total : $25 + 40 + 15 + 10 = 90$ postes. $18\,000 / 90 = 200$ € par poste.`] },
      { label: R`2/ Montant imputé à la Production (en €)`, answer: 40 * 200, unit: '€', decimals: 2, steps: [R`$40 \times 200 = 8\,000$ €.`] },
      { label: R`3/ Transaction pour exécuter un cycle d'imputation (assessment)`, kind: 'texte', answer: 'KSU5', steps: [R`<code>KSU5</code> : exécution de l'imputation. Les coûts passent par un compte de <b>charges secondaires</b>. (<code>KSV5</code> pour une distribution, qui garde les comptes primaires.)`] },
      { label: R`4/ Solde du centre IT-200 après l'imputation (en €)`, answer: 0, unit: '€', decimals: 2, steps: [R`Les 18 000 € ont été entièrement répartis : $18\,000 - (5\,000 + 8\,000 + 3\,000 + 2\,000) = 0$.`] },
    ],
  },
  {
    id: 'c3', set: 'co', num: '3', chapter: 'cloture', level: 2, notions: ['tcode'],
    title: 'Planifier la clôture de décembre',
    statement: R`Tu aides le contrôleur de gestion à préparer la clôture de décembre. Pour chaque tâche, donne la transaction.`,
    questions: [
      { label: R`1/ Lancer les amortissements du mois`, kind: 'texte', answer: 'AFAB', steps: [R`<code>AFAB</code>, d'abord en test, puis en mise à jour.`] },
      { label: R`2/ Réévaluer les dettes et créances en devises étrangères`, kind: 'texte', answer: 'FAGL_FCV', steps: [R`<code>FAGL_FCV</code> : évaluation des postes en devises à la clôture.`] },
      { label: R`3/ Fermer la période de décembre`, kind: 'texte', answer: 'OB52', steps: [R`<code>OB52</code> : ouverture/fermeture des périodes comptables.`] },
      { label: R`4/ Reporter les soldes sur le nouvel exercice`, kind: 'texte', answer: 'FAGLGVTR', steps: [R`<code>FAGLGVTR</code> : report à nouveau des soldes (comptes de bilan) et solde du résultat.`] },
      { label: R`5/ Charge à payer de 900 € saisie au 31.12 : à quelle date SAP passera-t-il l'extourne si on choisit le 1er jour de N+1 ?`, kind: 'choice', options: ['31.12.N', '01.01.N+1', '31.01.N+1'], answer: 1, steps: [R`L'extourne automatique est datée du <b>01.01.N+1</b> : la charge est dans N, et elle sera neutralisée en janvier quand la vraie facture arrivera.`] },
    ],
  },
];

export default { sets, exercices };
