import { t } from 'src/i18n'

// THE AUTHOR KINDS (free trial T11, docs/concepts/labels.md § The
// author-kind lens). The five partition every element; the API validates
// the words, this is how the dashboard says them.
export const MADE_BY_KINDS = ['original', 'alter_ego', 'agent', 'ghost', 'other']

// `word`, `title` and `without` ("no agent") are read in the chosen language each time.
export const MADE_BY = {
  original: {
    icon: 'person',
    get word () { return t('common.madeBy.original.word') },
    get title () { return t('common.madeBy.original.title') },
    get without () { return t('common.madeBy.without.original') }
  },
  alter_ego: {
    icon: 'theater_comedy',
    get word () { return t('common.madeBy.alterEgo.word') },
    get title () { return t('common.madeBy.alterEgo.title') },
    get without () { return t('common.madeBy.without.alterEgo') }
  },
  agent: {
    icon: 'smart_toy',
    get word () { return t('common.madeBy.agent.word') },
    get title () { return t('common.madeBy.agent.title') },
    get without () { return t('common.madeBy.without.agent') }
  },
  ghost: {
    icon: 'blur_on',
    get word () { return t('common.madeBy.ghost.word') },
    get title () { return t('common.madeBy.ghost.title') },
    get without () { return t('common.madeBy.without.ghost') }
  },
  other: {
    icon: 'help_outline',
    get word () { return t('common.madeBy.other.word') },
    get title () { return t('common.madeBy.other.title') },
    get without () { return t('common.madeBy.without.other') }
  }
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

// A set of kept kinds in one short mark, English in every language: the feed's
// menu compares it. `markText` is the same mark for the eye.
const plainWord = (kind) => kind.replace('_', ' ')
const leftOut = (kept) => MADE_BY_KINDS.find((k) => !kept.includes(k))
export function markFor (kept) {
  if (kept.length === MADE_BY_KINDS.length) return 'all'
  if (kept.length === 1) return plainWord(kept[0])
  if (kept.length === MADE_BY_KINDS.length - 1) return 'no ' + plainWord(leftOut(kept))
  return `${kept.length}/${MADE_BY_KINDS.length}`
}
export function markText (kept) {
  if (kept.length === MADE_BY_KINDS.length) return t('common.madeBy.all')
  if (kept.length === 1) return MADE_BY[kept[0]].word
  if (kept.length === MADE_BY_KINDS.length - 1) return MADE_BY[leftOut(kept)].without
  return markFor(kept)
}
