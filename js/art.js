// Illustrations maison (SVG) : mascotte, bulle de questions, décors.

/** Avatar rond (mascotte d'Ayemane) */
export function mascot(size = 44) {
  return `<span class="avatar" style="--s:${size}px"><img src="img/mascotte/avatar.webp" alt="" width="${size}" height="${size}"></span>`;
}
/** Sticker de la mascotte : pointe, lunettes, reflechit, victoire, casque, pouce, lit, ordi, idee, trophee, costume,
 *  graphique, colere, triste, choc, adore, dort, pense, diplome, lunettes-soleil, livres, explique, fier, question */
export function sticker(name, cls = '') {
  return `<img class="stk ${cls}" src="img/mascotte/${name}.webp" alt="" loading="lazy" draggable="false">`;
}

/** Bulle avec points d'interrogation (carte « Défi du jour ») */
export function questionBubble() {
  return `<svg class="art-bubble" viewBox="0 0 200 160" aria-hidden="true">
  <path d="M100 10 C150 10 188 38 188 76 C188 114 150 140 104 140 C94 140 85 139 77 136 L44 152 L52 126 C27 114 12 96 12 76 C12 38 50 10 100 10Z" fill="#fff" stroke="#121212" stroke-width="4"/>
  <g stroke="#121212" stroke-width="4" stroke-linejoin="round">
    <path d="M86 54 C86 36 120 32 122 52 C124 68 104 70 104 86 L104 92" fill="none" stroke="#21B27A" stroke-width="15" stroke-linecap="round"/>
    <circle cx="104" cy="114" r="8.5" fill="#21B27A"/>
    <path d="M44 70 C44 58 66 56 66 70 C66 80 56 81 56 90" fill="none" stroke="#FF8A3D" stroke-width="10" stroke-linecap="round"/>
    <circle cx="56" cy="106" r="6" fill="#FF8A3D"/>
    <path d="M138 78 C138 68 156 66 156 78 C156 86 148 88 148 94" fill="none" stroke="#8B6CFF" stroke-width="9" stroke-linecap="round"/>
    <circle cx="148" cy="108" r="5.5" fill="#8B6CFF"/>
  </g>
  <g stroke="#121212" stroke-width="4" stroke-linecap="round"><path d="M160 30 l10 -10"/><path d="M174 44 l12 -3"/><path d="M28 34 l-10 -8"/></g>
</svg>`;
}

/** Couronne (carte héros) */
export function crown() {
  return `<svg class="art-crown" viewBox="0 0 120 90" aria-hidden="true"><path d="M10 78 L16 22 L42 48 L60 10 L78 48 L104 22 L110 78Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/><circle cx="16" cy="18" r="7" fill="currentColor"/><circle cx="60" cy="8" r="7" fill="currentColor"/><circle cx="104" cy="18" r="7" fill="currentColor"/></svg>`;
}

/** Trophée (résultats) */
export function trophy() {
  return `<svg class="art-trophy" viewBox="0 0 120 120" aria-hidden="true"><g stroke="#121212" stroke-width="4" stroke-linejoin="round">
  <path d="M34 20 H86 V48 C86 64 74 76 60 76 C46 76 34 64 34 48Z" fill="#FFC93C"/>
  <path d="M34 28 H18 C18 46 26 54 36 54 M86 28 H102 C102 46 94 54 84 54" fill="none"/>
  <path d="M52 76 H68 V92 H52Z" fill="#FFC93C"/><path d="M38 92 H82 V106 H38Z" fill="#8B6CFF"/>
  <path d="M60 34 l4 9 10 1 -7.5 6.5 2.5 10 -9 -5.5 -9 5.5 2.5 -10 -7.5 -6.5 10 -1Z" fill="#fff"/></g></svg>`;
}
