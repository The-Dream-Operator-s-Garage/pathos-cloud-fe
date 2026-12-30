// A TYPING BLOCK, READABLE (docs/concepts/typing.md § 16). Pure but for its words.
// Turns the events of one block into what a person reads: the steps in the
// order they happened (runs of keystrokes joined into the words they made)
// and the text the block ended with.
//
// An event is [dt, cause, pos, del, ins] (§ 2.3): `dt` ms since the event
// before it, `pos` / `del` in UTF-16 code units, `cause` one of t c p d x.
//
// `baseText` is the text the block started from, or null when it is not
// known. Then the block is replayed on a run of unknown characters just long
// enough for every event to fit: what the block wrote is exact, what was
// already there reads as a gap.

import { t } from 'src/i18n'

// A pause this long starts a new row, so the table shows where the hand stopped.
export const PAUSE_MS = 4000

const WORDS = { t: 'typed', c: 'composed', p: 'pasted', d: 'dropped', x: 'program' }

// The shortest base that lets every event land inside the text.
const neededBase = (events) => {
  let need = 0
  let len = 0
  for (const [, , pos, del, ins] of events) {
    if (pos + del > len) { need += pos + del - len; len = pos + del }
    len += ins.length - del
  }
  return need
}

// One removed stretch as { text, unknown }: the characters this view knows,
// and how many it does not (they were in the text before the block).
const removedOf = (cells) => {
  let text = ''
  let unknown = 0
  for (const c of cells) {
    if (c.c == null) unknown += 1
    else text += c.c
  }
  return { text, unknown }
}

/**
 * → { steps, text, totals }
 *   steps: [{ n, at, until, action, cause, ins, removed: { text, unknown }, events }]
 *     action: 'typed' | 'composed' | 'pasted' | 'dropped' | 'program' | 'deleted' | 'replaced'
 *   text:  [{ tag, s } | { tag: 'gap', n }] — the text after the block, in
 *          runs of one origin (`b` = was there before, else the event's cause)
 *   totals: { events, ms, known }  (`known`: the base text was known)
 */
export function readableBlock (events, baseText = null) {
  const list = Array.isArray(events) ? events : []
  const known = typeof baseText === 'string'
  const buf = known
    ? baseText.split('').map((c) => ({ c, o: 'b' }))
    : Array.from({ length: neededBase(list) }, () => ({ c: null, o: 'b' }))

  const steps = []
  let now = 0
  let last = null
  for (const [dt, cause, pos, del, ins] of list) {
    now += dt
    const removed = removedOf(buf.slice(pos, pos + del))
    buf.splice(pos, del, ...ins.split('').map((c) => ({ c, o: cause })))
    const action = del > 0 ? (ins ? 'replaced' : 'deleted') : (WORDS[cause] || 'program')
    const paused = last ? now - last.until > PAUSE_MS : true

    // keystrokes that continue the run before them join its row
    if (last && !paused && last.action === action && last.cause === cause) {
      if (del === 0 && (action === 'typed' || action === 'composed') && pos === last.end) {
        last.ins += ins
        last.end = pos + ins.length
        last.until = now
        last.events += 1
        continue
      }
      if (action === 'deleted' && pos + del === last.pos) { // backspace
        last.removed = { text: removed.text + last.removed.text, unknown: removed.unknown + last.removed.unknown }
        last.pos = pos
        last.until = now
        last.events += 1
        continue
      }
      if (action === 'deleted' && pos === last.pos) { // forward delete
        last.removed = { text: last.removed.text + removed.text, unknown: last.removed.unknown + removed.unknown }
        last.until = now
        last.events += 1
        continue
      }
    }
    last = { n: steps.length + 1, at: now, until: now, action, cause, ins, removed, pos, end: pos + ins.length, events: 1 }
    steps.push(last)
  }

  const text = []
  for (const cell of buf) {
    const tail = text[text.length - 1]
    if (cell.c == null) {
      if (tail && tail.tag === 'gap') tail.n += 1
      else text.push({ tag: 'gap', n: 1 })
    } else if (tail && tail.tag === cell.o) tail.s += cell.c
    else text.push({ tag: cell.o, s: cell.c })
  }
  return { steps, text, totals: { events: list.length, ms: now, known } }
}

// `1:02.4` from the block's start.
export function fmtOffset (ms) {
  const total = Math.max(0, Math.round(ms / 100) / 10)
  const m = Math.floor(total / 60)
  const s = total - m * 60
  return `${m}:${s < 10 ? '0' : ''}${s.toFixed(1)}`
}

// A stretch of text as one line a person can read: a line break shows as ↵,
// a tab as ⇥, so nothing typed is invisible in a table cell.
export const showText = (s) => String(s || '').replace(/\n/g, '↵\n').replace(/\t/g, '⇥')

// A step's action for the eye (`action` itself is a class name and a value).
export const actionWord = (action) => t(`common.typingReadable.action.${action}`)

// The steps as a Markdown table (the "copy" button).
export function stepsMarkdown (steps) {
  const cell = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\n/g, '↵').replace(/\t/g, '⇥')
  const what = (st) => {
    const gone = st.removed.text || st.removed.unknown
      ? `~~${cell(st.removed.text)}${st.removed.unknown ? ` (${t('common.typingReadable.earlier', { count: st.removed.unknown }, st.removed.unknown)})` : ''}~~`
      : ''
    return [gone, cell(st.ins)].filter(Boolean).join(' → ')
  }
  return [`| # | ${['at', 'action', 'text'].map((c) => t(`common.typingReadable.column.${c}`)).join(' | ')} |`, '|---|---|---|---|']
    .concat(steps.map((st) => `| ${st.n} | ${fmtOffset(st.at)} | ${actionWord(st.action)} | ${what(st)} |`))
    .join('\n')
}
