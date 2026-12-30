import { formatDate, relativeTime } from 'src/i18n'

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
