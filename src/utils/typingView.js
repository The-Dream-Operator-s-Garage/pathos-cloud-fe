// THE TYPING TRACE, IN WORDS (keylogger wave 1, F2). Pure formatting for the
// typing components: what a status, a break, a cause and a count read as.
// Shapes are docs/concepts/typing.md § 8.5 (GET /api/refs/typing) and § 4.

// § 11, in one line. Every surface that shows a verdict states it.
export const TYPING_HONESTY =
  'A typing trace, never a certificate: it shows what this browser recorded and the server received, not that a human hand typed it.'

// § 4.3. `tone` picks the colour, `word` is what the surface says.
export const TYPING_STATUS = {
  complete: { word: 'complete', icon: 'check_circle', tone: 'ok', title: 'every version has a trace, every block replayed, and each replay ended on the version\'s text' },
  partial: { word: 'partial', icon: 'incomplete_circle', tone: 'gap', title: 'part of the text has no trace; nothing in the trace contradicts itself' },
  broken: { word: 'broken', icon: 'error', tone: 'bad', title: 'the evidence disagrees with itself' },
  untraced: { word: 'untraced', icon: 'keyboard_hide', tone: 'gap', title: 'this version has no typing trace' }
}
export const statusMeta = (status) => TYPING_STATUS[status] || null

// The attribution tags of § 4.1 (+ `b`, utils/typingReplay.js).
export const TYPING_TAGS = {
  t: { word: 'typed', title: 'typed on the keyboard' },
  c: { word: 'composed', title: 'typed through composition, autocorrect or dictation' },
  p: { word: 'pasted', title: 'pasted' },
  d: { word: 'dropped', title: 'dropped in' },
  x: { word: 'program', title: 'inserted by the program (a format button, an undo, a rewrite)' },
  u: { word: 'unaccounted', title: 'in the text with no event that put it there' },
  b: { word: 'earlier', title: 'text this version started from' }
}
// The legend's order.
export const TYPING_LEGEND = ['t', 'c', 'p', 'd', 'x', 'u', 'b']

const BREAK_TEXT = {
  untraced: 'this version has no typing trace',
  base: 'a block does not start from the text before it',
  body: 'the typing does not end on this version\'s text',
  erased: 'a block was removed by its owner',
  file: 'an events file is missing or malformed',
  sequence: 'a block disagrees with the chain around it',
  range: 'an event reaches past the end of the text',
  result: 'the events do not produce the text the block states'
}
const REASON_TEXT = {
  recorder_off: 'the recorder was off',
  erased: 'the block before it was erased',
  no_trace: 'nothing was recorded'
}
const CONTRADICTIONS = new Set(['file', 'sequence', 'range', 'result'])

// A break of § 8.5 as one sentence + its class.
export function breakLine (br) {
  if (!br) return null
  let text = BREAK_TEXT[br.kind] || br.kind
  if (br.kind === 'erased') {
    text = br.detail === 'trashed' ? 'a block is in its owner\'s bin' : 'a block was erased by its owner'
  }
  const reason = br.reason ? (REASON_TEXT[br.reason] || br.reason) : ''
  return {
    kind: br.kind,
    contradiction: CONTRADICTIONS.has(br.kind),
    text,
    reason,
    full: reason ? `${text}: ${reason}` : text
  }
}

// Why the scrubber is not offered (utils/typingReplay.js `reason`).
export const REPLAY_REASON = {
  base_locked: 'the version before this one is locked to you, so this one cannot be replayed',
  base_missing: 'the text this version started from is not available, so it cannot be replayed',
  no_replay: 'no block of this version replays from the text before it',
  no_events: '',
  no_blocks: ''
}

// 590 → 0.6s · 6190 → 6.2s · 125000 → 2m 05s · 3780000 → 1h 03m
export function fmtDuration (ms) {
  const n = Number(ms)
  if (!Number.isFinite(n) || n < 0) return ''
  if (n < 60000) return `${(n / 1000).toFixed(1)}s`
  const s = Math.round(n / 1000)
  const two = (v) => String(v).padStart(2, '0')
  if (s < 3600) return `${Math.floor(s / 60)}m ${two(s % 60)}s`
  return `${Math.floor(s / 3600)}h ${two(Math.floor((s % 3600) / 60))}m`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// An ISO instant in UTC, the chips' rule: `25 Dec 2026 · 18:03:11`.
export function fmtStamp (iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const two = (v) => String(v).padStart(2, '0')
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()} · ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())}`
}

export const plural = (n, word) => `${n} ${word}${Number(n) === 1 ? '' : 's'}`

// ── the shapes ──────────────────────────────────────────────────────────
// A block entry is a card, the house locked stub, or the § 4.6 stub of a
// thrown or erased block.
export const isStub = (b) => !!b && b.locked === true
export const isGone = (b) => isStub(b) && (b.trashed === true || b.erased === true)
export const stubAddress = (b) => (b && b.hash ? `${b.kind || 'skeletons'}/${b.hash}` : '')

// A block card in a few words, for its chip: `6.2s · 40 typed · 13 pasted`.
export function blockSummary (block) {
  if (!block || isStub(block)) return ''
  const c = block.counts || {}
  return [
    fmtDuration(block.duration_ms),
    `${c.typed ?? 0} typed`,
    c.pasted ? `${c.pasted} pasted` : '',
    c.other ? `${c.other} program` : ''
  ].filter(Boolean).join(' · ')
}

// What the section is showing, from one GET /api/refs/typing answer:
//   none     unsupported, or no version of the chain has a block
//   owner    the owner: block cards, the verdict, the replay
//   replay   a reader granted the events files
//   verdict  a reader granted the counts and the timing, no text
//   mixed    some blocks granted, others locked: no verdict
//   locked   a trace is attached and none of it is readable
export function sectionState (res) {
  if (!res || res.supported === false || !res.attached) return 'none'
  if (res.grant === 'owner' || res.grant === 'replay' || res.grant === 'verdict') return res.grant
  const blocks = (res.versions || []).flatMap((v) => v.blocks || [])
  return blocks.some((b) => !isStub(b)) ? 'mixed' : 'locked'
}

// The counts of a verdict as the line draws them. `typed`, `pasted` and
// `unaccounted` always; `program` only when the program put text there.
export function verdictCounts (verdict) {
  if (!verdict) return []
  const rows = [
    { key: 'typed', tag: 't', n: verdict.typed, word: 'typed', title: verdict.composed ? `${verdict.typed} typed, ${verdict.composed} of them through composition, autocorrect or dictation` : 'typed on the keyboard, of the final text' },
    { key: 'pasted', tag: 'p', n: verdict.pasted, word: 'pasted', title: 'pasted or dropped, of the final text' },
    { key: 'unaccounted', tag: 'u', n: verdict.unaccounted, word: 'unaccounted', title: 'in the final text with no event that put it there' }
  ]
  if (verdict.other) rows.splice(2, 0, { key: 'other', tag: 'x', n: verdict.other, word: 'program', title: 'inserted by the program, of the final text' })
  return rows
}
