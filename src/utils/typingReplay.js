// THE TYPING TRACE, REPLAYED IN THE BROWSER (keylogger wave 1, F2).
//
// Pure and synchronous: no imports, no DOM, no network. It restates
// docs/concepts/typing.md § 3 (the hash, one block) and § 4.1 (a node's whole
// history, the bridge) for the replay scrubber, which has to show the text at
// any event and say which run was typed, pasted or put there by the program.
//
// The unit is the contract's: UTF-16 code units, the unit of a JavaScript
// string index. Attribution is kept as a STRING with one tag character per
// code unit of the text, so a splice of the text is the same splice of the
// tags.
//
// This is a reader's replay, not the verifier. It runs the hash checks a
// block carries (`base`, `range`, `result`) and the bridge, and it cannot run
// the `file` and `sequence` checks, which need the stored bytes and the
// chain: the verdict a surface states is always the server's.

export const EMPTY_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'

// Attribution tags. The five causes of § 2.3, `u` of § 4.1 (in the text with
// no event that put it there), and one tag of this file's own: `b`, text a
// version started from whose attribution this reader cannot know (the entry
// before it could not be replayed for them).
export const TAG_UNACCOUNTED = 'u'
export const TAG_EARLIER = 'b'

// ── § 3.2 the hash ──────────────────────────────────────────────────────
// SHA-256 of the text as the WHATWG encoder writes it (an unpaired surrogate
// becomes EF BF BD). Written out so the replay stays synchronous and works on
// an origin where `crypto.subtle` is not offered.
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
])

export function sha256hex (text) {
  const bytes = new TextEncoder().encode(String(text))
  const bits = bytes.length * 8
  const padded = new Uint8Array(((bytes.length + 9 + 63) >> 6) << 6)
  padded.set(bytes)
  padded[bytes.length] = 0x80
  const view = new DataView(padded.buffer)
  view.setUint32(padded.length - 8, Math.floor(bits / 0x100000000))
  view.setUint32(padded.length - 4, bits >>> 0)

  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ])
  const w = new Uint32Array(64)
  for (let off = 0; off < padded.length; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4)
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15]
      const b = w[i - 2]
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3)
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0
    }
    let [a, b, c, d, e, f, g, hh] = h
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))
      const ch = (e & f) ^ (~e & g)
      const t1 = (hh + S1 + ch + K[i] + w[i]) >>> 0
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const t2 = (S0 + maj) >>> 0
      hh = g; g = f; f = e; e = (d + t1) >>> 0
      d = c; c = b; b = a; a = (t1 + t2) >>> 0
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh
  }
  let out = ''
  for (let i = 0; i < 8; i++) out += h[i].toString(16).padStart(8, '0')
  return out
}

// ── § 3.3 one event, one block ──────────────────────────────────────────
// One splice. Null when the event reaches past the end of the text (`range`).
export function applyEvent (text, tags, event) {
  const pos = event[2]
  const del = event[3]
  const ins = event[4]
  if (pos + del > text.length) return null
  return {
    text: text.slice(0, pos) + ins + text.slice(pos + del),
    tags: tags.slice(0, pos) + String(event[1]).repeat(ins.length) + tags.slice(pos + del)
  }
}

const baseOf = (block) => block?.header?.base_sha256 || block?.base_sha256 || null
const resultOf = (block) => block?.footer?.result_sha256 || block?.result_sha256 || null

// replayBlock of § 3.3. `{ ok: true, text, tags }`, or `{ ok: false, kind,
// event }` with kind `base` | `range` | `result`: the block then contributes
// nothing and the caller keeps the text and the tags it had.
export function replayBlock (block, text, tags) {
  if (sha256hex(text) !== baseOf(block)) return { ok: false, kind: 'base', event: null }
  let state = { text, tags }
  const events = block.events || []
  for (let i = 0; i < events.length; i++) {
    state = applyEvent(state.text, state.tags, events[i])
    if (!state) return { ok: false, kind: 'range', event: i }
  }
  if (sha256hex(state.text) !== resultOf(block)) return { ok: false, kind: 'result', event: null }
  return { ok: true, text: state.text, tags: state.tags }
}

// ── § 4.1 the bridge ────────────────────────────────────────────────────
// The tags of `body`, keeping the longest common prefix and then the longest
// common suffix of `text`, everything between marked unaccounted.
export function bridge (text, tags, body) {
  const n = text.length
  const m = body.length
  const max = Math.min(n, m)
  let p = 0
  while (p < max && text.charCodeAt(p) === body.charCodeAt(p)) p++
  let s = 0
  while (s < max - p && text.charCodeAt(n - 1 - s) === body.charCodeAt(m - 1 - s)) s++
  return tags.slice(0, p) + TAG_UNACCOUNTED.repeat(m - p - s) + tags.slice(n - s)
}

// § 4.2 over a tag string.
export function countTags (tags) {
  const n = { t: 0, c: 0, p: 0, d: 0, x: 0, u: 0, b: 0 }
  for (let i = 0; i < tags.length; i++) n[tags[i]] = (n[tags[i]] || 0) + 1
  return {
    length: tags.length,
    typed: n.t + n.c,
    composed: n.c,
    pasted: n.p + n.d,
    other: n.x,
    unaccounted: n.u,
    earlier: n.b
  }
}

// ── the chain, for one reader ───────────────────────────────────────────
// A block the reader can replay: a card that came with its events.
const hasEvents = (block) => !!block && !block.locked && Array.isArray(block.events)

const CHECKPOINT = 64

// Replays `versions` (the `versions` of GET /api/refs/typing?events=1, oldest
// first) and returns one entry per version:
//
//   { ref, replayable, reason, base, baseTags, steps, blocks, checkpoints,
//     text, tags, bridged, matches, durationMs }
//
// · `base` is the body of the entry before (the empty string for the first):
//   § 8.5, bodies come from nowhere else. When that entry is locked or came
//   without a body, the version cannot be replayed for this reader:
//   `replayable` false, `reason` `base_locked` | `base_missing`.
// · `steps` are the scrub positions after the base: one per event of every
//   block that replayed (`{ kind: 'event', block, index, event, at }`, `at`
//   the milliseconds since the version's first event), then one
//   `{ kind: 'bridge' }` when the events did not end on the version's body.
// · `blocks` says what became of each block: `{ ok, kind, event, from, count }`
//   with kind null | `base` | `range` | `result` | `file` | `sequence` (the
//   server's own break on that block, taken from `versions[].breaks`) |
//   `unreadable` (a stub, or a card with no events for this reader).
// · `replayable` also needs at least one block that replayed; `reason` is
//   then `no_blocks` | `no_events` | `no_replay`.
// · `text` / `tags` are the state after the version: its body when known.
export function replayChain (versions) {
  const out = []
  let prev = { body: '', tags: '', known: true }
  for (const v of versions || []) {
    const entry = {
      ref: v.ref,
      replayable: false,
      reason: null,
      base: null,
      baseTags: null,
      steps: [],
      blocks: [],
      checkpoints: [],
      text: null,
      tags: null,
      bridged: false,
      matches: false,
      durationMs: 0
    }
    const body = !v.locked && typeof v.body === 'string' ? v.body : null
    const blocks = v.blocks || []

    if (prev.body == null) {
      entry.reason = prev.locked ? 'base_locked' : 'base_missing'
      entry.blocks = blocks.map(() => ({ ok: false, kind: 'unreadable', event: null, from: 0, count: 0 }))
      out.push(entry)
      prev = { body, tags: body == null ? null : TAG_EARLIER.repeat(body.length), locked: !!v.locked }
      continue
    }

    const baseTags = prev.tags != null && prev.tags.length === prev.body.length
      ? prev.tags
      : TAG_EARLIER.repeat(prev.body.length)
    entry.base = prev.body
    entry.baseTags = baseTags

    // A block the SERVER set aside for a check this file cannot run (`file`,
    // `sequence`: they need the stored bytes and the chain) contributes
    // nothing here either, so the scrubber never shows as typed what the
    // verdict counts as unaccounted.
    const refused = new Map((Array.isArray(v.breaks) ? v.breaks : [])
      .filter((br) => br.block && (br.kind === 'file' || br.kind === 'sequence'))
      .map((br) => [br.block, br.kind]))

    let text = prev.body
    let tags = baseTags
    let at = 0
    let replayed = 0
    blocks.forEach((b, bi) => {
      if (!hasEvents(b)) {
        entry.blocks.push({ ok: false, kind: 'unreadable', event: null, from: entry.steps.length, count: 0 })
        return
      }
      if (refused.has(b.ref)) {
        entry.blocks.push({ ok: false, kind: refused.get(b.ref), event: null, from: entry.steps.length, count: 0 })
        return
      }
      const r = replayBlock(b, text, tags)
      if (!r.ok) {
        entry.blocks.push({ ok: false, kind: r.kind, event: r.event, from: entry.steps.length, count: 0 })
        return
      }
      const from = entry.steps.length
      b.events.forEach((event, index) => {
        // Blocks follow one another on the scrubber with no pause between
        // them: the time between two sittings is not typing time.
        at += index === 0 ? 0 : event[0]
        entry.steps.push({ kind: 'event', block: bi, index, event, at })
      })
      entry.blocks.push({ ok: true, kind: null, event: null, from, count: b.events.length })
      text = r.text
      tags = r.tags
      replayed++
    })
    entry.durationMs = at

    if (body != null && text !== body) {
      tags = bridge(text, tags, body)
      text = body
      entry.bridged = true
      if (replayed) entry.steps.push({ kind: 'bridge', block: null, index: null, event: null, at })
    }
    entry.text = body == null ? (replayed ? text : null) : text
    entry.tags = entry.text == null ? null : tags
    entry.matches = body != null && !entry.bridged
    entry.replayable = replayed > 0
    if (!entry.replayable) {
      entry.reason = !blocks.length ? 'no_blocks' : (blocks.some(hasEvents) ? 'no_replay' : 'no_events')
    }

    // Checkpoints: the state before step 0, 64, 128, … so a scrub replays at
    // most 63 splices.
    if (entry.replayable) {
      let s = { text: entry.base, tags: entry.baseTags }
      for (let i = 0; i < entry.steps.length; i++) {
        if (i % CHECKPOINT === 0) entry.checkpoints.push(s)
        s = stepState(entry, s, i, body)
      }
    }

    out.push(entry)
    prev = { body, tags: body == null ? null : tags, locked: !!v.locked }
  }
  return out
}

const stepState = (entry, state, i, body) => {
  const step = entry.steps[i]
  if (step.kind === 'bridge') return { text: body, tags: bridge(state.text, state.tags, body) }
  return applyEvent(state.text, state.tags, step.event)
}

// The state after `k` steps of a replayed version (0 = its base, `steps.length`
// = its end). `{ text, tags, step }`, `step` being the step that produced it
// (null at 0).
export function frameAt (entry, k) {
  if (!entry || !entry.replayable) return { text: '', tags: '', step: null }
  const n = Math.max(0, Math.min(entry.steps.length, Math.floor(k) || 0))
  if (n === 0) return { text: entry.base, tags: entry.baseTags, step: null }
  if (n === entry.steps.length) return { text: entry.text, tags: entry.tags, step: entry.steps[n - 1] }
  const c = Math.floor((n - 1) / CHECKPOINT)
  let s = entry.checkpoints[c]
  for (let i = c * CHECKPOINT; i < n; i++) s = stepState(entry, s, i, entry.text)
  return { text: s.text, tags: s.tags, step: entry.steps[n - 1] }
}

const isHigh = (c) => c >= 0xd800 && c <= 0xdbff
const isLow = (c) => c >= 0xdc00 && c <= 0xdfff

// The text cut into runs of one tag, for drawing: `[{ tag, text }]`. A run
// never ends between the two halves of a surrogate pair (a bridge counts code
// units and can put its edge there): the pair goes whole to the earlier run,
// so joining the runs always gives back the text.
export function runsOf (text, tags) {
  const runs = []
  let start = 0
  for (let i = 1; i <= text.length; i++) {
    if (i < text.length && tags[i] === tags[start]) continue
    if (i < text.length && isLow(text.charCodeAt(i)) && isHigh(text.charCodeAt(i - 1))) continue
    runs.push({ tag: tags[start] || TAG_EARLIER, text: text.slice(start, i) })
    start = i
  }
  return runs
}
