// Contenu du cours — Comptabilité approfondie / Gestion comptable et financière
// (IGENSIA, M1 Expert financier — support de Valérie EDMOND + support « Principes comptables »)
// Mêmes conventions que maths-fi : .box def|formule|methode|astuce|piege|rappel, .exemple + ol.steps,
// tableaux .tbl, écritures de journal .jnl, comptes en T .tacc.
const R = String.raw;

/** Écriture de journal : lignes [compteDébit|'', compteCrédit|'', libellé, débit, crédit] */
function jnl(date, lines, lib) {
  const f = v => (v === '' || v == null ? '' : Number(v).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ /g, ' '));
  return `<table class="jnl"><thead><tr><th colspan="3">${date}</th><th>Débit</th><th>Crédit</th></tr></thead><tbody>${lines.map(([d, c, l, md, mc]) => `<tr><td class="cd">${d}</td><td class="cc">${c}</td><td class="${c ? 'lc' : ''}">${l}</td><td class="m">${f(md)}</td><td class="m">${f(mc)}</td></tr>`).join('')}${lib ? `<tr class="lib"><td></td><td></td><td colspan="3">« ${lib} »</td></tr>` : ''}</tbody></table>`;
}
/** Compte en T */
function tacc(num, name, deb, cred) {
  const rows = Math.max(deb.length, cred.length);
  const f = v => v == null ? '' : Number(v).toLocaleString('fr-FR').replace(/ /g, ' ');
  let h = `<div class="tacc"><div class="th"><b>${num}</b> ${name}</div><div class="tb"><div><span class="dc">Débit</span>`;
  for (let i = 0; i < rows; i++) h += `<p>${deb[i] ? `<small>${deb[i][0]}</small>${f(deb[i][1])}` : '&nbsp;'}</p>`;
  h += `</div><div><span class="dc">Crédit</span>`;
  for (let i = 0; i < rows; i++) h += `<p>${cred[i] ? `<small>${cred[i][0]}</small>${f(cred[i][1])}` : '&nbsp;'}</p>`;
  return h + '</div></div></div>';
}

export default [
  // ───────────────────────────────────────────── CHAPITRE 1
  {
    id: 'principes', num: 1, title: 'Bases et principes comptables', subtitle: 'À quoi sert la comptabilité, ses règles et ses principes',
    icon: 'scale', color: 'violet', source: 'Support « Principes comptables »',
    sections: [
      {
        id: 'p-role', title: 'Le rôle de la comptabilité',
        html: R`
<p>La comptabilité est un <strong>système d'information</strong> : elle enregistre toutes les opérations chiffrées de l'entreprise (achats, ventes, paiements, emprunts…) pour produire, à la fin de chaque exercice, une image de sa situation.</p>
<div class="box def"><h4>Les comptes annuels</h4>
<ul><li><strong>Le bilan</strong> : la <em>photographie</em> du patrimoine à une date donnée (ce que l'entreprise possède, ce qu'elle doit).</li>
<li><strong>Le compte de résultat</strong> : le <em>film</em> de l'activité de l'exercice (ce qu'elle a consommé et ce qu'elle a produit), qui aboutit au bénéfice ou à la perte.</li>
<li><strong>L'annexe</strong> : les explications chiffrées et écrites qui aident à lire les deux premiers documents.</li></ul></div>
<p>Un <strong>exercice comptable</strong> dure en principe 12 mois (souvent du 1<sup>er</sup> janvier au 31 décembre, mais pas obligatoirement).</p>
<div class="box rappel"><h4>Qui utilise ces informations ?</h4>
<p>Les dirigeants (piloter), les associés (rentabilité), les banques (solvabilité avant un prêt), l'administration fiscale (calcul de l'impôt), les salariés et les partenaires (fournisseurs, clients).</p></div>`,
      },
      {
        id: 'p-regles', title: 'La réglementation comptable',
        html: R`
<p>En France, la comptabilité obéit à des <strong>normes comptables françaises</strong> : le Code de commerce, le décret comptable et le <strong>Plan comptable général (PCG)</strong>, rédigé par l'Autorité des normes comptables (ANC).</p>
<div class="box def"><h4>Ce que fixe le PCG</h4>
<ul><li>les <strong>principes comptables</strong> et le <strong>plan de comptes</strong> (la liste numérotée des comptes) ;</li>
<li>les documents obligatoires : <strong>journal</strong>, <strong>grand livre</strong>, <strong>livre d'inventaire</strong> ;</li>
<li>les règles de fonctionnement des comptes et de présentation du bilan, du compte de résultat et de l'annexe ;</li>
<li>les méthodes d'évaluation des éléments d'actif et de passif.</li></ul></div>
<p>Les sociétés cotées de l'Union européenne établissent en plus leurs <strong>comptes consolidés</strong> (comptes du groupe) selon les normes internationales <strong>IAS/IFRS</strong>.</p>
<div class="box astuce"><h4>Nouveauté : le PCG 2025</h4><p>Le règlement ANC n° 2022-06, applicable aux exercices ouverts depuis le 1<sup>er</sup> janvier 2025, modernise le PCG. Il change notamment la <strong>définition du résultat exceptionnel</strong> (voir chapitre 3). Ton cours utilise ces nouvelles règles.</p></div>`,
      },
      {
        id: 'p-principes', title: 'Les principes comptables',
        html: R`
<p>Les principes comptables garantissent que les comptes sont <strong>comparables</strong> d'une année à l'autre et d'une entreprise à l'autre. Ton cours les classe en trois familles.</p>
<table class="tbl"><thead><tr><th>Principe</th><th>Ce qu'il impose</th><th>Exemple</th></tr></thead><tbody>
<tr><td colspan="3"><b>Principes de mesure</b></td></tr>
<tr><td><strong>Coût historique</strong></td><td>Un bien est enregistré à sa valeur d'entrée (prix d'achat) et on ne le réévalue pas à la hausse.</td><td>Un terrain acheté 100 000 € reste à 100 000 € même s'il en vaut 150 000 aujourd'hui.</td></tr>
<tr><td><strong>Prudence</strong></td><td>On enregistre les pertes probables, mais jamais les gains seulement probables.</td><td>Un client en difficulté : on déprécie la créance. Un stock qui prend de la valeur : on ne constate rien.</td></tr>
<tr><td colspan="3"><b>Principes d'observation</b></td></tr>
<tr><td><strong>Séparation (indépendance) des exercices</strong></td><td>Chaque exercice ne supporte que les charges et produits qui le concernent.</td><td>L'assurance payée le 1<sup>er</sup> octobre pour un an ne concerne N que pour 3 mois.</td></tr>
<tr><td><strong>Continuité d'exploitation</strong></td><td>On suppose que l'entreprise va continuer son activité (on n'évalue pas les biens à leur prix de liquidation).</td><td>Les machines sont amorties sur leur durée d'utilisation.</td></tr>
<tr><td><strong>Permanence des méthodes</strong></td><td>On garde les mêmes méthodes d'évaluation d'un exercice à l'autre (sauf justification, signalée dans l'annexe).</td><td>On ne passe pas du linéaire au dégressif pour « lisser » le résultat.</td></tr>
<tr><td colspan="3"><b>Qualités de l'information</b></td></tr>
<tr><td><strong>Régularité et sincérité</strong></td><td>Respecter les règles (régularité) et les appliquer de bonne foi (sincérité).</td><td>Pas de facture fictive, pas d'oubli volontaire.</td></tr>
<tr><td><strong>Image fidèle</strong></td><td>Objectif final : les comptes doivent donner une image fidèle du patrimoine, de la situation financière et du résultat.</td><td>Si une règle donne une image trompeuse, on l'explique dans l'annexe.</td></tr>
</tbody></table>
<div class="box rappel"><h4>Deux principes cités dans le chapitre sur les dépréciations</h4>
<ul><li><strong>Non-compensation</strong> : on ne compense pas un actif et un passif, ni une charge et un produit (on enregistre la dotation et la reprise séparément).</li>
<li><strong>Intangibilité du bilan d'ouverture</strong> : le bilan d'ouverture de N+1 est identique au bilan de clôture de N.</li></ul></div>
<div class="box piege"><h4>Piège classique</h4><p>La prudence est <strong>asymétrique</strong> : une moins-value probable est comptabilisée (dépréciation), une plus-value probable ne l'est pas. On ne gonfle jamais le résultat avec un gain incertain.</p></div>`,
      },
      {
        id: 'p-emplois', title: 'Emplois et ressources',
        html: R`
<p>Le bilan peut se lire de deux façons.</p>
<div class="types"><div class="type"><h4>Approche patrimoniale</h4><p>L'<strong>actif</strong> = ce que l'entreprise possède (biens, créances). Le <strong>passif</strong> = ce qu'elle doit (dettes) et ce qui revient aux associés (capitaux propres).</p></div>
<div class="type"><h4>Approche fonctionnelle</h4><p>Le <strong>passif</strong> = l'<strong>origine des ressources</strong> (d'où vient l'argent). L'<strong>actif</strong> = les <strong>emplois</strong> (ce qu'on en a fait).</p></div></div>
<div class="box formule"><h4>L'équation fondamentale</h4><p class="c">Emplois (actif) = Ressources (passif)</p>
<ul><li><strong>Ressources</strong> : apports des associés (capital, ressource permanente), dettes envers les tiers (ressources temporaires), bénéfices (ressources générées par l'activité).</li>
<li><strong>Emplois</strong> : permanents (biens durables : cycle d'investissement) et temporaires (stocks, créances, liquidités : cycle d'exploitation).</li></ul></div>
<div class="exemple"><h4>La librairie « Lire » (2 janvier N)</h4>
<p>Trois associés apportent : mobilier 8 000 €, rayonnages 16 200 €, matériel informatique 12 600 €, stock de livres 12 000 €, liquidités 1 200 €.</p>
<ol class="steps">
<li>Tous ces biens sont des <strong>emplois</strong> → actif. Les trois premiers sont durables (actif immobilisé), le stock et la banque sont de l'actif circulant.</li>
<li>Leur origine est l'apport des associés → <strong>capital</strong> au passif.</li>
<li>Capital $= 8\,000 + 16\,200 + 12\,600 + 12\,000 + 1\,200 = 50\,000$ €.</li>
<li>Bilan équilibré : <strong>total actif = total passif = 50 000 €</strong>.</li>
</ol></div>
<div class="exemple"><h4>« Supercycle » : un bilan qui évolue</h4>
<ol class="steps">
<li>2/01 : M. Virenque apporte un terrain (20 000 €) et 10 000 € en banque → capital 30 000 €, actif 30 000 €.</li>
<li>10/01 : emprunt de 58 000 € → la banque passe à 68 000 € (actif) et une dette « Emprunt » de 58 000 € apparaît (passif).</li>
<li>Nouveau total : $20\,000 + 68\,000 = 30\,000 + 58\,000 = 88\,000$ €. Chaque opération modifie <strong>au moins deux postes</strong> et le bilan reste équilibré.</li>
</ol></div>`,
      },
    ],
  },

  // ───────────────────────────────────────────── CHAPITRE 2
  {
    id: 'bilan', num: 2, title: 'Le bilan', subtitle: 'La photographie du patrimoine à la clôture',
    icon: 'landmark', color: 'sky', source: 'Support Gestion comptable et financière — chapitre « Le bilan »',
    sections: [
      {
        id: 'b-def', title: 'Actif, passif, capitaux propres',
        html: R`
<div class="box def"><h4>Définitions</h4>
<ul><li><strong>Actif</strong> : les éléments du patrimoine qui ont une valeur économique positive pour l'entreprise (biens, créances, disponibilités).</li>
<li><strong>Dettes</strong> : les obligations envers les tiers (banque, fournisseurs, État, organismes sociaux…).</li>
<li><strong>Capitaux propres</strong> : ce qui revient aux propriétaires = capital + réserves + report à nouveau + résultat de l'exercice.</li></ul></div>
<div class="box formule"><h4>Les deux égalités à connaître</h4>
<p class="c">Capitaux propres = Actif − Dettes</p>
<p class="c">Actif = Capitaux propres + Provisions + Dettes</p></div>
<p>Si les capitaux propres deviennent <strong>négatifs</strong> (dettes &gt; actif), la situation est grave : l'entreprise doit plus qu'elle ne possède.</p>
<div class="box astuce"><h4>Trouver un résultat « par différence »</h4><p>Si on connaît tous les postes sauf le résultat : Résultat = Total actif − (passif hors résultat). Un résultat positif est un bénéfice, négatif une perte (qui reste <strong>au passif, en négatif</strong>, dans les capitaux propres).</p></div>`,
      },
      {
        id: 'b-structure', title: 'La structure du bilan',
        html: R`
<p>Le bilan est présenté en deux colonnes. À l'actif, les éléments sont classés par <strong>liquidité croissante</strong> ; au passif, par <strong>exigibilité croissante</strong>.</p>
<table class="tbl"><thead><tr><th>Actif (emplois)</th><th>Passif (ressources)</th></tr></thead><tbody>
<tr><td><b>Actif immobilisé</b> (durable, > 1 an)<br>• Immobilisations incorporelles : fonds commercial, droit au bail, brevets, logiciels<br>• Immobilisations corporelles : terrains, constructions, matériel, mobilier, véhicules<br>• Immobilisations financières : titres de participation, prêts accordés, dépôts et cautionnements versés</td>
<td><b>Capitaux propres</b><br>• Capital<br>• Réserves (légale, statutaires, autres)<br>• Report à nouveau<br>• Résultat de l'exercice<br>• Subventions d'investissement</td></tr>
<tr><td><b>Actif circulant</b> (cycle d'exploitation)<br>• Stocks (matières, marchandises, produits finis)<br>• Créances clients et autres créances<br>• Valeurs mobilières de placement</td>
<td><b>Provisions</b> pour risques et charges (litiges, garanties…)</td></tr>
<tr><td><b>Trésorerie</b> : banque (si solde positif), caisse</td>
<td><b>Dettes</b> : emprunts, découverts bancaires, fournisseurs, dettes fiscales et sociales, autres dettes</td></tr>
</tbody></table>
<div class="box methode"><h4>Brut, amortissements, net</h4><p>Pour chaque immobilisation, l'actif affiche trois colonnes : <strong>valeur brute</strong> (coût d'achat), <strong>amortissements et dépréciations</strong> cumulés, <strong>valeur nette comptable</strong> (VNC) = brut − amortissements.</p></div>
<div class="box piege"><h4>Les pièges des exercices</h4>
<ul><li>Un <strong>découvert bancaire</strong> est une <strong>dette</strong> (passif), pas une trésorerie négative à l'actif.</li>
<li>Un <strong>prêt consenti</strong> (à un salarié, par exemple) est un <strong>actif</strong> (immobilisation financière) ; un <strong>emprunt</strong> est une <strong>dette</strong>.</li>
<li>Une <strong>caution versée</strong> au propriétaire des murs est une immobilisation financière (dépôt et cautionnement).</li>
<li>Les charges et les produits (salaires, ventes…) ne vont <strong>jamais</strong> au bilan : ils vont au compte de résultat.</li>
<li>Le compte de l'exploitant (prélèvements personnels) <strong>diminue</strong> les capitaux propres.</li></ul></div>`,
      },
      {
        id: 'b-dauphin', title: 'Application : le bilan de Mme Dauphin',
        html: R`
<p>Mme Dauphin (pâtissière-glacière en SARL) te demande son bilan au 31.12.N. Données : apport 40 000 € ; droit au bail 46 300 € ; caution 3 000 € ; matériel 28 500 € (amorti 17 100), agencements 30 000 € (amortis 9 000), camionnette 20 500 € (amortie 4 100) ; stocks 3 160 € + 800 € ; clients 3 750 € ; réserves 1 000 € (légale) + 8 600 € ; bénéfice 10 200 € ; emprunt restant 29 250 € ; fournisseurs 11 020 € ; organismes sociaux 16 610 € ; TVA 1 880 € ; IS 440 € ; banque 12 200 € ; caisse 990 €.</p>
<div class="exemple"><h4>On classe, on calcule les nets, on vérifie l'équilibre</h4>
<ol class="steps">
<li><strong>Actif immobilisé</strong> : droit au bail 46 300 ; matériel $28\,500 - 17\,100 = 11\,400$ ; agencements $30\,000 - 9\,000 = 21\,000$ ; camionnette $20\,500 - 4\,100 = 16\,400$ ; caution 3 000. Total net : <strong>98 100 €</strong>.</li>
<li><strong>Actif circulant</strong> : stocks $3\,160 + 800 = 3\,960$ ; clients 3 750 ; banque 12 200 ; caisse 990. Total : <strong>20 900 €</strong>.</li>
<li><strong>Capitaux propres</strong> : capital 40 000 + réserve légale 1 000 + autres réserves 8 600 + résultat 10 200 = <strong>59 800 €</strong>.</li>
<li><strong>Dettes</strong> : emprunt 29 250 + fournisseurs 11 020 + dettes sociales 16 610 + dettes fiscales $1\,880 + 440 = 2\,320$. Total : <strong>59 200 €</strong>.</li>
<li>Contrôle : $98\,100 + 20\,900 = 119\,000$ et $59\,800 + 59\,200 = 119\,000$. <strong>Bilan équilibré à 119 000 €</strong>.</li>
</ol></div>
<div class="box astuce"><h4>Que veut dire « matériel 28 500 € (amorti 17 100) » ?</h4>
<p><strong>28 500 €</strong> est le prix d'achat du matériel : c'est sa <strong>valeur brute</strong>, qui ne change jamais dans le compte 2154. <strong>17 100 €</strong> est l'usure déjà constatée depuis l'achat : la somme des dotations aux amortissements des années passées (compte 2815).</p>
<p>Le bilan doit montrer ce que le bien <strong>vaut encore</strong> pour l'entreprise : on retire l'usure du prix d'achat. $28\,500 - 17\,100 = 11\,400$ € de <strong>valeur nette comptable</strong> (VNC). Si l'on gardait 28 500 €, on ferait comme si le matériel était neuf, et l'actif serait surévalué.</p>
<p>Exemple pour la camionnette : 20 500 € sur 5 ans, soit 4 100 € d'usure par an. « Amortie 4 100 » veut dire qu'elle a 1 an : il reste 16 400 €. L'exercice <strong>Journal J3</strong> fait passer ces écritures pas à pas.</p></div>`,
      },
    ],
  },

  // ───────────────────────────────────────────── CHAPITRE 3
  {
    id: 'resultat', num: 3, title: 'Le compte de résultat', subtitle: 'Charges, produits, stocks et impôt sur les sociétés',
    icon: 'receipt', color: 'green', source: 'Support Gestion comptable et financière — chapitre « Le compte de résultat »',
    sections: [
      {
        id: 'cr-principes', title: 'Charges, produits et résultat',
        html: R`
<div class="box def"><h4>Définitions</h4>
<ul><li><strong>Charges</strong> : appauvrissements de l'exercice (consommations, salaires, impôts, dotations…).</li>
<li><strong>Produits</strong> : enrichissements de l'exercice (ventes, production stockée, intérêts reçus…).</li></ul>
<p class="c">Résultat = Produits − Charges</p></div>
<div class="box methode"><h4>Trois règles d'enregistrement</h4>
<ol><li><strong>Engagement</strong> : une vente est un produit dès la facture (livraison), même si le client n'a pas encore payé. Idem pour un achat.</li>
<li><strong>Hors taxes</strong> : la TVA n'est ni une charge ni un produit, l'entreprise la collecte pour l'État. On enregistre donc les montants <strong>HT</strong>.</li>
<li><strong>Ce qui n'est pas une charge</strong> : achat d'immobilisation (va au bilan), remboursement du capital d'un emprunt (diminue une dette), prélèvements de l'exploitant. Seuls les <strong>intérêts</strong> d'un emprunt sont une charge.</li></ol></div>
<div class="box piege"><h4>Remboursement ≠ intérêts</h4><p>Bosco rembourse 8 240 € d'emprunt et paie 680 € d'intérêts : seuls les <strong>680 €</strong> vont en charges financières. Les 8 240 € diminuent la dette au bilan.</p></div>`,
      },
      {
        id: 'cr-structure', title: 'Les trois niveaux du compte de résultat',
        html: R`
<table class="tbl"><thead><tr><th>Charges</th><th>Produits</th></tr></thead><tbody>
<tr><td><b>Exploitation</b> (60 à 65, 681)<br>Achats de marchandises (607) et de matières (601) · variation des stocks (603) · autres achats et charges externes (604 à 62) · impôts et taxes (63) · salaires et charges sociales (64) · dotations aux amortissements, dépréciations, provisions (681) · autres charges (65 : pertes sur créances 654, pénalités 658, VNC des immobilisations cédées 657…)</td>
<td><b>Exploitation</b> (70 à 75, 781)<br>Ventes de marchandises (707) · production vendue (701 à 706) · production stockée (713) · production immobilisée (72) · subventions d'exploitation (74) · reprises (781) · autres produits (75 : prix de cession des immobilisations 757, quote-part de subvention 747…)</td></tr>
<tr><td><b>Financières</b> (66, 686) : intérêts des emprunts, pertes de change, escomptes accordés</td><td><b>Financiers</b> (76, 786) : revenus des titres, intérêts des prêts accordés, escomptes obtenus</td></tr>
<tr><td><b>Exceptionnelles</b> (67, 687)</td><td><b>Exceptionnels</b> (77, 787)</td></tr>
<tr><td>Participation des salariés (691) · <b>Impôt sur les bénéfices (695)</b></td><td></td></tr>
</tbody></table>
<div class="box formule"><h4>Les soldes</h4>
<p>Résultat d'exploitation = produits d'exploitation − charges d'exploitation<br>
Résultat financier = produits financiers − charges financières<br>
<strong>Résultat courant avant impôt</strong> = résultat d'exploitation + résultat financier<br>
Résultat exceptionnel = produits exceptionnels − charges exceptionnelles<br>
<strong>Résultat net</strong> = courant + exceptionnel − participation − IS</p></div>
<div class="box astuce"><h4>Réforme du PCG (exercices ouverts depuis le 1/01/2025)</h4>
<p>Le <strong>résultat exceptionnel</strong> ne regroupe plus que les événements <strong>majeurs et inhabituels</strong> (catastrophe naturelle, expropriation, changement de réglementation…). Conséquences :</p>
<ul><li><strong>Cessions d'immobilisations</strong> : prix de cession en <strong>757</strong> et VNC en <strong>657</strong> → en <strong>exploitation</strong> (anciens 775 et 675).</li>
<li><strong>Quote-part des subventions d'investissement</strong> virée au résultat : <strong>747</strong> (ancien 777).</li>
<li><strong>Pénalités et amendes</strong> : <strong>658</strong>, en exploitation.</li></ul>
<p>Si ton professeur utilise l'ancienne présentation, le <strong>résultat net est le même</strong> : seul le classement change.</p></div>`,
      },
      {
        id: 'cr-stocks', title: 'Les variations de stocks',
        html: R`
<p>Les achats de l'exercice ne sont pas tous consommés : une partie reste en stock. Et le stock du début a été consommé. La variation de stock corrige les achats pour obtenir la <strong>consommation réelle</strong>.</p>
<div class="box formule"><h4>Marchandises et matières (compte 603, côté charges)</h4>
<p class="c">Variation de stock = Stock initial − Stock final</p>
<p class="c">Coût d'achat des marchandises vendues = Achats + (SI − SF)</p>
<p>Si le stock <strong>augmente</strong> (SF &gt; SI), la variation est <strong>négative</strong> et diminue les charges.</p></div>
<div class="box formule"><h4>Produits finis et en-cours (compte 713, côté produits)</h4>
<p class="c">Production stockée = Stock final − Stock initial</p>
<p>Elle est inscrite en <strong>produits</strong> et peut être négative (déstockage).</p></div>
<div class="box piege"><h4>Les deux sens sont inverses !</h4><p>603 : SI − SF (en charges). 713 : SF − SI (en produits). Retiens : une hausse du stock de marchandises <em>réduit</em> les charges ; une hausse du stock de produits finis <em>augmente</em> les produits. Dans les deux cas le résultat augmente.</p></div>
<div class="box formule"><h4>Marge commerciale</h4><p class="c">Marge = Ventes de marchandises HT − Coût d'achat des marchandises vendues</p></div>
<div class="exemple"><h4>Exercice 1 du support : une perte qui s'explique par le stock</h4>
<p>Achats 212 600 €, SI 20 500 €, SF 47 200 €.</p>
<ol class="steps">
<li>Variation = $20\,500 - 47\,200 = -26\,700$ € : le stock a augmenté.</li>
<li>Coût d'achat des marchandises vendues = $212\,600 - 26\,700 = 185\,900$ €.</li>
<li>Sans tenir compte du stock, on aurait trouvé une perte de 33 016 € ; avec, la perte n'est plus que de <strong>6 316 €</strong> ($-33\,016 + 26\,700$).</li>
</ol></div>`,
      },
      {
        id: 'cr-is', title: "L'impôt sur les sociétés",
        html: R`
<p>Les sociétés (SARL, SAS, SA) paient l'<strong>impôt sur les sociétés</strong> (IS) sur leur bénéfice fiscal. Il est enregistré en charge (compte <strong>695</strong>) et en dette envers l'État (444).</p>
<div class="box formule"><h4>Les taux</h4>
<ul><li>Taux normal : <strong>25 %</strong>.</li>
<li>Taux réduit PME : <strong>15 %</strong> jusqu'à <strong>42 500 €</strong> de bénéfice (CA HT &lt; 10 M€, capital entièrement libéré et détenu à 75 % au moins par des personnes physiques).</li></ul>
<p class="c">IS PME $= 15\,\% \times \min(B\,;\,42\,500) + 25\,\% \times \max(B - 42\,500\,;\,0)$</p></div>
<div class="exemple"><h4>Bénéfice de 60 000 € dans une PME</h4><ol class="steps">
<li>Tranche à 15 % : $42\,500 \times 0{,}15 = 6\,375$ €.</li>
<li>Tranche à 25 % : $(60\,000 - 42\,500) \times 0{,}25 = 4\,375$ €.</li>
<li>IS = <strong>10 750 €</strong>. Résultat net = $60\,000 - 10\,750 = 49\,250$ €.</li></ol></div>
<p>Une entreprise individuelle (M. Domi, Mlle Thierry) ne paie pas l'IS : c'est l'exploitant qui paie l'impôt sur le revenu sur le bénéfice.</p>`,
      },
      {
        id: 'cr-bosco', title: 'Application : le compte de résultat de M. Bosco',
        html: R`
<p>M. Bosco (marchand de cycles, SARL) : CA TTC 240 648 € ; achats 130 440 € HT ; stock 18 000 € → 20 070 € ; services extérieurs 14 970 € ; impôts et taxes 3 090 € ; dotations 7 980 € ; salaire 1 600 €/mois + saisonniers 6 000 € ; charges sociales 8 780 € ; intérêts 680 € (remboursements 8 240 €) ; nouveau véhicule 25 000 € HT ; ancien repris 5 000 € HT pour une VNC de 4 400 € ; IS à 15 %.</p>
<div class="exemple"><h4>Pas à pas</h4><ol class="steps">
<li>CA HT = $240\,648 / 1{,}20 = 200\,540$ €.</li>
<li>Coût d'achat des marchandises vendues = $130\,440 + (18\,000 - 20\,070) = 128\,370$ € → marge commerciale <strong>72 170 €</strong>.</li>
<li>Salaires = $1\,600 \times 12 + 6\,000 = 25\,200$ €. Le véhicule neuf (25 000 €) va au bilan, pas en charges.</li>
<li>Cession (exploitation depuis 2025) : 757 = 5 000 € en produits, 657 = 4 400 € en charges.</li>
<li>Résultat d'exploitation = $200\,540 + 5\,000 - (128\,370 + 14\,970 + 3\,090 + 25\,200 + 8\,780 + 7\,980 + 4\,400) = 12\,750$ €.</li>
<li>Résultat financier = $-680$ € (les 8 240 € de remboursement ne comptent pas). Résultat avant IS = <strong>12 070 €</strong>.</li>
<li>IS = $12\,070 \times 15\,\% \approx 1\,811$ € → <strong>résultat net 10 259 €</strong>.</li></ol></div>`,
      },
    ],
  },

  // ───────────────────────────────────────────── CHAPITRE 4
  {
    id: 'comptes', num: 4, title: 'Le fonctionnement des comptes', subtitle: 'Débit, crédit, partie double, journal, grand livre, balance',
    icon: 'arrow-left-right', color: 'orange', source: 'Support Gestion comptable et financière — chapitre « Fonctionnement des comptes »',
    sections: [
      {
        id: 'fc-compte', title: 'Le compte : débit, crédit, solde',
        html: R`
<p>Un <strong>compte</strong> enregistre les mouvements d'un élément (la banque, un client, les ventes…). On le représente en <strong>T</strong> : à gauche le <strong>débit</strong>, à droite le <strong>crédit</strong>.</p>
${tacc('512', 'Banque', [['Apport', 5000], ['Emprunt', 3000]], [['Caution', 1800]])}
<div class="box formule"><h4>Le solde</h4><p class="c">Solde = Total des débits − Total des crédits</p>
<p>Positif : <strong>solde débiteur</strong>. Négatif : <strong>solde créditeur</strong>. Ici : $8\,000 - 1\,800 = 6\,200$ € débiteur.</p></div>
<div class="box methode"><h4>Le sens des comptes</h4>
<table class="tbl"><thead><tr><th>Nature</th><th>Augmente au…</th><th>Diminue au…</th><th>Solde normal</th></tr></thead><tbody>
<tr><td>Actif (immobilisations, stocks, clients, banque)</td><td><b>débit</b></td><td>crédit</td><td>débiteur</td></tr>
<tr><td>Passif (capital, emprunts, fournisseurs, dettes)</td><td><b>crédit</b></td><td>débit</td><td>créditeur</td></tr>
<tr><td>Charges (classe 6)</td><td><b>débit</b></td><td>crédit</td><td>débiteur</td></tr>
<tr><td>Produits (classe 7)</td><td><b>crédit</b></td><td>débit</td><td>créditeur</td></tr></tbody></table></div>
<div class="box astuce"><h4>Le truc pour ne plus se tromper</h4><p>Pense au point de vue de l'entreprise : ce qu'elle <strong>reçoit</strong> est au <strong>débit</strong> (de l'argent sur la banque, un bien, une charge consommée), ce qu'elle <strong>donne</strong> est au <strong>crédit</strong> (l'argent qui sort, le produit vendu, la dette contractée).</p></div>`,
      },
      {
        id: 'fc-partie-double', title: 'La partie double et le plan de comptes',
        html: R`
<div class="box def"><h4>Principe de la partie double</h4><p>Toute opération touche <strong>au moins deux comptes</strong>, et le total des débits est <strong>toujours égal</strong> au total des crédits.</p></div>
<table class="tbl"><thead><tr><th>Classe</th><th>Contenu</th><th>Document</th></tr></thead><tbody>
<tr><td>1</td><td>Capitaux (capital 101, réserves 106, résultat 12, emprunts 16)</td><td rowspan="5">Bilan</td></tr>
<tr><td>2</td><td>Immobilisations (20 incorporelles, 21 corporelles, 27 financières) et amortissements (28)</td></tr>
<tr><td>3</td><td>Stocks (31 matières, 35 produits finis, 37 marchandises)</td></tr>
<tr><td>4</td><td>Tiers (401 fournisseurs, 404 fournisseurs d'immobilisations, 411 clients, 421 personnel, 431 Sécurité sociale, 445 TVA)</td></tr>
<tr><td>5</td><td>Financiers (512 banque, 53 caisse, 519 concours bancaires)</td></tr>
<tr><td>6</td><td>Charges</td><td rowspan="2">Compte de résultat</td></tr>
<tr><td>7</td><td>Produits</td></tr>
<tr><td>8</td><td>Comptes spéciaux (890 bilan d'ouverture, 891 bilan de clôture)</td><td>—</td></tr></tbody></table>
<div class="box astuce"><h4>Lire un numéro de compte</h4><p>Chaque chiffre ajouté précise le compte : 6 (charges) → 60 (achats) → 607 (achats de marchandises). Les entreprises utilisent souvent 6 chiffres : <strong>607000</strong> = 607. L'outil « Plan de comptes » de l'onglet Outils te permet de chercher n'importe quel compte.</p></div>`,
      },
      {
        id: 'fc-journal', title: 'Journal, grand livre, balance',
        html: R`
<p>Les opérations suivent toujours le même circuit.</p>
<div class="box methode"><h4>Le circuit comptable</h4><ol>
<li><strong>Pièce justificative</strong> (facture, relevé, ticket).</li>
<li><strong>Journal</strong> : enregistrement chronologique, opération par opération (date, comptes, libellé, montants).</li>
<li><strong>Grand livre</strong> : l'ensemble des comptes ; chaque ligne du journal est reportée dans son compte.</li>
<li><strong>Balance</strong> : la liste de tous les comptes avec leurs totaux (balance par sommes) et leurs soldes (balance par soldes).</li>
<li><strong>Comptes annuels</strong> : bilan et compte de résultat sont établis à partir de la balance.</li></ol></div>
<p>Exemple : achat de marchandises 4 000 € HT, TVA 20 %, à crédit.</p>
${jnl('15/03/N', [['607', '', 'Achats de marchandises', 4000, ''], ['44566', '', 'TVA déductible sur ABS', 800, ''], ['', '401', 'Fournisseurs', '', 4800]], 'facture n° 125 fournisseur X')}
<div class="box formule"><h4>Ce que vérifie la balance</h4>
<p class="c">Σ débits = Σ crédits &nbsp;&nbsp;et&nbsp;&nbsp; Σ soldes débiteurs = Σ soldes créditeurs</p>
<p>Une balance déséquilibrée signale une erreur de saisie ou de report (elle ne détecte pas un mauvais choix de compte).</p></div>
<div class="exemple"><h4>Entreprise Leconte : balance au 30/11</h4>
<p>Au 31/10, la balance par sommes totalise 3 237 000 € au débit et au crédit. En novembre, l'entreprise passe 11 opérations : achat 48 000 €, annuité d'emprunt 25 000 € (dont 2 000 € d'intérêts), vente au comptant 55 000 €, entretien 350 €, règlement client 85 000 €, publicité 5 000 €, téléphone 750 €, vente à crédit 25 000 €, transport 800 €, prélèvement de l'exploitant 10 000 €.</p>
<ol class="steps">
<li>Montant total des opérations : $48\,000 + 25\,000 + 55\,000 + 350 + 85\,000 + 5\,000 + 750 + 25\,000 + 800 + 10\,000 = 254\,900$ €.</li>
<li>Chaque opération ajoute le même montant au débit et au crédit (partie double).</li>
<li>Balance par sommes au 30/11 : $3\,237\,000 + 254\,900 = $ <strong>3 491 900 €</strong> de chaque côté.</li>
<li>L'annuité se découpe : 23 000 € au débit du 16 (remboursement, bilan) et 2 000 € au débit du 66 (intérêts, charge).</li></ol></div>`,
      },
      {
        id: 'fc-resultat', title: 'Déterminer le résultat dans les comptes',
        html: R`
<p>À la clôture, les comptes de gestion (classes 6 et 7) sont <strong>soldés</strong> vers le compte de résultat.</p>
<div class="box methode"><h4>Solder les comptes de gestion</h4><ol>
<li>On crédite chaque compte de charges de son solde et on débite le compte <strong>12 « Résultat »</strong> du total.</li>
<li>On débite chaque compte de produits de son solde et on crédite le compte 12.</li>
<li>Le solde du compte 12 donne le résultat : <strong>créditeur = bénéfice</strong> (120), <strong>débiteur = perte</strong> (129).</li></ol></div>
<p>Les comptes de bilan (classes 1 à 5) sont ensuite soldés par le compte <strong>891 « Bilan de clôture »</strong> et rouverts au début de l'exercice suivant par le compte <strong>890 « Bilan d'ouverture »</strong> (intangibilité du bilan d'ouverture).</p>
<div class="exemple"><h4>M. Domi, kinésithérapeute (premier exercice)</h4>
<p>Recettes 2 000 + 32 000 + cours 4 000 = 38 000 €. Charges : loyers 7 200, téléphone 600, timbres 100, fournitures 200 + 400, cotisations sociales 3 600, intérêts 200, amortissements $1\,500/3 + 4\,000/5 = 1\,300$.</p>
<ol class="steps">
<li>Total des charges = $7\,200 + 600 + 100 + 200 + 400 + 3\,600 + 1\,300 + 200 = 13\,600$ €.</li>
<li>Bénéfice = $38\,000 - 13\,600 = 24\,400$ €.</li>
<li>Les 24 000 € prélevés par M. Domi ne sont <strong>pas des charges</strong> : ils diminuent ses capitaux propres (compte 108). Le remboursement d'emprunt (900 €) non plus.</li>
<li>Au bilan : capitaux propres $6\,500 - 24\,000 + 24\,400 = 6\,900$ €, emprunt 2 100 €, total <strong>9 000 €</strong>.</li></ol></div>`,
      },
    ],
  },

  // ───────────────────────────────────────────── CHAPITRE 5
  {
    id: 'tva', num: 5, title: 'La TVA', subtitle: 'Collectée, déductible, à décaisser',
    icon: 'percent', color: 'coral', source: 'Support Gestion comptable et financière — chapitre « La TVA »',
    sections: [
      {
        id: 'tva-mecanisme', title: 'Le mécanisme de la TVA',
        html: R`
<p>La TVA est un impôt sur la consommation, payé au final par le <strong>consommateur</strong>. L'entreprise ne fait que la <strong>collecter</strong> sur ses ventes et la <strong>reverser</strong> à l'État, après avoir déduit celle qu'elle a payée sur ses achats : pour elle, la TVA est <strong>neutre</strong>.</p>
<div class="box formule"><h4>TVA à décaisser</h4><p class="c">TVA à décaisser = TVA collectée − TVA déductible (− crédit antérieur)</p>
<p>Si le résultat est négatif, c'est un <strong>crédit de TVA</strong> (compte 44567), reporté sur la déclaration suivante (ou remboursé).</p></div>
<div class="box def"><h4>Les taux en France métropolitaine</h4><table class="tbl"><tbody>
<tr><td><b>20 %</b></td><td>taux normal (la plupart des biens et services)</td></tr>
<tr><td><b>10 %</b></td><td>taux intermédiaire (restauration, transport de voyageurs, travaux de rénovation…)</td></tr>
<tr><td><b>5,5 %</b></td><td>taux réduit (produits alimentaires, livres, énergie…)</td></tr>
<tr><td><b>2,1 %</b></td><td>taux particulier (médicaments remboursables, presse)</td></tr></tbody></table>
<p>Les anciens exercices utilisent parfois 19,6 % : c'était le taux normal avant 2014.</p></div>
<div class="box formule"><h4>HT, TVA, TTC</h4>
<p class="c">TVA = HT × t &nbsp;&nbsp;·&nbsp;&nbsp; TTC = HT × (1 + t) &nbsp;&nbsp;·&nbsp;&nbsp; HT = TTC / (1 + t)</p>
<p>Exemple : 14 200 € TTC à 20 % → HT = $14\,200 / 1{,}20 = 11\,833{,}33$ €, TVA = 2 366,67 €.</p></div>
<div class="box piege"><h4>Ne jamais faire TTC × 20 %</h4><p>La TVA se calcule sur le <strong>HT</strong>. Sur un TTC, la part de TVA à 20 % est $\frac{20}{120} = \frac{1}{6}$ du TTC, pas 20 %.</p></div>`,
      },
      {
        id: 'tva-exigibilite', title: 'Exigibilité et déductibilité',
        html: R`
<div class="box def"><h4>Exigibilité : quand la TVA collectée est-elle due ?</h4>
<ul><li><strong>Livraisons de biens</strong> : à la <strong>livraison</strong> (en pratique, à la facture).</li>
<li><strong>Prestations de services</strong> : à l'<strong>encaissement</strong> du prix, sauf option pour les <strong>débits</strong> (TVA due à la facturation).</li>
<li><strong>Acomptes</strong> : depuis 2023, un acompte sur une livraison de biens rend aussi la TVA exigible à son encaissement.</li></ul></div>
<p>Le droit à déduction suit la même logique côté acheteur : la TVA sur un <strong>bien</strong> est déductible dès la facture ; la TVA sur un <strong>service</strong> ne l'est qu'une fois le service <strong>payé</strong> (sauf si le fournisseur a opté pour les débits).</p>
<div class="box piege"><h4>Les TVA non déductibles (à connaître par cœur)</h4><ul>
<li><strong>Véhicules de tourisme</strong> (VP) et leurs frais d'entretien : TVA non déductible (déductible pour les utilitaires).</li>
<li><strong>Hébergement</strong> (hôtel) des dirigeants et salariés et <strong>transport de personnes</strong>.</li>
<li><strong>Cadeaux</strong> de plus de <strong>73 € TTC</strong> par bénéficiaire et par an.</li>
<li><strong>Carburants</strong> : gazole et essence déductibles à <strong>80 %</strong> pour un véhicule de tourisme, <strong>100 %</strong> pour un utilitaire.</li>
<li>Opérations <strong>hors champ</strong> ou exonérées : timbres postaux, salaires, intérêts, assurances.</li></ul></div>
<div class="box astuce"><h4>Ventes à l'étranger</h4><p>Une vente à un client professionnel d'un autre pays de l'UE (Italie dans l'application Thierry) n'est <strong>pas soumise à la TVA française</strong> : pas de TVA collectée.</p></div>`,
      },
      {
        id: 'tva-comptes', title: 'Comptes et écritures de TVA',
        html: R`
<table class="tbl"><thead><tr><th>Compte</th><th>Intitulé</th><th>Sens</th></tr></thead><tbody>
<tr><td>44571</td><td>TVA collectée (sur les ventes)</td><td>crédit</td></tr>
<tr><td>44566</td><td>TVA déductible sur autres biens et services (ABS)</td><td>débit</td></tr>
<tr><td>44562</td><td>TVA déductible sur immobilisations</td><td>débit</td></tr>
<tr><td>44551</td><td>TVA à décaisser</td><td>crédit</td></tr>
<tr><td>44567</td><td>Crédit de TVA à reporter</td><td>débit</td></tr></tbody></table>
<p>Vente de 5 000 € HT à crédit :</p>
${jnl('10/06/N', [['411', '', 'Clients', 6000, ''], ['', '707', 'Ventes de marchandises', '', 5000], ['', '44571', 'TVA collectée', '', 1000]], 'facture n° 87')}
<p>Déclaration de fin de mois (collectée 1 500, déductible ABS 843, sur immobilisations 160) : on solde les comptes de TVA et on fait apparaître la dette.</p>
${jnl('30/06/N', [['44571', '', 'TVA collectée', 1500, ''], ['', '44566', 'TVA déductible sur ABS', '', 843], ['', '44562', 'TVA déductible sur immobilisations', '', 160], ['', '44551', 'TVA à décaisser', '', 497]], 'déclaration CA3 de juin')}
${jnl('15/07/N', [['44551', '', 'TVA à décaisser', 497, ''], ['', '512', 'Banque', '', 497]], 'télépaiement TVA de juin')}`,
      },
      {
        id: 'tva-thierry', title: 'Application : la déclaration de Mlle Thierry',
        html: R`
<p>Mlle Thierry fabrique des bijoux (régime réel normal, déclaration mensuelle). En juin :</p>
<div class="exemple"><h4>TVA de juin</h4><ol class="steps">
<li><strong>Collectée</strong> : ventes France 7 500 € HT × 20 % = 1 500 €. Ventes en Italie : non soumises en France.</li>
<li><strong>Déductible sur immobilisations</strong> : ordinateur 800 × 20 % = 160 €.</li>
<li><strong>Déductible sur ABS</strong> : perles 2 200 × 20 % = 440 ; loyer TTC $600/1{,}2 \times 0{,}2 = 100$ ; réparation (service) : seul le tiers payé, $750/3 \times 0{,}2 = 50$ ; pierres 1 200 × 20 % = 240 ; téléphone $29{,}90/1{,}2 \times 0{,}2 = 4{,}98$ ; gazole de la camionnette (utilitaire, 100 %) $50/1{,}2 \times 0{,}2 = 8{,}33$. Total 843,31 €.</li>
<li><strong>Exclus</strong> : timbres (hors champ), transport des pierres (service pas encore payé), hôtel (exclu par la loi).</li>
<li>TVA à décaisser = $1\,500 - 160 - 843{,}31 = 496{,}69$, arrondie à <strong>497 €</strong>, télépayée en juillet.</li></ol></div>
<div class="box rappel"><h4>Les arrondis</h4><p>Sur la déclaration CA3, chaque montant de TVA est arrondi à l'euro le plus proche.</p></div>`,
      },
    ],
  },

  // ───────────────────────────────────────────── CHAPITRE 6
  {
    id: 'amortissements', num: 6, title: 'Les amortissements', subtitle: 'Linéaire, dégressif, unités d’œuvre et écritures',
    icon: 'trending-down', color: 'yellow', source: 'Support Gestion comptable et financière — chapitre « Les amortissements »',
    sections: [
      {
        id: 'am-def', title: "Qu'est-ce qu'un amortissement ?",
        html: R`
<div class="box def"><h4>Définition</h4><p>L'amortissement constate la <strong>consommation des avantages économiques</strong> d'une immobilisation (usure, obsolescence) sur sa <strong>durée d'utilisation</strong>. C'est une charge <strong>calculée</strong> : elle ne correspond à aucune sortie d'argent.</p></div>
<div class="box methode"><h4>Les éléments du calcul</h4><ul>
<li><strong>Base amortissable</strong> = coût d'acquisition HT (prix + frais accessoires : transport, installation, droits) − valeur résiduelle éventuelle.</li>
<li><strong>Durée d'utilisation</strong> : matériel 5 à 10 ans, véhicules 4 à 5 ans, informatique 3 ans, constructions 20 à 50 ans, mobilier 10 ans.</li>
<li><strong>Date de début</strong> : la date de <strong>mise en service</strong> (et non la date d'achat).</li>
<li><strong>Approche par composants</strong> : si un élément important a une durée différente (la toiture d'un bâtiment, le moteur d'un avion), il est amorti séparément.</li></ul></div>
<div class="box astuce"><h4>Les petits équipements</h4><p>Un bien de moins de <strong>500 € HT</strong> peut être passé directement en charges (compte 6063) au lieu d'être immobilisé.</p></div>
<div class="box piege"><h4>Ne s'amortissent pas</h4><p>Les <strong>terrains</strong> (pas d'usure) et en principe le <strong>fonds commercial</strong>. On ne les déprécie que si leur valeur baisse.</p></div>`,
      },
      {
        id: 'am-lineaire', title: "L'amortissement linéaire",
        html: R`
<div class="box formule"><h4>Formules</h4>
<p class="c">Taux $= \dfrac{100}{\text{durée}}\,\%$ &nbsp;&nbsp;·&nbsp;&nbsp; Annuité $= \text{Base} \times \text{taux}$</p>
<p class="c">Première annuité $= \text{Base} \times \text{taux} \times \dfrac{\text{nombre de jours}}{360 \text{ ou } 365}$</p>
<p class="c">VNC = Base − Cumul des amortissements</p></div>
<p>La première et la dernière annuité sont calculées <strong>prorata temporis</strong>, en jours à compter de la date de mise en service. La dernière annuité complète le total pour atteindre la base.</p>
<div class="exemple"><h4>Matériel de 12 000 € HT mis en service le 19 mai N, durée 5 ans</h4><ol class="steps">
<li>Taux = $100/5 = 20\,\%$. Annuité pleine = $12\,000 \times 20\,\% = 2\,400$ €.</li>
<li>Jours de N : du 19 mai au 31 décembre = 13 (mai) + 30 + 31 + 31 + 30 + 31 + 30 + 31 = <strong>227 jours</strong>.</li>
<li>Annuité N = $2\,400 \times \frac{227}{365} = 1\,492{,}60$ €.</li>
<li>N+1 à N+4 : 2 400 € par an. Dernière annuité (N+5) = $2\,400 - 1\,492{,}60 = 907{,}40$ €.</li>
<li>Total : $1\,492{,}60 + 4 \times 2\,400 + 907{,}40 = 12\,000$ €. VNC fin N = $12\,000 - 1\,492{,}60 = 10\,507{,}40$ €.</li></ol></div>
<div class="box rappel"><h4>360 ou 365 jours ?</h4><p>Ton cours compte les jours réels sur 365. Certains corrigés utilisent l'année commerciale (360 jours, mois de 30 jours) : indique toujours ta convention sur ta copie.</p></div>`,
      },
      {
        id: 'am-degressif', title: "L'amortissement dégressif",
        html: R`
<p>Mode fiscal, réservé aux biens <strong>neufs</strong> d'une durée d'au moins 3 ans (matériel industriel, informatique…, mais pas les véhicules de tourisme ni les constructions ordinaires). Il amortit plus vite au début.</p>
<div class="box formule"><h4>Le taux dégressif</h4>
<p class="c">Taux dégressif = Taux linéaire × coefficient</p>
<table class="tbl"><tbody><tr><td>Durée 3 ou 4 ans</td><td>coefficient <b>1,25</b></td></tr><tr><td>Durée 5 ou 6 ans</td><td>coefficient <b>1,75</b></td></tr><tr><td>Durée &gt; 6 ans</td><td>coefficient <b>2,25</b></td></tr></tbody></table>
<p>Annuité = <strong>VNC de début d'exercice</strong> × taux dégressif. La première annuité est calculée en <strong>mois</strong>, à partir du <strong>1<sup>er</sup> jour du mois d'acquisition</strong>.</p></div>
<div class="box methode"><h4>Le basculement en linéaire</h4><p>Chaque année, on compare l'annuité dégressive à l'annuité linéaire sur la durée restante : $\dfrac{\text{VNC}}{\text{années restantes}}$. Dès que le linéaire est plus élevé, on bascule et on répartit la VNC à parts égales.</p></div>
<div class="exemple"><h4>Bien de 12 000 € acquis en mai N, durée 5 ans</h4><ol class="steps">
<li>Taux = $20\,\% \times 1{,}75 = 35\,\%$. Mois de N : de mai à décembre = 8.</li>
<li>N : $12\,000 \times 35\,\% \times \frac{8}{12} = 2\,800$ €. VNC = 9 200 €.</li>
<li>N+1 : $9\,200 \times 35\,\% = 3\,220$ € (linéaire : $9\,200/4 = 2\,300$, inférieur). VNC = 5 980 €.</li>
<li>N+2 : $5\,980 \times 35\,\% = 2\,093$ € (linéaire : $5\,980/3 = 1\,993{,}33$). VNC = 3 887 €.</li>
<li>N+3 : dégressif $3\,887 \times 35\,\% = 1\,360{,}45$ &lt; linéaire $3\,887/2 = 1\,943{,}50$ → on bascule : <strong>1 943,50 €</strong> en N+3 et en N+4.</li></ol></div>`,
      },
      {
        id: 'am-uo', title: "Les unités d'œuvre",
        html: R`
<p>Quand l'usure dépend de l'utilisation (kilomètres, pièces produites, heures machine), on peut amortir selon les <strong>unités d'œuvre</strong>.</p>
<div class="box formule"><h4>Formule</h4><p class="c">Annuité = Base × $\dfrac{\text{unités de l'exercice}}{\text{unités totales prévues}}$</p></div>
<div class="exemple"><h4>Un moule de 200 000 € prévu pour 800 000 pièces</h4><ol class="steps">
<li>Coût par pièce = $200\,000 / 800\,000 = 0{,}25$ € par pièce.</li>
<li>Si 150 000 pièces sont produites en N : annuité = $150\,000 \times 0{,}25 = 37\,500$ €.</li>
<li>Aucun prorata temporis : c'est la production qui compte.</li></ol></div>`,
      },
      {
        id: 'am-ecritures', title: 'Les écritures',
        html: R`
<p>Achat d'un véhicule utilitaire 25 000 € HT (TVA 20 %) à crédit :</p>
${jnl('02/01/N', [['2182', '', 'Matériel de transport', 25000, ''], ['44562', '', 'TVA déductible sur immobilisations', 5000, ''], ['', '404', "Fournisseurs d'immobilisations", '', 30000]], 'facture garage')}
<p>À la clôture, dotation de l'exercice (5 000 €) :</p>
${jnl('31/12/N', [['6811', '', 'Dotations aux amortissements sur immobilisations corporelles', 5000, ''], ['', '28182', 'Amortissements du matériel de transport', '', 5000]], 'dotation N')}
<div class="box rappel"><h4>Ce qu'il faut retenir</h4><ul>
<li>La charge est au débit du <strong>6811</strong> (exploitation).</li>
<li>Le cumul s'inscrit au crédit du compte <strong>28</strong> correspondant (le 2 du bien précédé d'un 8 : 2182 → 28182, 2183 → 28183).</li>
<li>Le compte 2182 reste à sa valeur brute : la VNC se lit au bilan (brut − compte 28).</li></ul></div>`,
      },
    ],
  },

  // ───────────────────────────────────────────── CHAPITRE 7
  {
    id: 'depreciations', num: 7, title: 'Les dépréciations', subtitle: 'Créances douteuses, stocks, immobilisations',
    icon: 'shield-alert', color: 'lime', source: 'Support Gestion comptable et financière — chapitre « Les dépréciations »',
    sections: [
      {
        id: 'dep-def', title: 'Dépréciation et amortissement',
        html: R`
<div class="types"><div class="type"><h4>Amortissement</h4><p>Perte de valeur <strong>irréversible</strong> et <strong>prévisible</strong> (usure). Ne concerne que les immobilisations.</p></div>
<div class="type"><h4>Dépréciation</h4><p>Perte de valeur <strong>probable</strong> et <strong>réversible</strong> d'un actif (client en difficulté, stock démodé, titres en baisse). Application du principe de <strong>prudence</strong>.</p></div></div>
<div class="box formule"><h4>Les comptes</h4><table class="tbl"><thead><tr><th>Actif déprécié</th><th>Compte de dépréciation</th><th>Dotation</th><th>Reprise</th></tr></thead><tbody>
<tr><td>Immobilisations</td><td>29</td><td>6816</td><td>7816</td></tr>
<tr><td>Stocks</td><td>39</td><td>6817</td><td>7817</td></tr>
<tr><td>Créances clients</td><td>491</td><td>6817 (68174)</td><td>7817 (78174)</td></tr>
<tr><td>Valeurs mobilières de placement</td><td>59</td><td>6866</td><td>7866</td></tr></tbody></table></div>
<div class="box methode"><h4>Ajuster chaque année</h4><p>À chaque clôture on compare la dépréciation nécessaire et celle déjà constatée : si elle doit augmenter → <strong>dotation</strong> (complément) ; si elle doit baisser ou disparaître → <strong>reprise</strong>. Principe de non-compensation : une dotation et une reprise sur deux actifs différents ne se compensent pas.</p></div>`,
      },
      {
        id: 'dep-creances', title: 'Les créances douteuses',
        html: R`
<div class="box methode"><h4>Les 4 étapes</h4><ol>
<li><strong>À la clôture</strong>, on isole la créance douteuse : débit <strong>416</strong> « Clients douteux », crédit <strong>411</strong> (montant <strong>TTC</strong>).</li>
<li>On déprécie le risque de perte sur le <strong>HT</strong> seulement : débit <strong>68174</strong>, crédit <strong>491</strong>.</li>
<li><strong>Quand la perte est définitive</strong> : la perte HT va en <strong>654</strong> « Pertes sur créances irrécouvrables », la TVA collectée correspondante est <strong>récupérée</strong> (débit 44571), crédit 416.</li>
<li><strong>À la clôture suivante</strong>, la dépréciation devenue sans objet est <strong>reprise</strong> : débit 491, crédit 78174.</li></ol></div>
<div class="box piege"><h4>Pourquoi le HT ?</h4><p>En cas d'impayé, l'entreprise récupère la TVA qu'elle avait collectée : elle ne perd que la partie <strong>HT</strong>. Dépréciation = créance HT × pourcentage de perte probable.</p></div>`,
      },
      {
        id: 'dep-perrier', title: 'Application : Perrier et le client Maillard',
        html: R`
<p>Le 15 mai N, Perrier facture 3 000 € TTC (2 500 € HT + 500 € de TVA) à Maillard, qui dépose le bilan. Le 15 décembre, le liquidateur annonce ne pas pouvoir payer plus de <strong>30 %</strong>. Le 23 juin N+1, Perrier reçoit 960 € pour solde de tout compte.</p>
<div class="exemple"><h4>Les calculs</h4><ol class="steps">
<li>31.12.N : risque de perte = 70 % du HT → dépréciation $2\,500 \times 70\,\% = 1\,750$ €.</li>
<li>23.06.N+1 : impayé définitif TTC = $3\,000 - 960 = 2\,040$ €.</li>
<li>Partie HT (perte) : $2\,040 / 1{,}20 = 1\,700$ € → compte 654. Partie TVA : $2\,040 - 1\,700 = 340$ € → annulation de TVA collectée.</li>
<li>31.12.N+1 : reprise de la dépréciation de 1 750 €.</li></ol></div>
${jnl('31.12.N', [['416', '', 'Client douteux Maillard', 3000, ''], ['', '411', 'Client Maillard', '', 3000]], 'Maillard douteux')}
${jnl('31.12.N', [['68174', '', 'Dotations aux dépréciations des créances', 1750, ''], ['', '491', 'Dépréciation des comptes clients', '', 1750]], 'risque d’impayé Maillard')}
${jnl('23.06.N+1', [['512', '', 'Banque', 960, ''], ['654', '', 'Pertes sur créances irrécouvrables', 1700, ''], ['44571', '', 'TVA collectée', 340, ''], ['', '416', 'Client douteux Maillard', '', 3000]], 'solde Maillard')}
${jnl('31.12.N+1', [['491', '', 'Dépréciation des comptes clients', 1750, ''], ['', '78174', 'Reprises sur dépréciations des créances', '', 1750]], 'reprise Maillard')}
<p>Effet sur le résultat N+1 : charge 1 700 − produit 1 750 = +50 € (la perte réelle a été un peu moins forte que prévu).</p>`,
      },
      {
        id: 'dep-stocks', title: 'Stocks et immobilisations',
        html: R`
<div class="box methode"><h4>Stocks</h4><p>À l'inventaire, chaque article est évalué au <strong>plus faible</strong> de son coût et de sa valeur actuelle (prix de vente probable − frais de vente). Si la valeur actuelle est inférieure, on constate une dépréciation (débit 6817, crédit 39). Elle est reprise l'année suivante, quand le stock a été vendu.</p></div>
<div class="exemple"><h4>Un lot de vêtements démodés</h4><ol class="steps">
<li>Coût d'achat 8 000 €, prix de vente probable 6 500 €, frais de vente 500 €.</li>
<li>Valeur actuelle = $6\,500 - 500 = 6\,000$ €. Dépréciation = $8\,000 - 6\,000 = 2\,000$ €.</li></ol></div>
<div class="box methode"><h4>Immobilisations</h4><p>Si la valeur actuelle d'une immobilisation devient inférieure à sa VNC, on la déprécie (débit 6816, crédit 29). Pour un bien amortissable, le plan d'amortissement est ensuite recalculé sur la nouvelle base.</p></div>`,
      },
    ],
  },

  // ───────────────────────────────────────────── CHAPITRE 8
  {
    id: 'cloture', num: 8, title: 'Travaux de clôture et annexe', subtitle: "L'inventaire, l'ordre des opérations, l'annexe",
    icon: 'archive', color: 'violet', source: 'Support Gestion comptable et financière — chapitre « Les travaux de clôture »',
    sections: [
      {
        id: 'cl-ordre', title: "L'ordre des travaux de clôture",
        html: R`
<p>À la fin de l'exercice, l'entreprise réalise ses <strong>opérations d'inventaire</strong> pour que les comptes donnent une image fidèle.</p>
<div class="box methode"><h4>Les étapes</h4><ol>
<li>Établir la <strong>balance avant inventaire</strong> (vérifier l'égalité débits = crédits).</li>
<li>Passer les <strong>écritures d'inventaire</strong> : amortissements, dépréciations, provisions, variations de stocks, régularisations de charges et produits (charges constatées d'avance, charges à payer…).</li>
<li>Établir la <strong>balance après inventaire</strong>.</li>
<li><strong>Solder les comptes de gestion</strong> (classes 6 et 7) par le compte 12 : on obtient le résultat.</li>
<li>Établir le <strong>compte de résultat</strong>, le <strong>bilan</strong> et l'<strong>annexe</strong>.</li>
<li>Solder les comptes de bilan (891) puis, au début de l'exercice suivant, les rouvrir (890).</li></ol></div>
<div class="box rappel"><h4>Pourquoi au 31/12 et pas avant ?</h4><p>Le classement d'un client en douteux, une dépréciation ou une dotation sont des <strong>opérations d'inventaire</strong> : elles se passent à la date de clôture, jamais au fil de l'exercice.</p></div>`,
      },
      {
        id: 'cl-annexe', title: "L'annexe et les tailles d'entreprise",
        html: R`
<p>L'<strong>annexe</strong> complète et commente le bilan et le compte de résultat : principes et méthodes utilisés, engagements hors bilan, détail des immobilisations, des amortissements, des dépréciations et des dettes…</p>
<table class="tbl"><thead><tr><th>Catégorie (2 des 3 seuils non dépassés)</th><th>Total bilan</th><th>CA net</th><th>Salariés</th><th>Annexe</th></tr></thead><tbody>
<tr><td><b>Micro-entreprise</b></td><td>≤ 350 000 €</td><td>≤ 700 000 €</td><td>≤ 10</td><td><b>Dispensée</b></td></tr>
<tr><td><b>Petite entreprise</b></td><td>≤ 4 M€</td><td>≤ 8 M€</td><td>≤ 50</td><td>Simplifiée (ou abrégée)</td></tr>
<tr><td>Autres entreprises</td><td colspan="3">au moins 2 seuils dépassés</td><td>Annexe de base (complète)</td></tr></tbody></table>
<div class="box def"><h4>Les trois formes d'annexe</h4><ul>
<li><strong>Annexe de base</strong> : la plus complète.</li>
<li><strong>Annexe simplifiée</strong> : petites entreprises au régime réel normal (seuils 4 M€ de bilan, 8 M€ de CA, 50 salariés).</li>
<li><strong>Annexe abrégée</strong> : la plus courte, pour les entreprises au régime réel simplifié d'imposition.</li></ul></div>
<div class="box astuce"><h4>La règle des « 2 seuils sur 3 »</h4><p>Une entreprise de 9 M€ de CA, 3 M€ de bilan et 40 salariés ne dépasse qu'un seul seuil (le CA) : elle reste une <strong>petite entreprise</strong>.</p></div>`,
      },
      {
        id: 'cl-documents', title: 'Les documents de synthèse',
        html: R`
<div class="box def"><h4>Les comptes annuels</h4><p>Bilan + compte de résultat + annexe. Ils sont arrêtés par les dirigeants, approuvés par l'assemblée des associés dans les <strong>6 mois</strong> suivant la clôture, puis déposés au greffe du tribunal de commerce (les micro et petites entreprises peuvent demander la confidentialité).</p></div>
<div class="box methode"><h4>La liasse fiscale</h4><p>Les mêmes informations sont transmises à l'administration fiscale sur des formulaires normalisés (2050 à 2059 au régime réel normal, 2033 au réel simplifié) pour calculer l'impôt.</p></div>
<div class="box rappel"><h4>Le lien entre les deux documents</h4><p>Le résultat du compte de résultat est <strong>exactement</strong> celui qui figure dans les capitaux propres du bilan. Si tu trouves deux résultats différents, une écriture a été mal classée.</p></div>`,
      },
    ],
  },
];
