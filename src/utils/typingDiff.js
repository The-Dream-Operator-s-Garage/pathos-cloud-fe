// The typing recorder's splice logic (docs/concepts/typing.md § 2.3, § 9.4).
// Pure: no DOM, no store, no network — it runs under node as it stands.
//
// The recorder works on a field's TEXT, not on keys: it reads the text
// before and after an input and emits the one splice that turns the first
// into the second. Every position and length is in UTF-16 code units.

export const INS_MAX = 65536

// § 2.3 — the cause of a splice, from the `inputType` of the `beforeinput`
// that announced it. Anything unknown, anything untrusted and any change
// that had no `beforeinput` at all is `x`.
const PASTE = new Set(['insertFromPaste', 'insertFromPasteAsQuotation', 'insertFromYank'])
const DROP = new Set(['insertFromDrop', 'deleteByDrag'])
const COMPOSE = new Set(['insertCompositionText', 'insertFromComposition', 'deleteCompositionText', 'insertReplacementText', 'insertTranspose'])
const TYPED = new Set(['insertText', 'insertLineBreak', 'insertParagraph'])

export const causeOf = (inputType, trusted = true) => {
  if (!trusted || typeof inputType !== 'string' || !inputType) return 'x'
  if (PASTE.has(inputType)) return 'p'
  if (DROP.has(inputType)) return 'd'
  if (COMPOSE.has(inputType)) return 'c'
  if (TYPED.has(inputType)) return 't'
  if (inputType.startsWith('delete')) return 't' // deleteByCut included; the two exceptions were taken above
  return 'x'
}

const isHigh = (c) => c >= 0xD800 && c <= 0xDBFF
const isLow = (c) => c >= 0xDC00 && c <= 0xDFFF

// § 9.4 — the minimal splice from `a` to `b`: the longest common prefix,
// then the longest common suffix of what remains, each shortened by one
// unit when it would cut a surrogate pair. null when the texts are equal.
export const diffSplice = (a, b) => {
  if (a === b) return null
  const n = a.length
  const m = b.length
  const min = Math.min(n, m)
  let p = 0
  while (p < min && a.charCodeAt(p) === b.charCodeAt(p)) p++
  // the prefix ends on a high surrogate whose low half differs: give it back
  if (p > 0 && isHigh(a.charCodeAt(p - 1)) && (isLow(a.charCodeAt(p)) || isLow(b.charCodeAt(p)))) p--
  let s = 0
  const maxS = min - p
  while (s < maxS && a.charCodeAt(n - 1 - s) === b.charCodeAt(m - 1 - s)) s++
  // the suffix starts on a low surrogate whose high half differs: give it back
  if (s > 0 && isLow(a.charCodeAt(n - s)) &&
    ((n - s - 1 >= p && isHigh(a.charCodeAt(n - s - 1))) || (m - s - 1 >= p && isHigh(b.charCodeAt(m - s - 1))))) s--
  return { pos: p, del: n - p - s, ins: b.slice(p, m - s) }
}

// § 2.5 — an insertion over 65 536 units is split into consecutive splices:
// the first carries the removal, the later ones start where the earlier
// insertion ended, and no cut falls inside a surrogate pair.
export const splitSplice = ({ pos, del, ins }, max = INS_MAX) => {
  if (ins.length <= max) return [{ pos, del, ins }]
  const parts = []
  let at = 0
  while (at < ins.length) {
    let end = Math.min(at + max, ins.length)
    if (end < ins.length && isHigh(ins.charCodeAt(end - 1)) && isLow(ins.charCodeAt(end))) end--
    parts.push({ pos: pos + at, del: at === 0 ? del : 0, ins: ins.slice(at, end) })
    at = end
  }
  return parts
}

export const applySplice = (text, pos, del, ins) => text.slice(0, pos) + ins + text.slice(pos + del)

// § 3.3 without the hashes: the text a list of events produces from `text`.
// Throws on an event that reaches past the end (a `range` break).
export const replayEvents = (text, events) => {
  let t = text
  for (let i = 0; i < events.length; i++) {
    const [, , pos, del, ins] = events[i]
    if (pos + del > t.length) throw new Error(`range: event ${i} reaches past the end of the text`)
    t = applySplice(t, pos, del, ins)
  }
  return t
}
