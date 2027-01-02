// WHO SPEAKS, SAID ONCE: which messages of a conversation show their author.
//
// A RUN is one author's consecutive messages, each at most five minutes after
// the one before it. A card between two messages (a poll, an invitation) ends
// the run. Only the first message of a run shows the author.
//
// A PAIR repeats nobody: in a quick exchange every message opens a run, which
// would put a face on every bubble. There the side of the bubble already says
// who speaks, so each person is shown at the first run head of each day.
export const RUN_GAP_MS = 5 * 60 * 1000

const isMessage = (item) => (item.kind || 'message') === 'message'

const timeOf = (item) => {
  const ms = Date.parse(item.moment?.time_utc || item.created_at || '')
  return Number.isFinite(ms) ? ms : null
}

// `items` oldest first → the Set of item ids whose bubble shows its author.
export function runHeads (items, { pair = false } = {}) {
  const heads = new Set()
  const shown = new Map() // author id → the day they were last shown
  let before = null // { author, at } of the message just above
  for (const item of items || []) {
    if (!item || !isMessage(item)) { before = null; continue }
    const author = item.author?.id ?? null
    const at = timeOf(item)
    const goesOn = before && author != null && before.author === author &&
      at != null && before.at != null && Math.abs(at - before.at) <= RUN_GAP_MS
    if (!goesOn) {
      const day = at == null ? '' : new Date(at).toDateString()
      if (!pair || author == null || shown.get(author) !== day) {
        heads.add(item.id)
        shown.set(author, day)
      }
    }
    before = { author, at }
  }
  return heads
}
