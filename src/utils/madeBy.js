// THE AUTHOR KINDS (free trial T11, docs/concepts/labels.md § The
// author-kind lens). The five partition every element; the API validates
// the words, this is how the dashboard says them.
export const MADE_BY_KINDS = ['original', 'alter_ego', 'agent', 'ghost', 'other']

export const MADE_BY = {
  original: { word: 'original', icon: 'person', title: 'Made by an invited person, as themselves' },
  alter_ego: { word: 'alter ego', icon: 'theater_comedy', title: 'Made by an alter ego or an organization mask' },
  agent: { word: 'agent', icon: 'smart_toy', title: 'Made by an agent' },
  ghost: { word: 'ghost', icon: 'blur_on', title: 'Made by a trial visitor (a hosted ghost)' },
  other: { word: 'other', icon: 'help_outline', title: 'Made by an organization or another kind of entity' }
}

// A stored default ({ include, exclude } | null) → the set of kinds kept.
export function keptKinds (def) {
  if (!def) return MADE_BY_KINDS.slice()
  if (def.include?.length) return MADE_BY_KINDS.filter((k) => def.include.includes(k))
  return MADE_BY_KINDS.filter((k) => !(def.exclude || []).includes(k))
}

// The set of kinds kept → the smallest body `PUT /feed/made-by` takes.
export function bodyFor (kept) {
  const keep = MADE_BY_KINDS.filter((k) => kept.includes(k))
  if (keep.length === MADE_BY_KINDS.length) return { madeBy: 'all' }
  const drop = MADE_BY_KINDS.filter((k) => !keep.includes(k))
  return drop.length <= keep.length ? { excludeMadeBy: drop } : { madeBy: keep }
}

// What the lens button says for a set of kept kinds.
export function markFor (kept) {
  if (kept.length === MADE_BY_KINDS.length) return 'all'
  if (kept.length === 1) return MADE_BY[kept[0]].word
  if (kept.length === MADE_BY_KINDS.length - 1) return 'no ' + MADE_BY[MADE_BY_KINDS.find((k) => !kept.includes(k))].word
  return `${kept.length}/${MADE_BY_KINDS.length}`
}
