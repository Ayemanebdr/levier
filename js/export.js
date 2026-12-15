// « Demander à Claude » : transforme un exercice ou un exemple (énoncé + correction) en texte
// propre (Markdown, formules en LaTeX) à coller dans une conversation avec Claude.
import { icon } from './icons.js';

/** HTML (chaîne ou élément, KaTeX rendu ou non) → Markdown lisible */
export function htmlToMd(src) {
  const root = typeof src === 'string' ? Object.assign(document.createElement('div'), { innerHTML: src }) : src;
  const out = walk(root, { list: [] });
  return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim();
}

function walk(node, st) {
  if (node.nodeType === 3) return node.nodeValue.replace(/\s+/g, ' ');
  if (node.nodeType !== 1) return '';
  const el = node, tag = el.tagName.toLowerCase(), cls = el.classList;
  if (['script', 'style', 'button', 'svg', 'input', 'textarea', 'select'].includes(tag)) return tag === 'svg' ? ' [schéma] ' : '';
  if (cls.contains('ex-ctrl') || cls.contains('no-export') || cls.contains('ask-btn')) return '';
  if (cls.contains('katex-display') || cls.contains('katex')) {
    const tex = el.querySelector('annotation')?.textContent || el.textContent;
    return cls.contains('katex-display') ? `\n$$${tex}$$\n` : `$${tex}$`;
  }
  if (cls.contains('katex-mathml') || cls.contains('katex-html')) return '';
  const kids = () => [...el.childNodes].map(n => walk(n, st)).join('');
  switch (tag) {
    case 'br': return '\n';
    case 'strong': case 'b': { const t = kids().trim(); return t ? `**${t}**` : ''; }
    case 'em': case 'i': { const t = kids().trim(); return t ? `*${t}*` : ''; }
    case 'code': return '`' + el.textContent + '`';
    case 'sup': return '^' + kids();
    case 'sub': return '_' + kids();
    case 'h1': case 'h2': case 'h3': return `\n\n## ${kids().trim()}\n\n`;
    case 'h4': case 'h5': return `\n\n### ${kids().trim()}\n\n`;
    case 'ul': case 'ol': {
      const ordered = tag === 'ol';
      const items = [...el.children].filter(c => c.tagName === 'LI');
      const ind = '  '.repeat(st.list.length);
      st.list.push(tag);
      const s = items.map((li, i) => `${ind}${ordered ? i + 1 + '.' : '-'} ${walk(li, st).trim().replace(/\n(?!\s*[-\d])/g, '\n' + ind + '   ')}`).join('\n');
      st.list.pop();
      return `\n${s}\n`;
    }
    case 'table': return '\n\n' + table(el, st) + '\n\n';
    case 'p': case 'div': case 'section': case 'article': case 'header': case 'blockquote': case 'dl': case 'figure':
      return `\n${kids()}\n`;
    case 'dt': return `\n**${kids().trim()}**\n`;
    case 'dd': return `${kids().trim()}\n`;
    default: return kids();
  }
}

function table(el, st) {
  const rows = [...el.querySelectorAll('tr')].filter(tr => tr.closest('table') === el);
  if (!rows.length) return '';
  const grid = rows.map(tr => [...tr.children].flatMap(td => {
    const t = walk(td, st).replace(/\s*\n\s*/g, ' ').replace(/\|/g, '/').trim();
    const span = +td.getAttribute('colspan') || 1;
    return [t, ...Array(span - 1).fill('')];
  }));
  const w = Math.max(...grid.map(r => r.length));
  grid.forEach(r => { while (r.length < w) r.push(''); });
  const line = r => `| ${r.join(' | ')} |`;
  return [line(grid[0]), line(Array(w).fill('---')), ...grid.slice(1).map(line)].join('\n');
}

const fallbackCopy = (text) => {
  const t = Object.assign(document.createElement('textarea'), { value: text });
  t.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.append(t); t.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { /* rien */ }
  t.remove(); return ok;
};
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return fallbackCopy(text); }
}

/**
 * Fenêtre « Demander à Claude » : texte prêt (modifiable), zone pour la question,
 * puis Copier / Ouvrir Claude / Partager.
 */
export function askClaude(text, { title = 'Demander à Claude', toast } = {}) {
  document.querySelector('.ask-modal')?.remove();
  const m = document.createElement('div');
  m.className = 'ask-modal';
  m.innerHTML = `<div class="ask-bg"></div><div class="ask-panel" role="dialog" aria-label="${title}">
    <div class="ask-h"><b>${icon('message-circle')}${title}</b><button class="icon-btn" data-x="close" aria-label="Fermer">${icon('x')}</button></div>
    <p class="muted small">L'énoncé <b>et</b> la correction sont prêts. Écris ta question en bas (par exemple : « pourquoi enlève-t-on l'amortissement ? »), puis copie et colle dans Claude.</p>
    <label class="ask-q"><span>Ma question</span><textarea rows="2" placeholder="Je ne comprends pas pourquoi…"></textarea></label>
    <details class="ask-prev"><summary>Voir le texte copié</summary><pre></pre></details>
    <div class="ask-actions">
      <button class="btn" data-x="copy">${icon('copy')}Copier</button>
      <button class="btn violet" data-x="open">${icon('external-link')}Copier et ouvrir Claude</button>
      ${navigator.share ? `<button class="btn ghost" data-x="share">${icon('share-2')}Partager</button>` : ''}
    </div></div>`;
  document.body.append(m);
  const q = m.querySelector('textarea'), pre = m.querySelector('pre');
  const full = () => text + `\n\n---\n**Ma question :** ${q.value.trim() || '(écris ta question ici)'}`;
  const upd = () => { pre.textContent = full(); };
  upd(); q.addEventListener('input', upd);
  setTimeout(() => q.focus(), 50);
  const close = () => m.remove();
  m.addEventListener('click', async e => {
    const x = e.target.closest('[data-x]')?.dataset.x;
    if (e.target.classList.contains('ask-bg') || x === 'close') return close();
    if (x === 'copy') { const ok = await copyText(full()); toast?.(ok ? `${icon('copy')}Copié : colle-le dans Claude` : 'Copie impossible : sélectionne le texte à la main'); if (ok) close(); else m.querySelector('details').open = true; }
    if (x === 'open') { await copyText(full()); window.open('https://claude.ai/new', '_blank', 'noopener'); toast?.(`${icon('copy')}Copié : colle-le dans la nouvelle conversation`); close(); }
    if (x === 'share') { try { await navigator.share({ title, text: full() }); close(); } catch { /* annulé */ } }
  });
  m.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}
