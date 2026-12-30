// THE TYPING TRACE, IN WORDS (keylogger wave 1, F2). Pure formatting for the
// typing components: what a status, a break, a cause and a count read as.
// Shapes are docs/concepts/typing.md § 8.5 (GET /api/refs/typing) and § 4.

import { date } from 'quasar'
import { currentLocale, formatDate, formatFixed, has, t } from 'src/i18n'
import { SOURCE } from 'src/i18n/languages'

// § 4.3. `tone` picks the colour, `word` is what the surface says.
export const TYPING_STATUS = {
  complete: {
    icon: 'check_circle',
    tone: 'ok',
    get word () { return t('common.typingView.status.complete.word') },
    get title () { return t('common.typingView.status.complete.title') }
  },
  partial: {
    icon: 'incomplete_circle',
    tone: 'gap',
    get word () { return t('common.typingView.status.partial.word') },
    get title () { return t('common.typingView.status.partial.title') }
  },
  broken: {
    icon: 'error',
    tone: 'bad',
    get word () { return t('common.typingView.status.broken.word') },
    get title () { return t('common.typingView.status.broken.title') }
  },
  untraced: {
    icon: 'keyboard_hide',
    tone: 'gap',
    get word () { return t('common.typingView.status.untraced.word') },
    get title () { return t('common.typingView.status.untraced.title') }
  }
}
export const statusMeta = (status) => TYPING_STATUS[status] || null

// The attribution tags of § 4.1 (+ `b`, utils/typingReplay.js).
export const TYPING_TAGS = {
  t: {
    get word () { return t('common.typingView.tag.typed.word') },
    get title () { return t('common.typingView.tag.typed.title') }
  },
  c: {
    get word () { return t('common.typingView.tag.composed.word') },
    get title () { return t('common.typingView.tag.composed.title') }
  },
  p: {
    get word () { return t('common.typingView.tag.pasted.word') },
    get title () { return t('common.typingView.tag.pasted.title') }
  },
  d: {
    get word () { return t('common.typingView.tag.dropped.word') },
    get title () { return t('common.typingView.tag.dropped.title') }
  },
  x: {
    get word () { return t('common.typingView.tag.program.word') },
    get title () { return t('common.typingView.tag.program.title') }
  },
  u: {
    get word () { return t('common.typingView.tag.unaccounted.word') },
    get title () { return t('common.typingView.tag.unaccounted.title') }
  },
  b: {
    get word () { return t('common.typingView.tag.earlier.word') },
    get title () { return t('common.typingView.tag.earlier.title') }
  }
}
// The legend's order.
export const TYPING_LEGEND = ['t', 'c', 'p', 'd', 'x', 'u', 'b']

const BREAK_KEYS = {
  untraced: 'common.typingView.break.untraced',
  base: 'common.typingView.break.base',
  body: 'common.typingView.break.body',
  erased: 'common.typingView.break.erased',
  file: 'common.typingView.break.file',
  sequence: 'common.typingView.break.sequence',
  range: 'common.typingView.break.range',
  result: 'common.typingView.break.result'
}
const REASON_KEYS = {
  recorder_off: 'common.typingView.reason.recorderOff',
  erased: 'common.typingView.reason.erased',
  no_trace: 'common.typingView.reason.noTrace'
}
const CONTRADICTIONS = new Set(['file', 'sequence', 'range', 'result'])

// A break of § 8.5 as one sentence + its class.
export function breakLine (br) {
  if (!br) return null
  let text = BREAK_KEYS[br.kind] ? t(BREAK_KEYS[br.kind]) : br.kind
  if (br.kind === 'erased') {
    text = br.detail === 'trashed' ? t('common.typingView.break.binned') : t('common.typingView.break.erasedForGood')
  }
  const reason = br.reason ? (REASON_KEYS[br.reason] ? t(REASON_KEYS[br.reason]) : br.reason) : ''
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
  get base_locked () { return t('common.typingView.noReplay.baseLocked') },
  get base_missing () { return t('common.typingView.noReplay.baseMissing') },
  get no_replay () { return t('common.typingView.noReplay.noBlock') },
  no_events: '',
  no_blocks: ''
}

// The name of a typing surface (NOTE, POST…) inside a sentence.
export const surfaceWord = (surface) => (has(`typing.surface.${surface}`) ? t(`typing.surface.${surface}`) : String(surface || ''))

// 590 → 0.6s · 6190 → 6.2s · 125000 → 2m 05s · 3780000 → 1h 03m
export function fmtDuration (ms) {
  const n = Number(ms)
  if (!Number.isFinite(n) || n < 0) return ''
  if (n < 60000) return `${formatFixed(n / 1000)}s`
  const s = Math.round(n / 1000)
  const two = (v) => String(v).padStart(2, '0')
  if (s < 3600) return `${Math.floor(s / 60)}m ${two(s % 60)}s`
  return `${Math.floor(s / 3600)}h ${two(Math.floor((s % 3600) / 60))}m`
}

// The month's short name in the chosen language (Quasar's language pack).
const monthName = (month) => date.formatDate(new Date(2000, month, 1), 'MMM')

// An ISO instant in UTC, the chips' rule: `25 Dec 2026 · 18:03:11`; another
// language writes the same instant in its own form.
const STAMP = { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZone: 'UTC' }
export function fmtStamp (iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  if (currentLocale() !== SOURCE) return formatDate(d, STAMP)
  const two = (v) => String(v).padStart(2, '0')
  return `${d.getUTCDate()} ${monthName(d.getUTCMonth())} ${d.getUTCFullYear()} · ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())}`
}

// The same instant for a tooltip: English keeps the chain's own ISO form.
export const whenText = (iso) => (currentLocale() === SOURCE ? iso : fmtStamp(iso) || iso)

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
    t('common.typingView.count.typed', { count: c.typed ?? 0 }, c.typed ?? 0),
    c.pasted ? t('common.typingView.count.pasted', { count: c.pasted }, c.pasted) : '',
    c.other ? t('common.typingView.count.program', { count: c.other }, c.other) : ''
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
    { key: 'typed', tag: 't', n: verdict.typed, word: TYPING_TAGS.t.word, title: verdict.composed ? t('common.typingView.verdict.composed', { typed: verdict.typed, composed: verdict.composed }) : t('common.typingView.verdict.typed') },
    { key: 'pasted', tag: 'p', n: verdict.pasted, word: TYPING_TAGS.p.word, title: t('common.typingView.verdict.pasted') },
    { key: 'unaccounted', tag: 'u', n: verdict.unaccounted, word: TYPING_TAGS.u.word, title: t('common.typingView.verdict.unaccounted') }
  ]
  if (verdict.other) rows.splice(2, 0, { key: 'other', tag: 'x', n: verdict.other, word: TYPING_TAGS.x.word, title: t('common.typingView.verdict.program') })
  return rows
}
