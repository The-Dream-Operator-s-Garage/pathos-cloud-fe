// Blocks of the typing trace as the recorder builds and sends them
// (docs/concepts/typing.md § 2, § 3.2, § 8.1, § 9.3, § 9.6). Pure: no DOM,
// no store, no network.

export const FORMAT = 'pathos-typing-v1'
export const MAX_EVENTS = 2000
export const MAX_FILE_BYTES = 1048576
export const MAX_DT = 30000
export const MAX_SEQ = 100000
export const KEEPALIVE_MAX_BYTES = 65536
export const EMPTY_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'

const encoder = new TextEncoder()
export const utf8Length = (s) => encoder.encode(s).length

// ── § 3.2 — sha256hex(text): SHA-256 of the WHATWG UTF-8 encoding, no
// normalization. Synchronous on purpose: a block closed at `pagehide` has
// to be hashed and handed to `fetch` before the page is gone, and
// `crypto.subtle` only answers in a later task.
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

export const sha256hex = (text) => {
  const msg = encoder.encode(String(text))
  const len = msg.length
  const total = ((len + 9 + 63) >> 6) << 6 // + 0x80 + the 8 length bytes, up to a whole block
  const data = new Uint8Array(total)
  data.set(msg)
  data[len] = 0x80
  const view = new DataView(data.buffer)
  view.setUint32(total - 8, Math.floor(len / 0x20000000), false)
  view.setUint32(total - 4, (len << 3) >>> 0, false)
  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19])
  const w = new Uint32Array(64)
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false)
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15]
      const b = w[i - 2]
      const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3)
      const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0
    }
    let [a, b, c, d, e, f, g, hh] = h
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))
      const ch = (e & f) ^ (~e & g)
      const t1 = (hh + S1 + ch + K[i] + w[i]) | 0
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const t2 = (S0 + maj) | 0
      hh = g; g = f; f = e; e = (d + t1) | 0
      d = c; c = b; b = a; a = (t1 + t2) | 0
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh
  }
  let out = ''
  for (let i = 0; i < 8; i++) out += h[i].toString(16).padStart(8, '0')
  return out
}

// ── § 9.3 — a stream id: 22 characters of base64url over 16 random bytes.
export const streamIdFrom = (bytes) => {
  let bin = ''
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
export const newStreamId = () => streamIdFrom(crypto.getRandomValues(new Uint8Array(16)))

// ── § 2 — the file the server will serialize, so the recorder can close a
// block before it would pass the size limit (§ 2.5, § 8.1 "Size"). ───────
const PREV_MAX = 'nodes/' + '0'.repeat(64)

export const headerOf = (body, prev = null) => ({
  v: FORMAT,
  entity: body.entity,
  surface: body.surface,
  field: body.field,
  editing: body.editing,
  stream: body.stream,
  seq: body.seq,
  prev,
  started: body.started,
  base_sha256: body.base_sha256
})

export const countsOf = (events) => {
  const c = { events: events.length, typed: 0, pasted: 0, deleted: 0, other: 0 }
  for (const [, cause, , del, ins] of events) {
    c.deleted += del
    if (cause === 't' || cause === 'c') c.typed += ins.length
    else if (cause === 'p' || cause === 'd') c.pasted += ins.length
    else c.other += ins.length
  }
  return c
}

export const endedOf = (started, events) =>
  new Date(Date.parse(started) + events.reduce((sum, e) => sum + e[0], 0)).toISOString()

export const footerOf = (body) => ({
  ended: endedOf(body.started, body.events),
  result_sha256: body.result_sha256,
  ...countsOf(body.events)
})

// The exact text of the events file for a block and a `prev` (§ 2.1).
export const serializeFile = (body, prev = null) =>
  [JSON.stringify(headerOf(body, prev)), ...body.events.map((e) => JSON.stringify(e)), JSON.stringify(footerOf(body))].join('\n') + '\n'

// Size bookkeeping while a block is open. The header is counted with `prev`
// at its longest (the recorder cannot know it) and the footer at a fixed
// ceiling: five counts of ten digits at most.
export const FOOTER_MAX_BYTES = 256
export const headerMaxBytes = (head) => utf8Length(JSON.stringify(headerOf(head, PREV_MAX))) + 1
export const eventBytes = (event) => utf8Length(JSON.stringify(event)) + 1

// ── § 8.1 — the request body of POST /typing/blocks, keys in the table's
// order. `route` is left out when it is unknown (absent = empty). ────────
export const blockBody = (b) => {
  const body = {
    entity: b.entity,
    state: b.state,
    stream: b.stream,
    seq: b.seq,
    surface: b.surface,
    field: b.field ?? null
  }
  if (b.route != null) body.route = b.route
  body.editing = b.editing ?? null
  body.started = b.started
  body.base_sha256 = b.base_sha256
  body.result_sha256 = b.result_sha256
  body.events = b.events
  return body
}

// ── § 9.6 — what the recorder does with each answer of the door. ───────
//   done     accepted (201, or 200 existed): leave the queue
//   retry    kept and tried again later (network, 5xx, 429, 401)
//   wait     kept: an earlier block of the stream has not landed yet
//   notice   kept: the entity has no log, the notice was not answered
//   foreign  kept for its own entity; this session stops sending it
//   drop     dropped: it will never be accepted
//   drop-stream  dropped with every later entry of its stream
export const dispositionOf = ({ status, code = null, expectedSeq = null, seq = null }) => {
  if (status === 200 || status === 201) return 'done'
  if (!status || status >= 500 || status === 429 || status === 401) return 'retry'
  if (status === 409 && code === 40940) {
    return Number.isInteger(expectedSeq) && Number.isInteger(seq) && expectedSeq < seq ? 'wait' : 'drop-stream'
  }
  if (status === 409 && code === 40944) return 'notice'
  if (status === 403 && code === 40341) return 'foreign'
  if (status === 409 && code === 40943) return 'drop'
  if ([40002, 40020, 40021, 41310, 40340, 40310, 40400].includes(code) || status === 413) return 'drop'
  // An answer the contract does not list. With the house envelope's code a
  // 4xx will not change by itself; without one it is not the door speaking
  // (a proxy, a build with no typing routes yet), so the block is kept.
  return code != null && status >= 400 && status < 500 ? 'drop' : 'retry'
}

// The order the queue is sent in: oldest stream first, `seq` inside it.
export const queueOrder = (a, b) =>
  (a.order - b.order) || (a.stream < b.stream ? -1 : a.stream > b.stream ? 1 : 0) || (a.seq - b.seq)
