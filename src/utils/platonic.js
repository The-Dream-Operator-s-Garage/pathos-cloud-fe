// PLATONIC DISCLOSURE (2026-12-04, labeling plan § 4.3). A platonic entity
// is one nobody logs into — a channel, an artist, a person the platform
// read off a public link — and it owns what was published for it. Every
// face that draws one must say so, in the same words, or the signature the
// server made reads as the person's own act.
//
// `platonic` is the block the API puts on identity cards, entity summaries
// and related-entity faces: { platonic: true, kind, steward: { entity_id,
// name }, keys: [{ scheme, value, url }], reference: { key, source, url } |
// null, same_as?: { entity_id } } — or null for everyone else. `reference`
// (2026-12-05) is the Wikipedia / fandom.com page that backs a PERSON.

import { has, t } from 'src/i18n'

export const PLATONIC_ICON = 'account_balance'

// One line for a title / a caption: "platonic channel · stewarded by DOG
// Library — read from public links, not written by them". '' when the
// entity is not platonic.
export function platonicLine (platonic) {
  if (!platonic) return ''
  const steward = platonic.steward?.name || t('common.platonic.library')
  if (!platonic.kind) return t('common.platonic.line', { steward })
  const raw = String(platonic.kind).toLowerCase()
  const key = `common.platonic.kind.${raw}`
  return t('common.platonic.lineOf', { kind: has(key) ? t(key) : raw, steward })
}

// The account address the entity was keyed from (its first key), if any.
// A person's keys are their PAGE, never an account.
const PAGE_SCHEMES = ['wikipedia', 'fandom', 'wikidata']
export function platonicAccount (platonic) {
  return platonic?.keys?.find((k) => k.url && !PAGE_SCHEMES.includes(k.scheme))?.url || ''
}
