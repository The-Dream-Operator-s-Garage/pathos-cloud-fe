// PLATONIC DISCLOSURE (2026-12-04, labeling plan § 4.3). A platonic entity
// is one nobody logs into — a channel, an artist, a person the platform
// read off a public link — and it owns what was published for it. Every
// face that draws one must say so, in the same words, or the signature the
// server made reads as the person's own act.
//
// `platonic` is the block the API puts on identity cards, entity summaries
// and related-entity faces: { platonic: true, kind, steward: { entity_id,
// name }, keys: [{ scheme, value, url }] } — or null for everyone else.

export const PLATONIC_ICON = 'account_balance'

// One line for a title / a caption: "platonic channel · stewarded by DOG
// Library — read from public links, not written by them". '' when the
// entity is not platonic.
export function platonicLine (platonic) {
  if (!platonic) return ''
  const kind = platonic.kind ? ` ${String(platonic.kind).toLowerCase()}` : ''
  const steward = platonic.steward?.name || 'the DOG Library'
  return `platonic${kind} · stewarded by ${steward} — read from public links, not written by them`
}

// The account address the entity was keyed from (its first key), if any.
export function platonicAccount (platonic) {
  return platonic?.keys?.find((k) => k.url)?.url || ''
}
