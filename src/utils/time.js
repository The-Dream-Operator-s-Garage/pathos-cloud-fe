import { currentLocale, formatDate, relativeTime } from 'src/i18n'
import { SOURCE } from 'src/i18n/languages'

// Relative time formatter for any pathchain item.
// Accepts a timestamp + an optional moment object (preferred when present).
//
// Inputs handled defensively:
//   - undefined / null / empty       → ''
//   - unparseable string             → ''
//   - clock skew (timestamp in the
//     future relative to client)     → 'just now' (small skew) or absolute form
//
// The words and the date's form follow the chosen language (src/i18n).
//
// The pattern: if `moment` is provided with a `time_utc` (DATETIME from the
// moment table), it wins. Otherwise fall back to the record's own `created_at`.

const parseTs = (input) => {
  if (input == null || input === '') return null
  const ts = input instanceof Date ? input : new Date(input)
  const ms = ts.getTime()
  return Number.isFinite(ms) ? ms : null
}

// Resolve the best timestamp from (moment, createdAt) — moment first.
const resolveMs = (createdAt, moment) => {
  const fromMoment = moment ? parseTs(moment.time_utc) : null
  if (fromMoment != null) return fromMoment
  return parseTs(createdAt)
}

export const timeAgo = (createdAt, moment = null) => {
  const ms = resolveMs(createdAt, moment)
  return ms == null ? '' : relativeTime(ms)
}

// Full absolute form for hover tooltips.
export const absoluteTime = (createdAt, moment = null) => {
  const ms = resolveMs(createdAt, moment)
  if (ms == null) return ''
  // Prefer the pathchain library's `time` string when known — that's the
  // moment as it was authored. Falls back to a locale form.
  if (moment?.time) return `${moment.time}  (${formatDate(ms)})`
  return formatDate(ms)
}

// A moment's date as the API writes it, "Wed, 30 Dec 2026 · 12:44 AM": the
// hour of the place where it was anchored, in English. English keeps the
// text; another language writes the same hour its own way.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MOMENT = /^\w{3}, (\d{1,2}) (\w{3}) (\d{4}) · (\d{1,2}):(\d{2}) ([AP])M$/
// some answers carry the bare instant instead, its UTC hour the place's own
const ISO = /^\d{4}-\d\d-\d\dT[\d:.]+Z$/
const HOW = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }
// An instant with no place of its own, written on the moments' clock and naming
// it, so that it reads beside a moment without seeming another day.
export const utcTime = (at) => formatDate(at, { ...HOW, timeZoneName: 'short' })
export const momentText = (datetime) => {
  const m = currentLocale() === SOURCE ? null : MOMENT.exec(datetime || '')
  if (!m) return currentLocale() !== SOURCE && ISO.test(datetime || '') ? formatDate(datetime, HOW) : datetime || ''
  const hour = (Number(m[4]) % 12) + (m[6] === 'P' ? 12 : 0)
  return formatDate(Date.UTC(Number(m[3]), MONTHS.indexOf(m[2]), Number(m[1]), hour, Number(m[5])), HOW)
}
