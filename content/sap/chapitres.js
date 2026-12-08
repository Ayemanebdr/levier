// Cours « SAP pour la finance » : de zéro à l'utilisation courante de SAP S/4HANA en FI/CO.
// Écrit pour un débutant qui n'a jamais utilisé SAP. Conventions identiques aux autres matières.
const R = String.raw;

/** Pièce comptable SAP : lignes [clé, compte, libellé, débit, crédit] */
function piece(title, head, lines) {
  const f = v => (v === '' || v == null ? '' : Number(v).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ /g, ' '));
  return `<div class="sapdoc"><div class="sd-h"><b>${title}</b><span>${head}</span></div><table class="jnl"><thead><tr><th>Clé</th><th>Compte</th><th>Libellé</th><th>Débit</th><th>Crédit</th></tr></thead><tbody>${lines.map(([k, c, l, d, cr]) => `<tr><td class="cd">${k}</td><td class="cc">${c}</td><td>${l}</td><td class="m">${f(d)}</td><td class="m">${f(cr)}</td></tr>`).join('')}</tbody></table></div>`;
}
/** Petit écran SAP GUI stylisé */
function ecran(tcode, title, fields, msg) {
  return `<div class="sapgui"><div class="sg-bar"><span class="sg-cmd">${tcode}</span><span class="sg-t">${title}</span></div><div class="sg-body">${fields.map(([l, v, req]) => `<div class="sg-f"><label>${l}</label><span class="${req ? 'req' : ''}">${v}</span></div>`).join('')}</div>${msg ? `<div class="sg-msg ${msg[0]}">${msg[1]}</div>` : ''}</div>`;
}
/** Chaîne de processus */
function flux(steps) {
  return `<div class="flux">${steps.map(([t, s, c]) => `<div class="fx"><b>${t}</b><span>${s}</span>${c ? `<code>${c}</code>` : ''}</div>`).join('<i>→</i>')}</div>`;
}

export default [
  // ───────────────────────────────────────── 1
  {
    id: 'decouvrir', num: 1, title: 'Découvrir SAP', subtitle: "Ce qu'est un ERP, pourquoi SAP est partout en finance",
    icon: 'building-2', color: 'sky', source: 'Cours Levier · bases SAP S/4HANA',
    sections: [
      {
        id: 'd-erp', title: "Un ERP, c'est quoi ?",
        html: R`
<p>Dans une entreprise sans ERP, chaque service a son propre logiciel : les achats ont leur outil, les ventes un autre, la comptabilité un troisième. Résultat : on ressaisit les mêmes informations plusieurs fois, les chiffres ne concordent pas, et il faut des jours pour savoir où en est l'entreprise.</p>
<div class="box def"><h4>ERP (Enterprise Resource Planning) — en français PGI</h4><p>Un <strong>progiciel de gestion intégré</strong> : un seul logiciel, avec <strong>une seule base de données</strong>, qui couvre tous les services de l'entreprise (achats, ventes, stocks, production, RH, finance…). Une information saisie une fois est disponible partout.</p></div>
<div class="exemple"><h4>Ce que « intégré » veut dire concrètement</h4><ol class="steps">
<li>Le magasinier enregistre la réception de 100 pièces dans SAP.</li>
<li>Au même instant, le stock augmente <strong>et</strong> une écriture comptable est générée automatiquement (stock au débit, compte d'attente fournisseur au crédit).</li>
<li>Le contrôleur de gestion voit déjà l'impact dans ses rapports, sans que personne n'ait rien ressaisi.</li></ol></div>
<div class="box astuce"><h4>Pourquoi c'est important pour toi</h4><p>En finance d'entreprise (comptabilité, contrôle de gestion, analyse financière), la majorité des grandes et moyennes entreprises utilisent un ERP, et SAP est le plus répandu. Savoir naviguer dans SAP et comprendre d'où viennent les chiffres est une compétence très recherchée en stage et en alternance.</p></div>`,
      },
      {
        id: 'd-sap', title: 'SAP, ses versions et ses modules',
        html: R`
<p><strong>SAP</strong> est un éditeur allemand (fondé en 1972) et le nom de son ERP. Tu entendras plusieurs noms de versions :</p>
<table class="tbl"><thead><tr><th>Nom</th><th>Ce que c'est</th></tr></thead><tbody>
<tr><td><b>SAP R/3</b>, puis <b>SAP ECC</b></td><td>L'ancienne génération, encore utilisée dans beaucoup d'entreprises. La maintenance standard d'ECC s'arrête fin 2027.</td></tr>
<tr><td><b>SAP S/4HANA</b></td><td>La génération actuelle, sur la base de données en mémoire <b>SAP HANA</b> (très rapide). C'est celle que ce cours présente.</td></tr>
<tr><td>S/4HANA <b>Cloud Public Edition</b></td><td>Version en ligne standardisée, mise à jour par SAP.</td></tr>
<tr><td>S/4HANA <b>Cloud Private Edition</b> / on-premise</td><td>Version plus personnalisable, hébergée pour une seule entreprise.</td></tr></tbody></table>
<p>SAP est découpé en <strong>modules</strong>, chacun correspondant à un domaine :</p>
<div class="types">
<div class="type"><h4>Finance</h4><p><b>FI</b> (Financial Accounting) : comptabilité générale, clients, fournisseurs, immobilisations, banque.<br><b>CO</b> (Controlling) : contrôle de gestion, centres de coûts, ordres internes, rentabilité.</p></div>
<div class="type"><h4>Logistique</h4><p><b>MM</b> (Materials Management) : achats et stocks.<br><b>SD</b> (Sales and Distribution) : ventes et facturation.<br><b>PP</b> (Production Planning) : production.</p></div></div>
<div class="box rappel"><h4>FI + CO = « FICO »</h4><p>Dans les offres d'emploi, « SAP FI/CO » ou « SAP FICO » désigne la partie finance. C'est la partie la plus utile pour un profil contrôle de gestion / finance d'entreprise.</p></div>`,
      },
      {
        id: 'd-processus', title: 'Les trois grands processus',
        html: R`
<p>Un utilisateur de SAP ne pense pas en « modules » mais en <strong>processus</strong> de bout en bout. Trois processus concernent directement la finance :</p>
<h4 class="mini">Procure-to-Pay (P2P) : de l'achat au paiement</h4>
${flux([['Demande d\'achat', 'un service exprime un besoin', 'ME51N'], ['Commande', 'envoyée au fournisseur', 'ME21N'], ['Réception', 'les marchandises arrivent', 'MIGO'], ['Facture', 'contrôlée et enregistrée', 'MIRO'], ['Paiement', 'le fournisseur est payé', 'F110']])}
<h4 class="mini">Order-to-Cash (O2C) : de la commande client à l'encaissement</h4>
${flux([['Commande client', 'le client commande', 'VA01'], ['Livraison', 'sortie de stock', 'VL01N'], ['Facturation', 'la facture client', 'VF01'], ['Encaissement', 'le client paie', 'F-28']])}
<h4 class="mini">Record-to-Report (R2R) : de l'écriture aux états financiers</h4>
${flux([['Écritures', 'opérations courantes', 'FB50'], ['Clôture', 'amortissements, provisions…', 'AFAB'], ['Contrôle', 'analyses, écarts', 'KSB1'], ['Reporting', 'bilan, compte de résultat', 'F.01']])}
<div class="box astuce"><h4>Ce qu'il faut retenir</h4><p>Les codes sous chaque étape (ME21N, MIGO, MIRO…) sont des <strong>codes de transaction</strong>. Tu les découvres au chapitre suivant : c'est la façon la plus rapide d'ouvrir un écran dans SAP.</p></div>`,
      },
    ],
  },

  // ───────────────────────────────────────── 2
  {
    id: 'naviguer', num: 2, title: 'Naviguer dans SAP', subtitle: 'Se connecter, utiliser les transactions et Fiori, lire les messages',
    icon: 'layout-grid', color: 'violet', source: 'Cours Levier · bases SAP S/4HANA',
    sections: [
      {
        id: 'n-connexion', title: 'Se connecter',
        html: R`
<p>Il existe deux façons d'utiliser SAP S/4HANA :</p>
<div class="types">
<div class="type"><h4>SAP GUI (l'interface classique)</h4><p>Un logiciel installé sur le poste, avec des écrans gris et des codes de transaction. Très utilisé par les comptables et les contrôleurs, rapide une fois maîtrisé.</p></div>
<div class="type"><h4>SAP Fiori (l'interface moderne)</h4><p>Une interface web en <strong>tuiles</strong> (comme un smartphone), dans le navigateur. Chaque tuile ouvre une application : « Gérer les écritures de journal », « Créer une facture fournisseur »…</p></div></div>
<p>Pour se connecter avec SAP GUI, on choisit d'abord le <strong>système</strong> dans le SAP Logon, puis on saisit :</p>
${ecran('SAP', 'Connexion', [['Mandant', '100', true], ['Utilisateur', 'ABADAROU', true], ['Mot de passe', '••••••••', true], ['Langue', 'FR', false]])}
<div class="box def"><h4>Le mandant (client, en anglais)</h4><p>Un numéro à 3 chiffres (ex. 100, 200, 800). C'est le niveau le plus haut de SAP : un environnement complet et étanche. Souvent : un mandant de <strong>test</strong>, un mandant de <strong>formation</strong>, un mandant de <strong>production</strong> (les vraies données). Vérifie toujours dans quel mandant tu travailles !</p></div>`,
      },
      {
        id: 'n-transactions', title: 'Les codes de transaction',
        html: R`
<p>Chaque écran de SAP GUI a un <strong>code de transaction</strong> (T-code) : 4 à 8 caractères, par exemple <code>FB50</code> (saisir une écriture comptable). On le tape dans le <strong>champ de commande</strong>, en haut à gauche.</p>
<table class="tbl"><thead><tr><th>Tu tapes…</th><th>Effet</th></tr></thead><tbody>
<tr><td><code>FB50</code></td><td>ouvre la transaction (depuis le menu d'accueil)</td></tr>
<tr><td><code>/nFB50</code></td><td>quitte l'écran en cours et ouvre FB50 dans la <b>même</b> fenêtre</td></tr>
<tr><td><code>/oFB50</code></td><td>ouvre FB50 dans une <b>nouvelle</b> fenêtre (session)</td></tr>
<tr><td><code>/n</code></td><td>revient au menu d'accueil (abandonne la saisie en cours)</td></tr>
<tr><td><code>/nend</code> · <code>/nex</code></td><td>se déconnecter (avec confirmation · sans confirmation)</td></tr></tbody></table>
<div class="box methode"><h4>Comprendre la logique des codes</h4><ul>
<li>La première lettre indique souvent le domaine : <b>F</b> = finance (FB50, FB60), <b>K</b> = contrôle de gestion (KS01, KSB1), <b>ME</b> = achats (ME21N), <b>V</b> = ventes (VA01), <b>A</b> = immobilisations (AS01).</li>
<li>Les chiffres suivent souvent la logique <b>01 = créer, 02 = modifier, 03 = afficher</b> : AS01 / AS02 / AS03, KS01 / KS02 / KS03.</li>
<li>Un <b>N</b> final signale une version plus récente (ME21N, MIGO, FBL3N).</li></ul></div>
<div class="box astuce"><h4>Ne retiens pas tout par cœur</h4><p>Mets tes transactions en <strong>favoris</strong> (menu Favoris → Ajouter). En entreprise, on utilise au quotidien une quinzaine de transactions seulement. L'onglet Outils de Levier contient un lexique des transactions utiles en finance.</p></div>`,
      },
      {
        id: 'n-ecrans', title: 'Lire et remplir un écran',
        html: R`
${ecran('FB50', 'Saisie d\'une écriture comptable : société FR01', [['Date de pièce', '08.12.2026', true], ['Date comptable', '08.12.2026', true], ['Référence', 'FAC-2026-118', false], ['Devise', 'EUR', true], ['Texte d\'en-tête', 'Loyer décembre', false]], ['s', 'Pièce 100000045 enregistrée dans la société FR01'])}
<table class="tbl"><thead><tr><th>Touche</th><th>Rôle</th></tr></thead><tbody>
<tr><td><b>Entrée</b></td><td>valider et faire contrôler la saisie (sans enregistrer)</td></tr>
<tr><td><b>F1</b></td><td>aide sur le champ où se trouve le curseur</td></tr>
<tr><td><b>F4</b></td><td>liste des valeurs possibles (aide à la recherche) : indispensable pour trouver un compte, un fournisseur…</td></tr>
<tr><td><b>F3</b></td><td>retour à l'écran précédent</td></tr>
<tr><td><b>F8</b></td><td>exécuter (lancer un rapport)</td></tr>
<tr><td><b>Ctrl + S</b></td><td>enregistrer</td></tr></tbody></table>
<div class="box def"><h4>Les messages de la barre d'état (en bas de l'écran)</h4><ul>
<li><span class="dot g"></span><b>Succès (S, vert)</b> : l'action a réussi, souvent avec un numéro de pièce. <b>Note ce numéro.</b></li>
<li><span class="dot y"></span><b>Avertissement (W, jaune)</b> : SAP signale un point à vérifier ; Entrée permet de continuer.</li>
<li><span class="dot r"></span><b>Erreur (E, rouge)</b> : impossible de continuer tant que le problème n'est pas corrigé.</li></ul></div>
<div class="box piege"><h4>Les réflexes du débutant</h4><ul><li>Un champ <b>obligatoire</b> est signalé (case cochée ou fond coloré) : SAP refuse d'enregistrer s'il est vide.</li><li>Lis toujours le message de la barre d'état avant de recommencer : il dit exactement ce qui bloque.</li><li>Les dates s'écrivent au format JJ.MM.AAAA.</li></ul></div>`,
      },
    ],
  },

  // ───────────────────────────────────────── 3
  {
    id: 'organisation', num: 3, title: "La structure de l'entreprise dans SAP", subtitle: 'Mandant, société, périmètre analytique, plan de comptes, exercice',
    icon: 'network', color: 'orange', source: 'Cours Levier · bases SAP S/4HANA',
    sections: [
      {
        id: 'o-unites', title: 'Les unités organisationnelles',
        html: R`
<p>Avant toute saisie, SAP doit savoir <strong>dans quelle entité</strong> tu travailles. L'entreprise est représentée par des <strong>unités organisationnelles</strong> emboîtées :</p>
<div class="orgtree">
<div class="ot l1"><b>Mandant 100</b><span>tout le groupe dans SAP</span></div>
<div class="ot-row">
<div class="ot l2"><b>Société FR01</b><span>Lumio France SAS</span></div>
<div class="ot l2"><b>Société BE01</b><span>Lumio Belgique SA</span></div></div>
<div class="ot-row">
<div class="ot l3"><b>Division 1000</b><span>usine de Lyon</span></div>
<div class="ot l3"><b>Division 1100</b><span>entrepôt de Paris</span></div>
<div class="ot l3"><b>Division 2000</b><span>site de Bruxelles</span></div></div>
<div class="ot l2b"><b>Périmètre analytique 1000</b><span>regroupe FR01 et BE01 pour le contrôle de gestion</span></div></div>
<table class="tbl"><thead><tr><th>Unité</th><th>Ce que c'est</th><th>Format</th></tr></thead><tbody>
<tr><td><b>Mandant</b></td><td>le niveau le plus haut, un environnement SAP complet</td><td>3 chiffres</td></tr>
<tr><td><b>Société</b> (company code)</td><td>une entité juridique qui établit son propre bilan et son compte de résultat (une SAS, une SA…). Niveau central de FI.</td><td>4 caractères</td></tr>
<tr><td><b>Périmètre analytique</b> (controlling area)</td><td>le cadre du contrôle de gestion (CO) ; il peut regrouper plusieurs sociétés</td><td>4 caractères</td></tr>
<tr><td><b>Division</b> (plant)</td><td>un site physique : usine, entrepôt, magasin (logistique MM/PP)</td><td>4 caractères</td></tr>
<tr><td><b>Organisation d'achats</b> / <b>organisation commerciale</b></td><td>les équipes qui achètent (MM) / qui vendent (SD)</td><td>4 caractères</td></tr></tbody></table>
<div class="box piege"><h4>Société ≠ division</h4><p>La <b>société</b> est juridique (elle a un bilan). La <b>division</b> est physique (un lieu). Une société peut avoir plusieurs divisions ; une division appartient à une seule société.</p></div>`,
      },
      {
        id: 'o-parametres', title: 'Plan de comptes, exercice et périodes',
        html: R`
<p>Chaque société est rattachée à trois paramètres essentiels pour la comptabilité :</p>
<div class="box def"><h4>Le plan de comptes</h4><p>La liste des comptes généraux utilisables. Plusieurs sociétés peuvent partager le même plan de comptes (ex. un plan de groupe). En France, les numéros reprennent souvent le PCG : 607000, 401000, 512000…</p></div>
<div class="box def"><h4>La variante d'exercice</h4><p>Elle définit l'exercice comptable : sa durée et ses <strong>périodes</strong>. La variante courante <code>K4</code> = année civile, <strong>12 périodes</strong> mensuelles + <strong>4 périodes spéciales</strong> (13 à 16) réservées aux écritures de clôture. Soit 16 périodes au total.</p></div>
<div class="box def"><h4>Les périodes ouvertes et fermées</h4><p>On ne peut comptabiliser que dans une période <strong>ouverte</strong>. À la fin de chaque mois, la comptabilité ferme la période (transaction <code>OB52</code>) pour que plus personne ne modifie les chiffres d'un mois clôturé.</p></div>
<div class="exemple"><h4>Un message d'erreur classique</h4><ol class="steps">
<li>Tu saisis une facture datée du 28.11.2026 le 5 décembre.</li>
<li>SAP affiche en rouge : « Période 11 non ouverte pour la société FR01 ».</li>
<li>Ce n'est pas une panne : la période de novembre est fermée. Il faut soit utiliser une date comptable dans la période ouverte (décembre), soit demander au responsable comptable de rouvrir novembre.</li></ol></div>
<div class="box rappel"><h4>Date de pièce et date comptable</h4><p>La <b>date de pièce</b> est la date de la facture (le document d'origine). La <b>date comptable</b> détermine la <b>période</b> dans laquelle l'écriture est enregistrée. Elles peuvent être différentes.</p></div>`,
      },
    ],
  },

  // ───────────────────────────────────────── 4
  {
    id: 'donnees', num: 4, title: 'Les données de base', subtitle: 'Comptes généraux, partenaires, comptes collectifs, centres de coûts',
    icon: 'folder-open', color: 'green', source: 'Cours Levier · bases SAP S/4HANA',
    sections: [
      {
        id: 'db-types', title: 'Données de base et données de mouvement',
        html: R`
<div class="types">
<div class="type"><h4>Données de base (master data)</h4><p>Les informations <strong>stables</strong>, créées une fois et réutilisées : un compte général, un fournisseur, un client, un article, un centre de coûts, une immobilisation.</p></div>
<div class="type"><h4>Données de mouvement (transaction data)</h4><p>Les <strong>opérations</strong> du quotidien, qui utilisent les données de base : une facture, un paiement, une commande, une réception.</p></div></div>
<div class="box astuce"><h4>Pourquoi c'est important</h4><p>Une facture fournisseur reprend automatiquement l'adresse, les conditions de paiement et le compte bancaire du fournisseur depuis sa fiche. Une donnée de base fausse (mauvais IBAN, mauvais compte) se propage dans toutes les opérations : c'est pour cela que leur création est très contrôlée.</p></div>`,
      },
      {
        id: 'db-comptes', title: 'Le compte général',
        html: R`
<p>Un compte général (G/L account) se crée et s'affiche avec la transaction <code>FS00</code>. Sa fiche a deux niveaux :</p>
<table class="tbl"><thead><tr><th>Niveau</th><th>Contenu</th><th>Exemple</th></tr></thead><tbody>
<tr><td><b>Plan de comptes</b> (commun à toutes les sociétés qui l'utilisent)</td><td>numéro, libellé, <b>type de compte</b> (bilan ou résultat)</td><td>607000 « Achats de marchandises », compte de résultat</td></tr>
<tr><td><b>Société</b> (propre à chaque société)</td><td>devise, gestion des postes ouverts, <b>compte collectif</b>, groupe de statut de zone…</td><td>dans FR01 : devise EUR</td></tr></tbody></table>
<div class="box def"><h4>Les types de comptes en S/4HANA</h4><ul>
<li><b>Compte de bilan</b> : son solde est reporté d'un exercice à l'autre (banque, fournisseurs…).</li>
<li><b>Compte de résultat — charges ou produits primaires</b> : charges et produits venant de l'extérieur (achats, salaires, ventes). Ils alimentent aussi le contrôle de gestion.</li>
<li><b>Compte de résultat — charges secondaires</b> : comptes utilisés uniquement en contrôle de gestion pour les répartitions internes.</li></ul>
<p>Dans S/4HANA, les anciennes « natures comptables » du contrôle de gestion sont devenues de simples comptes généraux de ce type : tout est géré dans <code>FS00</code>.</p></div>`,
      },
      {
        id: 'db-partenaires', title: 'Clients, fournisseurs et comptes collectifs',
        html: R`
<div class="box def"><h4>Le partenaire commercial (Business Partner)</h4><p>Dans S/4HANA, clients et fournisseurs se créent avec une seule transaction : <code>BP</code>. Une même personne morale peut avoir le <b>rôle</b> fournisseur, client, ou les deux. Les anciennes transactions (FK01, FD01, XK01…) sont remplacées par BP.</p></div>
<p>Chaque fournisseur et chaque client a son propre <strong>compte auxiliaire</strong> (un numéro, ex. fournisseur 300045). Mais le bilan n'affiche pas 2 000 fournisseurs : il affiche un total.</p>
<div class="box formule"><h4>Le compte collectif (reconciliation account)</h4><p>Chaque fiche fournisseur indique un <strong>compte collectif</strong> du grand livre (ex. 401000 Fournisseurs). Quand on enregistre une facture sur le fournisseur 300045, SAP met <strong>automatiquement</strong> à jour le compte 401000.</p>
<p class="c">Σ comptes auxiliaires fournisseurs = solde du compte collectif 401000</p></div>
<div class="box piege"><h4>On ne saisit jamais directement sur un compte collectif</h4><p>Le compte 401000 est mis à jour uniquement via les comptes fournisseurs. C'est ce qui garantit que la comptabilité générale et les comptes auxiliaires sont toujours d'accord.</p></div>`,
      },
      {
        id: 'db-co', title: 'Les données de base du contrôle de gestion',
        html: R`
<table class="tbl"><thead><tr><th>Objet</th><th>Rôle</th><th>Transaction</th></tr></thead><tbody>
<tr><td><b>Centre de coûts</b></td><td>un lieu où naissent des coûts : un service (comptabilité, informatique, atelier). On y suit les charges et on les compare au budget.</td><td><code>KS01</code></td></tr>
<tr><td><b>Centre de profit</b></td><td>une partie de l'entreprise dont on mesure le résultat (une ligne de produits, une région).</td><td><code>KE51</code></td></tr>
<tr><td><b>Ordre interne</b></td><td>suivre les coûts d'un projet ou d'un événement limité dans le temps (un salon, une campagne marketing, une réparation).</td><td><code>KO01</code></td></tr>
<tr><td><b>Hiérarchie standard</b></td><td>l'arborescence qui range tous les centres de coûts d'un périmètre analytique.</td><td>—</td></tr></tbody></table>
<div class="box astuce"><h4>Le réflexe du contrôleur de gestion</h4><p>Toute charge enregistrée en FI sur un compte de charges primaires doit être <strong>imputée</strong> à un objet analytique (souvent un centre de coûts). Sans cela, SAP bloque l'écriture : « Indiquez une imputation ».</p></div>`,
      },
    ],
  },

  // ───────────────────────────────────────── 5
  {
    id: 'fi', num: 5, title: 'La comptabilité financière (FI)', subtitle: 'Pièces, clés de comptabilisation, types de pièces, journal universel',
    icon: 'receipt', color: 'coral', source: 'Cours Levier · bases SAP S/4HANA',
    sections: [
      {
        id: 'fi-piece', title: 'Le principe de la pièce',
        html: R`
<div class="box def"><h4>Pas d'écriture sans pièce</h4><p>Dans SAP, toute écriture est enregistrée sous forme de <strong>pièce comptable</strong> (journal entry), qui reçoit un numéro unique. Une pièce est composée d'un <strong>en-tête</strong> et d'au moins <strong>deux lignes</strong> (postes). Comme en comptabilité classique, <strong>total débit = total crédit</strong>, sinon SAP refuse d'enregistrer.</p></div>
<div class="types">
<div class="type"><h4>L'en-tête de pièce</h4><p>Société · date de pièce · date comptable (→ période) · <b>type de pièce</b> · devise · référence (n° de facture) · texte d'en-tête.</p></div>
<div class="type"><h4>Les postes (lignes)</h4><p>Pour chaque ligne : <b>clé de comptabilisation</b> · compte · montant · code TVA · imputation analytique (centre de coûts…) · texte.</p></div></div>
<div class="box piege"><h4>Corriger une erreur</h4><p>Une pièce enregistrée ne se supprime pas : on l'<strong>annule</strong> avec une pièce d'extourne (transaction <code>FB08</code>), qui passe l'écriture inverse. La trace reste visible : c'est une exigence d'audit.</p></div>`,
      },
      {
        id: 'fi-cles', title: 'Clés de comptabilisation et types de pièces',
        html: R`
<p>La <strong>clé de comptabilisation</strong> (posting key) est un code à 2 chiffres qui dit à SAP, pour chaque ligne : <b>débit ou crédit</b> et <b>quel type de compte</b> (général, client, fournisseur, immobilisation).</p>
<table class="tbl"><thead><tr><th>Clé</th><th>Sens</th><th>Compte</th><th>Utilisation</th></tr></thead><tbody>
<tr><td><b>40</b></td><td>débit</td><td>compte général</td><td>charge, TVA déductible, banque qui augmente…</td></tr>
<tr><td><b>50</b></td><td>crédit</td><td>compte général</td><td>produit, TVA collectée, banque qui diminue…</td></tr>
<tr><td><b>01</b></td><td>débit</td><td>client</td><td>facture client</td></tr>
<tr><td><b>11</b></td><td>crédit</td><td>client</td><td>avoir client</td></tr>
<tr><td><b>15</b></td><td>crédit</td><td>client</td><td>encaissement du client</td></tr>
<tr><td><b>31</b></td><td>crédit</td><td>fournisseur</td><td>facture fournisseur</td></tr>
<tr><td><b>21</b></td><td>débit</td><td>fournisseur</td><td>avoir fournisseur</td></tr>
<tr><td><b>25</b></td><td>débit</td><td>fournisseur</td><td>paiement du fournisseur</td></tr>
<tr><td><b>70</b> / <b>75</b></td><td>débit / crédit</td><td>immobilisation</td><td>acquisition / sortie d'une immobilisation</td></tr></tbody></table>
<div class="box astuce"><h4>L'astuce pour les retenir</h4><p>Clients : <b>0x</b> au débit, <b>1x</b> au crédit. Fournisseurs : <b>2x</b> au débit, <b>3x</b> au crédit. Comptes généraux : <b>40</b> débit, <b>50</b> crédit. Les transactions récentes (FB50, FB60, FB70) choisissent la clé pour toi, mais elle apparaît dans la pièce.</p></div>
<p>Le <strong>type de pièce</strong> (2 lettres) classe les pièces et définit leur plage de numéros :</p>
<table class="tbl"><thead><tr><th>Type</th><th>Pièce</th><th>Type</th><th>Pièce</th></tr></thead><tbody>
<tr><td><b>SA</b></td><td>écriture de compte général</td><td><b>DR</b></td><td>facture client</td></tr>
<tr><td><b>KR</b></td><td>facture fournisseur</td><td><b>DG</b></td><td>avoir client</td></tr>
<tr><td><b>KG</b></td><td>avoir fournisseur</td><td><b>DZ</b></td><td>encaissement client</td></tr>
<tr><td><b>KZ</b></td><td>paiement fournisseur</td><td><b>AA</b> / <b>AF</b></td><td>immobilisation / amortissements</td></tr>
<tr><td><b>WE</b></td><td>entrée de marchandises (MIGO)</td><td><b>RE</b></td><td>facture contrôlée (MIRO)</td></tr>
<tr><td><b>WA</b></td><td>sortie de marchandises</td><td><b>RV</b></td><td>facture de vente transférée de SD</td></tr></tbody></table>`,
      },
      {
        id: 'fi-saisies', title: 'Les saisies de base',
        html: R`
<p>Trois transactions « Enjoy » couvrent l'essentiel des saisies manuelles :</p>
<table class="tbl"><thead><tr><th>Transaction</th><th>Saisie</th><th>Type de pièce par défaut</th></tr></thead><tbody>
<tr><td><code>FB50</code></td><td>écriture sur comptes généraux</td><td>SA</td></tr>
<tr><td><code>FB60</code></td><td>facture fournisseur (sans commande)</td><td>KR</td></tr>
<tr><td><code>FB70</code></td><td>facture client (sans SD)</td><td>DR</td></tr></tbody></table>
<div class="exemple"><h4>Facture d'un cabinet d'expertise comptable : 1 500 € HT, TVA 20 %</h4><ol class="steps">
<li>Transaction <code>FB60</code>, société FR01. En-tête : fournisseur 300045, date de pièce = date de la facture, montant TTC <b>1 800 €</b>, code TVA « déductible 20 % ».</li>
<li>Ligne de charge : compte 622600 « Honoraires », 1 500 €, centre de coûts <b>FIN-100</b> (service comptabilité).</li>
<li>SAP calcule la TVA (300 €), vérifie l'équilibre, puis enregistre : « Pièce 1900000234 enregistrée ».</li></ol></div>
${piece('Pièce 1900000234 · type KR', 'Société FR01 · 08.12.2026 · réf. HON-7781', [['31', '300045', 'Cabinet Audit Plus (→ collectif 401000)', '', 1800], ['40', '622600', 'Honoraires · CC FIN-100', 1500, ''], ['40', '445660', 'TVA déductible (calculée)', 300, '']])}
<div class="box rappel"><h4>Consulter</h4><p><code>FB03</code> : afficher une pièce. <code>FBL3N</code> : postes d'un compte général. <code>FBL1N</code> : postes d'un fournisseur. <code>FBL5N</code> : postes d'un client. En Fiori : « Gérer les écritures de journal ».</p></div>`,
      },
      {
        id: 'fi-acdoca', title: 'Le journal universel',
        html: R`
<div class="box def"><h4>Une seule table pour toute la finance</h4><p>Dans l'ancien SAP (ECC), la comptabilité générale, les clients, les fournisseurs, les immobilisations et le contrôle de gestion stockaient leurs données dans des tables séparées, qu'il fallait réconcilier. Dans S/4HANA, toutes les lignes sont stockées dans une seule table : le <strong>journal universel</strong> (table <code>ACDOCA</code>).</p></div>
<ul><li><b>Une source unique de vérité</b> : FI et CO ne peuvent plus diverger.</li>
<li><b>Des analyses détaillées</b> : chaque ligne porte à la fois le compte, la société, le centre de coûts, le centre de profit, la division…</li>
<li><b>Une clôture plus rapide</b> : moins de réconciliations.</li></ul>
<div class="box astuce"><h4>À dire en entretien</h4><p>« Dans S/4HANA, le journal universel ACDOCA réunit comptabilité générale et contrôle de gestion dans une même table, ce qui garantit la cohérence FI/CO et accélère la clôture. »</p></div>`,
      },
    ],
  },

  // ───────────────────────────────────────── 6
  {
    id: 'integration', num: 6, title: 'Achats et ventes : la finance intégrée', subtitle: 'Les écritures automatiques de MIGO, MIRO, livraison et facturation',
    icon: 'arrow-left-right', color: 'yellow', source: 'Cours Levier · bases SAP S/4HANA',
    sections: [
      {
        id: 'in-p2p', title: "Procure-to-Pay : ce qui se passe en comptabilité",
        html: R`
<p>Lumio France commande 200 lampes à 30 € HT pièce (6 000 € HT) au fournisseur 300112.</p>
${flux([['Commande', 'aucune écriture', 'ME21N'], ['Réception', 'pièce WE', 'MIGO'], ['Facture', 'pièce RE', 'MIRO'], ['Paiement', 'pièce KZ', 'F110']])}
<div class="exemple"><h4>1. Réception des marchandises : MIGO (mouvement 101)</h4><ol class="steps">
<li>Le magasinier saisit la réception de 200 lampes rattachée à la commande.</li>
<li>SAP passe automatiquement une écriture : le <b>stock</b> augmente au débit, et un compte d'attente <b>« Entrées de marchandises / factures reçues » (EM/FR, GR/IR en anglais)</b> est crédité.</li></ol></div>
${piece('Pièce de stock 5000000871 → pièce FI type WE', 'Réception de 200 lampes à 30 €', [['89', '370000', 'Stock de marchandises', 6000, ''], ['96', '408100', 'Compte d\'attente EM/FR (GR/IR)', '', 6000]])}
<div class="exemple"><h4>2. Facture du fournisseur : MIRO</h4><ol class="steps">
<li>La comptabilité saisit la facture : 6 000 € HT + 1 200 € de TVA = 7 200 € TTC.</li>
<li>SAP contrôle la <b>règle des trois documents</b> (3-way match) : commande = réception = facture (quantités et prix).</li>
<li>L'écriture <b>solde le compte EM/FR</b> et crée la dette fournisseur.</li></ol></div>
${piece('Pièce 5105600455 · type RE', 'Facture fournisseur 300112', [['86', '408100', 'Compte d\'attente EM/FR (soldé)', 6000, ''], ['40', '445660', 'TVA déductible', 1200, ''], ['31', '300112', 'Fournisseur (→ collectif 401000)', '', 7200]])}
<div class="box def"><h4>À quoi sert le compte EM/FR (GR/IR) ?</h4><p>Il fait le lien entre la réception et la facture. S'il reste un solde à la clôture, c'est qu'une marchandise a été reçue sans facture (facture non parvenue) ou facturée sans être reçue. Le contrôleur l'analyse à chaque clôture.</p></div>
<p><b>3. Paiement</b> : le programme de paiement <code>F110</code> sélectionne les factures échues, crée les virements et passe : fournisseur au débit (clé 25), banque au crédit.</p>`,
      },
      {
        id: 'in-o2c', title: 'Order-to-Cash : ce qui se passe en comptabilité',
        html: R`
<p>Lumio France vend 50 lampes à un magasin au prix de 55 € HT (2 750 € HT). Coût de revient en stock : 30 € la lampe.</p>
<div class="exemple"><h4>1. Livraison et sortie de marchandises (mouvement 601)</h4><ol class="steps"><li>Les lampes quittent l'entrepôt : le stock diminue de $50 \times 30 = 1\,500$ €.</li><li>Écriture automatique : <b>coût des marchandises vendues</b> au débit, stock au crédit.</li></ol></div>
${piece('Pièce type WA', 'Sortie de 50 lampes', [['81', '603700', 'Variation des stocks (coût des marchandises vendues)', 1500, ''], ['99', '370000', 'Stock de marchandises', '', 1500]])}
<div class="exemple"><h4>2. Facturation : VF01</h4><ol class="steps"><li>Facture : 2 750 € HT + 550 € de TVA = 3 300 € TTC.</li><li>La facture SD est transférée automatiquement en comptabilité.</li></ol></div>
${piece('Pièce type RV', 'Facture client 200087', [['01', '200087', 'Client (→ collectif 411000)', 3300, ''], ['50', '707000', 'Ventes de marchandises', '', 2750], ['50', '445710', 'TVA collectée', '', 550]])}
<p><b>3. Encaissement</b> (<code>F-28</code>) : banque au débit, client au crédit (clé 15). Marge sur la vente : $2\,750 - 1\,500 = 1\,250$ €.</p>
<div class="box astuce"><h4>La détermination automatique des comptes</h4><p>Personne ne choisit les comptes 310000, 603700 ou 707000 à la main : ils sont paramétrés une fois pour toutes (détermination automatique des comptes). L'utilisateur logistique ne voit que des quantités ; la comptabilité reçoit des écritures correctes.</p></div>`,
      },
    ],
  },

  // ───────────────────────────────────────── 7
  {
    id: 'immos', num: 7, title: 'Les immobilisations (FI-AA)', subtitle: "Fiche d'immobilisation, acquisition, amortissements, sortie",
    icon: 'landmark', color: 'lime', source: 'Cours Levier · bases SAP S/4HANA',
    sections: [
      {
        id: 'aa-fiche', title: "La fiche d'immobilisation",
        html: R`
<p>Chaque bien durable (machine, véhicule, ordinateur) a sa <strong>fiche d'immobilisation</strong>, créée avec <code>AS01</code>. Elle est rangée dans une <strong>catégorie d'immobilisations</strong> (asset class), par exemple « Matériel informatique » ou « Véhicules ».</p>
<div class="box def"><h4>Ce que la catégorie apporte</h4><ul><li>le <b>compte du bilan</b> à utiliser (ex. 218300 Matériel informatique) ;</li><li>les valeurs proposées par défaut : <b>clé d'amortissement</b> (méthode, ex. linéaire) et <b>durée d'utilisation</b>.</li></ul></div>
<div class="box def"><h4>Les domaines d'évaluation</h4><p>Une même immobilisation peut être amortie de plusieurs façons en parallèle : un domaine pour les <b>comptes sociaux</b> (French GAAP), un autre pour les <b>normes IFRS</b> du groupe, un autre pour la <b>fiscalité</b>. SAP calcule chaque domaine séparément.</p></div>`,
      },
      {
        id: 'aa-cycle', title: "Le cycle de vie d'une immobilisation",
        html: R`
${flux([['Création', "fiche d'immobilisation", 'AS01'], ['Acquisition', 'avec facture fournisseur', 'F-90'], ['Amortissements', 'programme mensuel', 'AFAB'], ['Consultation', 'valeurs et plan', 'AW01N'], ['Sortie', 'vente ou mise au rebut', 'ABAVN']])}
<div class="exemple"><h4>Un ordinateur portable de 1 800 € HT, linéaire sur 3 ans</h4><ol class="steps">
<li><code>AS01</code> : création dans la catégorie « Matériel informatique », clé d'amortissement linéaire, durée 3 ans.</li>
<li><code>F-90</code> : acquisition avec la facture du fournisseur ; l'immobilisation est débitée (clé 70) de 1 800 €.</li>
<li>Dotation annuelle : $1\,800 / 3 = 600$ €, soit <b>50 € par mois</b>, comptabilisés chaque mois par le programme <code>AFAB</code>.</li>
<li><code>AW01N</code> (Asset Explorer) : on y lit la valeur d'origine, les amortissements cumulés et la valeur nette comptable, année par année.</li></ol></div>
<div class="box methode"><h4>Le programme d'amortissement AFAB</h4><p>On ne saisit pas les dotations à la main : chaque mois, <code>AFAB</code> calcule et comptabilise les amortissements de toutes les immobilisations (pièces de type AF). On le lance d'abord en <b>test</b>, on vérifie, puis en <b>mise à jour</b>.</p></div>
<div class="box piege"><h4>La sortie d'une immobilisation</h4><p>Vente à un client : <code>F-92</code>. Mise au rebut sans produit : <code>ABAVN</code>. SAP calcule automatiquement la plus ou moins-value (prix de cession − valeur nette comptable).</p></div>`,
      },
    ],
  },

  // ───────────────────────────────────────── 8
  {
    id: 'co', num: 8, title: 'Le contrôle de gestion (CO)', subtitle: 'Centres de coûts, budget, réalisé, écarts, répartitions',
    icon: 'chart-pie', color: 'violet', source: 'Cours Levier · bases SAP S/4HANA',
    sections: [
      {
        id: 'co-role', title: 'FI et CO : deux regards sur les mêmes chiffres',
        html: R`
<div class="types">
<div class="type"><h4>FI : comptabilité financière</h4><p>Regard <b>externe</b> et légal : bilan, compte de résultat, déclarations. Organisée par <b>société</b> et par <b>compte</b>.</p></div>
<div class="type"><h4>CO : contrôle de gestion</h4><p>Regard <b>interne</b> pour piloter : combien coûte chaque service, chaque projet, quelle activité est rentable. Organisé par <b>centre de coûts, ordre, centre de profit</b>.</p></div></div>
<p>Quand une charge est saisie en FI (ex. 1 500 € d'honoraires imputés au centre de coûts FIN-100), elle apparaît <strong>au même moment</strong> en CO sur ce centre de coûts. C'est l'intégration FI/CO.</p>`,
      },
      {
        id: 'co-budget', title: 'Budget, réalisé et écarts',
        html: R`
<p>Le contrôleur saisit un <strong>budget</strong> (plan) par centre de coûts et par compte, avec <code>KP06</code> (ou l'application de planification de son entreprise). Le <strong>réalisé</strong> arrive automatiquement des écritures FI.</p>
<table class="tbl"><thead><tr><th>Centre FIN-100 · décembre</th><th>Budget</th><th>Réalisé</th><th>Écart</th><th>Écart %</th></tr></thead><tbody>
<tr><td>622600 Honoraires</td><td>1 200</td><td>1 500</td><td>+300</td><td>+25,0 %</td></tr>
<tr><td>626000 Télécommunications</td><td>400</td><td>360</td><td>−40</td><td>−10,0 %</td></tr>
<tr><td><b>Total</b></td><td><b>1 600</b></td><td><b>1 860</b></td><td><b>+260</b></td><td><b>+16,3 %</b></td></tr></tbody></table>
<div class="box formule"><h4>Les formules</h4><p class="c">Écart = Réalisé − Budget &nbsp;&nbsp;·&nbsp;&nbsp; Écart % = Écart / Budget × 100</p><p>Pour une charge, un écart <b>positif</b> est <b>défavorable</b> (on a dépensé plus que prévu).</p></div>
<div class="box rappel"><h4>Les rapports du contrôleur</h4><p><code>S_ALR_87013611</code> : centres de coûts, réel / plan / écart. <code>KSB1</code> : postes individuels réels d'un centre de coûts (pour retrouver la facture à l'origine d'un écart, puis ouvrir la pièce FI).</p></div>`,
      },
      {
        id: 'co-repartition', title: 'Les répartitions de coûts',
        html: R`
<p>Certains services (informatique, locaux, direction) travaillent pour les autres. En fin de mois, on <strong>répartit</strong> leurs coûts sur les centres qui en profitent, selon une <strong>clé de répartition</strong> (m², effectifs, heures…).</p>
<div class="types">
<div class="type"><h4>Imputation (assessment)</h4><p><code>KSU5</code> : les coûts sont transférés en bloc sur un <b>compte de charges secondaires</b> (ex. « Refacturation informatique »). Le détail des comptes d'origine n'est pas conservé.</p></div>
<div class="type"><h4>Distribution</h4><p><code>KSV5</code> : les coûts sont transférés en gardant les <b>comptes primaires d'origine</b> (loyer, électricité…).</p></div></div>
<div class="exemple"><h4>Répartir le loyer du siège selon les m²</h4>
<p>Le centre « Locaux » a supporté 24 000 € de loyer. Surfaces : Ventes 300 m², Production 600 m², Administration 300 m².</p><ol class="steps">
<li>Surface totale : $300 + 600 + 300 = 1\,200$ m², soit $24\,000 / 1\,200 = 20$ € par m².</li>
<li>Ventes : $300 \times 20 = 6\,000$ € · Production : $600 \times 20 = 12\,000$ € · Administration : $300 \times 20 = 6\,000$ €.</li>
<li>Après le cycle de répartition, le centre « Locaux » est à zéro et chaque service porte sa part.</li></ol></div>
<div class="box astuce"><h4>Ordres internes et rentabilité</h4><p>Un <b>ordre interne</b> collecte les coûts d'un projet (ex. un salon : 12 000 €), puis on le <b>solde</b> (règlement) vers un centre de coûts. La <b>comptabilité de résultat</b> (CO-PA) analyse la marge par produit, client ou région.</p></div>`,
      },
    ],
  },

  // ───────────────────────────────────────── 9
  {
    id: 'cloture', num: 9, title: 'La clôture et le reporting', subtitle: 'Les étapes de la clôture mensuelle et les états financiers',
    icon: 'archive', color: 'sky', source: 'Cours Levier · bases SAP S/4HANA',
    sections: [
      {
        id: 'cl-etapes', title: 'La clôture mensuelle dans SAP',
        html: R`
<table class="tbl"><thead><tr><th>Étape</th><th>Ce qu'on fait</th><th>Transaction</th></tr></thead><tbody>
<tr><td>1. Contrôler les flux</td><td>vérifier que toutes les factures et paiements du mois sont saisis</td><td><code>FBL1N</code>, <code>FBL5N</code></td></tr>
<tr><td>2. Amortissements</td><td>lancer le programme d'amortissement</td><td><code>AFAB</code></td></tr>
<tr><td>3. Régularisations</td><td>charges à payer, charges constatées d'avance</td><td><code>FB50</code> (avec extourne automatique)</td></tr>
<tr><td>4. Compte EM/FR</td><td>analyser les réceptions non facturées et factures non reçues</td><td>analyse EM/FR</td></tr>
<tr><td>5. Devises</td><td>réévaluer les créances et dettes en devises</td><td><code>FAGL_FCV</code></td></tr>
<tr><td>6. Contrôle de gestion</td><td>répartitions, règlement des ordres internes</td><td><code>KSU5</code>, <code>KO88</code></td></tr>
<tr><td>7. Fermer la période</td><td>empêcher toute nouvelle écriture sur le mois</td><td><code>OB52</code></td></tr>
<tr><td>8. Reporting</td><td>bilan, compte de résultat, rapports de gestion</td><td><code>F.01</code>, Fiori</td></tr></tbody></table>
<div class="box def"><h4>Écriture avec extourne automatique</h4><p>Une charge à payer de décembre (facture reçue en janvier) est saisie au 31.12 avec une <b>date d'extourne</b> au 01.01 : SAP passe automatiquement l'écriture inverse le mois suivant. On évite ainsi de compter la charge deux fois.</p></div>
<div class="box rappel"><h4>Fin d'exercice</h4><p>Le <b>report à nouveau</b> (<code>FAGLGVTR</code>) reporte les soldes des comptes de bilan sur le nouvel exercice et solde le résultat dans le compte de report à nouveau. En immobilisations, la clôture annuelle se fait avec <code>AJAB</code>.</p></div>`,
      },
      {
        id: 'cl-reporting', title: 'Sortir les chiffres de SAP',
        html: R`
<ul><li><b>États financiers</b> : bilan et compte de résultat avec <code>F.01</code> ou l'application Fiori « Afficher les états financiers ».</li>
<li><b>Balance</b> des comptes généraux : <code>S_ALR_87012277</code> ou <code>FAGLB03</code> (soldes d'un compte, mois par mois, avec accès aux pièces).</li>
<li><b>Exporter vers Excel</b> : dans presque tous les rapports, bouton « Exporter » → tableur. C'est le geste le plus fréquent d'un contrôleur de gestion débutant.</li>
<li><b>Mise en page (layout)</b> : choisir, ajouter, trier les colonnes d'un rapport, puis enregistrer la mise en page pour la réutiliser.</li></ul>
<div class="box astuce"><h4>Le trajet « descendant » (drill-down)</h4><p>Dans un bon rapport SAP, on part d'un total (charges du mois), on double-clique pour voir le détail par compte, puis par ligne, puis on ouvre la pièce et même la facture scannée. Savoir remonter à l'origine d'un chiffre est la compétence clé.</p></div>`,
      },
    ],
  },

  // ───────────────────────────────────────── 10
  {
    id: 'carriere', num: 10, title: 'Apprendre, pratiquer et se certifier', subtitle: 'Les ressources gratuites, les certifications, le CV',
    icon: 'graduation-cap', color: 'green', source: 'Cours Levier · ressources officielles SAP',
    sections: [
      {
        id: 'ca-pratiquer', title: 'Pratiquer gratuitement',
        html: R`
<div class="box def"><h4>SAP Learning (learning.sap.com)</h4><p>Le site officiel de formation de SAP propose de nombreux <strong>parcours gratuits</strong> (learning journeys), en autonomie. Ceux qui conviennent pour démarrer en finance : « Discovering Finance », « Outlining the Financial Accounting Overview », « Overview of Financials in SAP S/4HANA ».</p></div>
<div class="box astuce"><h4>Un badge gratuit pour ton CV</h4><p>En terminant les quiz d'un parcours, on obtient une <b>attestation de réussite</b> (Record of Achievement) sous forme de badge numérique vérifiable. Ce n'est pas une certification, mais c'est une preuve concrète à afficher sur LinkedIn.</p></div>
<div class="box piege"><h4>Attention</h4><p>Les cours gratuits ne donnent généralement pas accès à un vrai système SAP. Les systèmes d'entraînement et les examens de certification sont <strong>payants</strong>. Méfie-toi des sites qui promettent un « accès SAP gratuit illimité » ou de « vraies questions d'examen ».</p></div>`,
      },
      {
        id: 'ca-certifs', title: 'Les certifications finance',
        html: R`
<table class="tbl"><thead><tr><th>Code</th><th>Certification</th><th>Pour qui</th></tr></thead><tbody>
<tr><td><b>C_TS4FI</b></td><td>SAP Certified Associate — SAP S/4HANA Cloud Private Edition, Financial Accounting</td><td>comptabilité financière (FI)</td></tr>
<tr><td><b>C_TS4CO</b></td><td>SAP Certified Associate — SAP S/4HANA Cloud Private Edition, Management Accounting</td><td>contrôle de gestion (CO), le plus proche de ton projet</td></tr>
<tr><td><b>C_S4CFI</b></td><td>Implementation Consultant — SAP S/4HANA Cloud Public Edition, Financial Accounting</td><td>profil consultant en implémentation</td></tr></tbody></table>
<p>Ce sont des examens de niveau « associé » (questions à choix sur les processus, la structure, les données de base, la clôture). Ils s'achètent à l'unité ou avec un abonnement SAP Learning Hub. Le code d'examen change avec les versions (ex. C_TS4FI_2023) : vérifie toujours la version en cours sur learning.sap.com.</p>
<div class="box methode"><h4>Un parcours réaliste</h4><ol><li>Ce cours Levier + les parcours gratuits de SAP Learning (badges).</li><li>Mentionner « Notions SAP S/4HANA FI/CO (navigation, pièces, centres de coûts) » sur le CV, puis pratiquer en stage.</li><li>Après quelques mois d'usage réel : préparer la certification <b>C_TS4CO</b> ou <b>C_TS4FI</b>.</li></ol></div>`,
      },
      {
        id: 'ca-cv', title: 'Parler de SAP sur un CV et en entretien',
        html: R`
<div class="box methode"><h4>Ce qu'on peut écrire honnêtement</h4><ul>
<li>« ERP : SAP S/4HANA — notions FI/CO (navigation, saisie de pièces, centres de coûts, reporting) »</li>
<li>« Formation SAP Learning : <i>nom du parcours</i> (attestation) »</li></ul></div>
<div class="box piege"><h4>À éviter</h4><p>Écrire « maîtrise de SAP » sans l'avoir utilisé en entreprise : un recruteur te demandera aussitôt une transaction ou un processus. Avec ce cours, tu sais déjà expliquer FB60, MIGO/MIRO, le compte EM/FR, le journal universel et les centres de coûts : c'est un très bon début.</p></div>
<div class="box astuce"><h4>Trois questions classiques d'entretien</h4><ol><li>« Que se passe-t-il en comptabilité lors d'une réception de marchandises ? » → stock au débit, EM/FR au crédit.</li><li>« Différence entre FI et CO ? » → externe/légal par société et compte, contre interne/pilotage par centre de coûts.</li><li>« Qu'est-ce que le journal universel ? » → la table ACDOCA qui réunit FI et CO.</li></ol></div>`,
      },
    ],
  },
];
