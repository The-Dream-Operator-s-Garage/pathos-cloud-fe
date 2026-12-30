// A translation laid over a walk's slots: a COPY where each slot named in
// `fields` carries the translated text as its `textValue` and is marked
// `translated: true`. Every other value is the original's own object: refs,
// locks, integrity, lengths. The walk passed in is never written to, so what
// edits, forks, copies or saves reads the original.
//
// `walk` is the walk's answer ({ skeleton, slots, … }) or its slot list.
// Pure, no imports: test/overlay-walk.mjs runs it in Node.
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k)

const overlaySlots = (slots, fields) => slots.map((s) => (
  s && own(fields, s.slotName) && typeof fields[s.slotName] === 'string' && !s.value_withheld && !s.value_locked
    ? { ...s, textValue: fields[s.slotName], translated: true }
    : s
))

export function overlayWalk (walk, fields) {
  if (!walk || !fields) return walk
  if (Array.isArray(walk)) return overlaySlots(walk, fields)
  return Array.isArray(walk.slots) ? { ...walk, slots: overlaySlots(walk.slots, fields) } : walk
}
