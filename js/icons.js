import data from './icon-data.js';
/** Icône Lucide en SVG inline */
export function icon(name, cls = '') {
  const p = data[name] || data['info'];
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}
