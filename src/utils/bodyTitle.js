// A POST'S DEFAULT TITLE (2026-12-30, user ask): the first line the author
// wrote, as plain words. A line that holds no words of its own (blank, a rule,
// an embed, a bare link, a table's divider) is passed over, and the markdown
// that dressed the line is taken off.

const MAX = 120

const REF = /!?\+?\[\[pathos:[^\]|]*(?:\|([^\]]*))?\]\]/g

const plain = (line) => line
  .replace(/^\s*(?:>\s*)*(?:#{1,6}\s+|[-*+]\s+(?:\[[ xX]\]\s+)?|\d+[.)]\s+)?/, '')
  .replace(/\s+#+\s*$/, '')
  .replace(/⟪[^⟫]*⟫/g, '')
  .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/<\/?[a-zA-Z][^>]*>/g, '')
  .replace(/\*\*|__|~~|`/g, '')
  .replace(/(^|[^\p{L}\p{N}*_])([*_])(\S(?:.*?\S)?)\2(?![\p{L}\p{N}])/gu, '$1$3')
  .replace(/\s+/g, ' ')
  .trim()

const hasWords = (s) => /[\p{L}\p{N}]/u.test(s)

export function titleFromBody (body) {
  for (const line of String(body || '').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) continue
    // words of its own: what is left once refs and bare addresses are out
    if (!hasWords(plain(line.replace(REF, '').replace(/https?:\/\/\S+/g, '')))) continue
    const words = plain(line.replace(REF, (_, label) => label || ''))
    if (words.length <= MAX) return words
    const cut = words.slice(0, MAX - 1)
    return cut.slice(0, cut.lastIndexOf(' ') > MAX / 2 ? cut.lastIndexOf(' ') : undefined) + '…'
  }
  return ''
}

// The name of the first element a body refers to: what a tab says when the
// draft has no words yet.
export function firstRefLabel (body) {
  for (const m of String(body || '').matchAll(REF)) if (m[1]?.trim()) return m[1].trim()
  return ''
}
