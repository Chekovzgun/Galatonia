// ER03: only move a simple, link-free opening paragraph. Never infer
// semantic equivalence from word overlap. Keep the source paragraph intact.
export const presentationPilots = Object.freeze(["archon-sphere","archon-armed-forces","misan-republic","mermaids","fornstein","third-arkos-civil-war","lorraine-voltrune","aux-computer","ka12-rica","archonian-public-utilities"]);
const normal = s => s.replace(/\s+/g,' ').trim();
export function planArticleLead(summary, body, enabled = true) {
  const fallback = {mode:'summary',summary,parts:[]};
  if (!enabled || typeof body !== 'string') return fallback;
  const block = body.trimStart().split(/\r?\n[ \t]*\r?\n/)[0]?.trim();
  // Reject links, entities, HTML, inline code, escaped text, headings, lists,
  // indented blocks and all formatting except balanced bold spans.
  if (!block || !/^[\p{L}\p{N}*“‘"']/u.test(block) ||
      /[\[\]<>`\\_~]/.test(block) || /&(?:#|[a-z]+;)/i.test(block) ||
      /(?:^|\n)\s*(?:#|>|[-+*]\s|\d+\.\s| {4}|\t)/.test(block) ||
      / {2,}\r?\n/.test(block)) return fallback;
  const chunks = block.split('**');
  if (chunks.length%2!==1 || chunks.some(s=>s.includes('*')) ||
      chunks.some((s,i)=>i%2===1&&!s.trim())) return fallback;
  // Preserve indexes of bold spans even where the initial plain chunk is empty.
  const formatted=chunks.map((text,i)=>({text:normal(text),bold:i%2===1,raw:text.replace(/\r?\n/g,' ')}));
  const plain=normal(chunks.join(''));
  if (!plain) return fallback;
  return {mode:normal(summary)===plain?'exact-repeat':'relocated',summary,parts:formatted};
}
