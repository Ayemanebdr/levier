// Outils de la matière SAP : lexique des transactions, clés de comptabilisation, types de pièces, glossaire.
import { icon } from './icons.js';
import { sticker } from './art.js';
import { $, $$, esc } from './util.js';

const CLES = [['01', 'Débit', 'Client', 'Facture client'], ['11', 'Crédit', 'Client', 'Avoir client'], ['15', 'Crédit', 'Client', 'Encaissement'], ['21', 'Débit', 'Fournisseur', 'Avoir fournisseur'], ['25', 'Débit', 'Fournisseur', 'Paiement'], ['31', 'Crédit', 'Fournisseur', 'Facture fournisseur'], ['40', 'Débit', 'Compte général', 'Écriture au débit'], ['50', 'Crédit', 'Compte général', 'Écriture au crédit'], ['70', 'Débit', 'Immobilisation', 'Acquisition'], ['75', 'Crédit', 'Immobilisation', 'Sortie']];
const TYPES = [['SA', 'Écriture de compte général'], ['KR', 'Facture fournisseur'], ['KG', 'Avoir fournisseur'], ['KZ', 'Paiement fournisseur'], ['DR', 'Facture client'], ['DG', 'Avoir client'], ['DZ', 'Encaissement client'], ['AA', 'Écriture d’immobilisation'], ['AF', 'Amortissements'], ['WE', 'Entrée de marchandises'], ['WA', 'Sortie de marchandises'], ['RE', 'Facture contrôlée (MIRO)'], ['RV', 'Facture de vente transférée']];
const GLOSS = [
  ['Mandant (client)', 'Environnement SAP complet, 3 chiffres.'], ['Société (company code)', 'Entité juridique avec son propre bilan.'], ['Périmètre analytique (controlling area)', 'Cadre du contrôle de gestion.'],
  ['Division (plant)', 'Site physique : usine, entrepôt.'], ['Compte collectif (reconciliation account)', 'Compte du grand livre alimenté par les comptes clients ou fournisseurs.'], ['Business Partner (BP)', 'Fiche unique pour clients et fournisseurs dans S/4HANA.'],
  ['EM/FR (GR/IR)', 'Compte d’attente entre la réception (MIGO) et la facture (MIRO).'], ['ACDOCA', 'Journal universel : table unique des lignes FI et CO.'], ['Clé de comptabilisation (posting key)', 'Code à 2 chiffres : débit/crédit et type de compte.'],
  ['Type de pièce (document type)', 'Code à 2 lettres qui classe les pièces (KR, DR, SA…).'], ['Centre de coûts', 'Lieu où naissent les coûts (un service).'], ['Centre de profit', 'Partie de l’entreprise dont on mesure le résultat.'],
  ['Ordre interne', 'Collecte les coûts d’un projet ponctuel, puis il est soldé.'], ['Charges secondaires', 'Comptes CO utilisés pour les répartitions internes.'], ['Imputation (assessment)', 'Répartition des coûts via un compte de charges secondaires (KSU5).'],
  ['Variante d’exercice', 'Définit les périodes : K4 = 12 + 4 périodes spéciales.'], ['Extourne', 'Pièce inverse qui annule une pièce (FB08) ou neutralise une régularisation.'], ['Fiori', 'Interface web en tuiles de SAP.'], ['3-way match', 'Rapprochement commande / réception / facture.'], ['CO-PA', 'Comptabilité de résultat : marge par produit, client, région.'],
];
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function viewToolsSap(view, S, toast) {
  const T = S.tcodes || [];
  view.innerHTML = `<header class="page-h"><div><h1>Lexique SAP</h1><p class="lead">Les transactions, clés et types de pièces à garder sous la main pendant tes premiers pas.</p></div>${sticker('ordi')}</header>
  <div class="card tool"><h2>${icon('search')}Transactions utiles en finance</h2>
    <div class="pcg-search"><span>${icon('search')}</span><input id="tq" type="search" autocomplete="off" placeholder="Code ou mot-clé : FB60, facture, amortissement, centre de coûts…"></div>
    <ul class="pcg-list" id="tres"></ul></div>
  <div class="grid-2">
    <div class="card tool"><h2>${icon('arrow-left-right')}Clés de comptabilisation</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Clé</th><th>Sens</th><th>Compte</th><th>Usage</th></tr></thead><tbody>${CLES.map(c => `<tr><td><b>${c[0]}</b></td><td>${c[1]}</td><td>${c[2]}</td><td>${c[3]}</td></tr>`).join('')}</tbody></table></div><p class="muted small">Clients 0x débit / 1x crédit · fournisseurs 2x débit / 3x crédit.</p></div>
    <div class="card tool"><h2>${icon('file-text')}Types de pièces</h2><div class="tbl-wrap"><table class="tbl"><tbody>${TYPES.map(t => `<tr><td><b>${t[0]}</b></td><td>${t[1]}</td></tr>`).join('')}</tbody></table></div><p class="muted small">K = Kreditor (fournisseur), D = Debitor (client), en allemand.</p></div>
  </div>
  <div class="card tool"><h2>${icon('book-text')}Glossaire</h2><dl class="gloss">${GLOSS.map(g => `<div><dt>${g[0]}</dt><dd>${g[1]}</dd></div>`).join('')}</dl></div>`;
  const all = T.map(([c, l]) => ({ c, l, k: norm(c + ' ' + l) }));
  const run = () => {
    const ws = norm($('#tq', view).value.trim()).split(/\s+/).filter(Boolean);
    const res = all.filter(a => ws.every(w => a.k.includes(w)));
    $('#tres', view).innerHTML = res.map(a => `<li><button class="pcg-i" data-c="${a.c}"><b>${a.c}</b><span>${esc(a.l)}</span><em>clique pour copier</em></button></li>`).join('') || '<li class="muted">Aucune transaction trouvée.</li>';
  };
  $('#tq', view).addEventListener('input', run);
  $('#tres', view).onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; navigator.clipboard?.writeText(b.dataset.c); toast(`${b.dataset.c} copié`); };
  run();
}
