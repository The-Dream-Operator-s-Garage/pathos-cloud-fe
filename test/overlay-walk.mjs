// node test/overlay-walk.mjs — utils/overlayWalk.js
import assert from 'node:assert/strict'
import fs from 'node:fs'
// The package is not `type: module`: the file is read as one here.
const src = fs.readFileSync(new URL('../src/utils/overlayWalk.js', import.meta.url), 'utf8')
const { overlayWalk } = await import('data:text/javascript,' + encodeURIComponent(src))

const freeze = (o) => { Object.values(o).forEach((v) => v && typeof v === 'object' && freeze(v)); return Object.freeze(o) }
const walk = freeze({
  success: true,
  skeleton: { id: 5, path: 'skeletons/aa', locked: true },
  slots: [
    { slotName: 'TITLE', ref: 'nodes/1', refKind: 'nodes', textValue: 'Hello', textLength: 5, lock: 'unlocked', integrity: { status: 'ok' } },
    { slotName: 'CONTENT', ref: 'nodes/2', refKind: 'nodes', textValue: null, textLength: null, lock: 'locked' },
    { slotName: 'AUTHOR', ref: 'entities/3', refKind: 'entities', textValue: null },
    { slotName: 'SECRETIVE', ref: 'nodes/4', refKind: 'nodes', textValue: null, value_withheld: true },
    { slotName: 'constructor', ref: 'nodes/5', refKind: 'nodes', textValue: 'odd name' }
  ]
})
const before = JSON.stringify(walk)
const out = overlayWalk(walk, { TITLE: 'Hola', CONTENT: 'Texto', SECRETIVE: 'no', GONE: 'x' })

assert.deepEqual(out.slots[0], { ...walk.slots[0], textValue: 'Hola', translated: true })
assert.deepEqual(out.slots[1], { ...walk.slots[1], textValue: 'Texto', translated: true })
assert.equal(out.slots[2], walk.slots[2], 'an unnamed slot is the same object')
assert.equal(out.slots[3], walk.slots[3], 'a withheld slot stays withheld')
assert.equal(out.slots[4], walk.slots[4], 'an inherited name is no field')
assert.equal(out.skeleton, walk.skeleton)
assert.equal(out.slots.length, 5)
assert.equal(JSON.stringify(walk), before, 'the original is untouched')
assert.equal(overlayWalk(walk, null), walk)
assert.equal(overlayWalk(null, { TITLE: 'x' }), null)
assert.equal(overlayWalk(walk.slots, { TITLE: 'Hola' })[0].textValue, 'Hola', 'a slot list works too')
assert.deepEqual(overlayWalk(walk, { TITLE: '' }).slots[0].textValue, '')
assert.equal(overlayWalk(walk, { TITLE: 7 }).slots[0], walk.slots[0], 'only text')
console.log('ok   overlayWalk: 13 checks')
