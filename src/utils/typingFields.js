// Which fields the typing recorder may record, and what it calls them
// (docs/concepts/typing.md § 7, § 9.1, § 9.2). Pure: the functions that take
// an element only use `tagName`, `getAttribute`, `closest`, `parentElement`
// and `isContentEditable`, so a plain object stands in for one under node.

export const SURFACES = ['NOTE', 'POST', 'COMMENT', 'CHAT', 'FIELD', 'SEARCH']

// ── § 7 — the field rule, the same text on both sides of the door ──────
export const normalizeField = (raw) => {
  if (raw == null) return null
  const s = String(raw)
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .trim().toLowerCase().slice(0, 64)
  return s || null
}

const DENY_PART = /password|passphrase|passcode|passkey|secret|token|credential|apikey|privatekey|accesskey|capabilitykey|cardnumber|onetime|mnemonic|seedphrase|recovery|verification|invitecode|loginticket/
const DENY_WORD = new Set(['pass', 'pwd', 'pin', 'otp', 'totp', 'mfa', '2fa', 'cvv', 'cvc', 'ssn', 'key', 'keys', 'invite', 'ticket', 'seed'])

// Wave 3: the same fold as the door (api/utils/typingFormat.js): the whole
// name as sent, accents stripped, full-width and look-alike letters of other
// scripts read as the letters they resemble. The stored name is still
// normalizeField's; the fold only widens refusal.
const _LOOKALIKE = {
  а: 'a',
  в: 'b',
  с: 'c',
  ԁ: 'd',
  е: 'e',
  һ: 'h',
  і: 'i',
  ј: 'j',
  к: 'k',
  ӏ: 'l',
  м: 'm',
  н: 'h',
  о: 'o',
  р: 'p',
  ѕ: 's',
  т: 't',
  у: 'y',
  х: 'x',
  ԝ: 'w',
  ѵ: 'v',
  ց: 'g',
  ո: 'n',
  ս: 'u',
  օ: 'o',
  α: 'a',
  β: 'b',
  ε: 'e',
  ι: 'i',
  κ: 'k',
  ν: 'v',
  ο: 'o',
  ρ: 'p',
  τ: 't',
  υ: 'u',
  χ: 'x',
  ω: 'w',
  ı: 'i',
  ł: 'l',
  ø: 'o',
  đ: 'd',
  ß: 'ss',
  æ: 'ae',
  œ: 'oe'
}
const _LOOKALIKE_CAPS = {
  А: 'a',
  В: 'b',
  Е: 'e',
  К: 'k',
  М: 'm',
  Н: 'h',
  О: 'o',
  Р: 'p',
  С: 'c',
  Т: 't',
  Х: 'x',
  Ѕ: 's',
  І: 'i',
  Ј: 'j',
  У: 'y',
  Α: 'a',
  Β: 'b',
  Ε: 'e',
  Ζ: 'z',
  Η: 'h',
  Ι: 'i',
  Κ: 'k',
  Μ: 'm',
  Ν: 'n',
  Ο: 'o',
  Ρ: 'p',
  Τ: 't',
  Υ: 'y',
  Χ: 'x'
}
const _foldName = (raw) => {
  const split = String(raw)
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
  // capitals first: a Greek capital nu reads N, the small one reads v
  let s = split.normalize('NFKD').replace(/\p{M}+/gu, '')
    .replace(/\P{ASCII}/gu, (ch) => _LOOKALIKE_CAPS[ch] ?? ch).toLowerCase()
  s = s.replace(/\P{ASCII}/gu, (ch) => _LOOKALIKE[ch] ?? ch)
  return s
}

export const denied = (field) => {
  if (field == null) return false
  const stored = normalizeField(field)
  for (const s of [stored, _foldName(field)]) {
    if (!s) continue
    if (DENY_PART.test(s.replace(/[^a-z0-9]/g, ''))) return true // anywhere in the name, separators removed
    if (s.split(/[^a-z0-9]+/).some((w) => DENY_WORD.has(w))) return true // as a whole word of the name
  }
  return false
}

// ── § 7 — what the client never records ───────────────────────────────
const INPUT_TYPES = new Set(['text', 'search', 'url', 'email', 'tel'])
const attr = (el, name) => (el && typeof el.getAttribute === 'function' ? el.getAttribute(name) : null)

// 'value' for an input or textarea the rule allows, 'editable' for a
// contenteditable host, null for anything the recorder never reads.
export const recordableKind = (el) => {
  if (!el || !el.tagName) return null
  const tag = String(el.tagName).toUpperCase()
  if (tag === 'TEXTAREA') return 'value'
  if (tag === 'INPUT') {
    const type = attr(el, 'type')
    if (type == null || type === '') return 'value'
    return INPUT_TYPES.has(String(type).trim().toLowerCase()) ? 'value' : null
  }
  return el.isContentEditable ? 'editable' : null
}

export const isPasswordInput = (el) =>
  !!el && String(el.tagName || '').toUpperCase() === 'INPUT' && String(attr(el, 'type') || '').trim().toLowerCase() === 'password'

export const autocompleteDenied = (value) => {
  if (value == null) return false
  // the attribute is a space-separated token list ("section-x billing cc-number")
  return String(value).toLowerCase().split(/\s+/).some((t) =>
    t === 'current-password' || t === 'new-password' || t === 'one-time-code' || t.startsWith('cc-'))
}

export const typingOff = (el) => !!(el && typeof el.closest === 'function' && el.closest('[data-typing="off"]'))

// An `id` a framework minted for the element (Quasar's `f_<uuid>` /
// `qf_<uuid>`, Vue's `v-0` / `v:0`, a bare uuid). It names nothing, changes
// on every mount, and no deny rule can judge it: it is not a field name.
const GENERATED_ID = /^(?:q?f_)?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$|^v[-:]\d+(?:[-:]\d+)*$/i
export const generatedId = (id) => typeof id === 'string' && GENERATED_ID.test(id.trim())

// § 9.2 — `data-typing-field`, else `name`, else `id`, else null; normalized.
// A generated id counts as no id.
export const fieldNameOf = (el) => {
  const id = attr(el, 'id')
  const raw = attr(el, 'data-typing-field') || attr(el, 'name') || (id && !generatedId(id) ? id : null) || null
  return normalizeField(raw)
}

// What the page calls the field: its `aria-label`, its `placeholder`, the
// label of the Quasar field around it, a `<label>` around it. The words the
// writer reads, for a field that carries no name of its own.
const text = (node) => (node && typeof node.textContent === 'string' ? node.textContent.replace(/\s+/g, ' ').trim() : '')
export const fieldLabelsOf = (el) => {
  const out = []
  for (const name of ['aria-label', 'placeholder', 'title']) {
    const v = attr(el, name)
    if (v && String(v).trim()) out.push(String(v).trim())
  }
  try {
    const qfield = typeof el?.closest === 'function' ? el.closest('.q-field') : null
    const qlabel = qfield && typeof qfield.querySelector === 'function' ? text(qfield.querySelector('.q-field__label')) : ''
    if (qlabel) out.push(qlabel)
    else if (typeof el?.closest === 'function') {
      const label = text(el.closest('label'))
      if (label) out.push(label)
    }
  } catch (_) { /* a stand-in element that cannot answer the selector */ }
  return out
}

// A field that names itself with `data-typing-field` is judged by that name
// alone (§ 7: "a surface that needs such a field recorded names it
// otherwise"). Any other field is also refused when the words on it trip the
// deny rule: an unnamed "Join secret" input must not be recorded because
// nobody gave it a `name`.
export const labelDenied = (el) => {
  if (!el || attr(el, 'data-typing-field')) return false
  return fieldLabelsOf(el).some((l) => denied(l))
}

// § 9.1 — the SURFACE leaf: the nearest `data-typing-surface`, else SEARCH
// for a search input, else FIELD.
export const surfaceOf = (el) => {
  const host = el && typeof el.closest === 'function' ? el.closest('[data-typing-surface]') : null
  const named = host ? String(attr(host, 'data-typing-surface') || '').trim().toUpperCase() : ''
  if (SURFACES.includes(named)) return named
  const search = String(el?.tagName || '').toUpperCase() === 'INPUT' && String(attr(el, 'type') || '').trim().toLowerCase() === 'search'
  return search ? 'SEARCH' : 'FIELD'
}

export const NODE_REF = /^nodes\/[0-9a-f]{64}$/
export const ENTITY_REF = /^entities\/[0-9a-f]{64}$/
export const STREAM_ID = /^[A-Za-z0-9_-]{16,64}$/

// § 9.1 — the raw `data-typing-editing` value of the field or an ancestor
// (null when none carries it). `validNodeRef` is what may be sent.
export const editingAttrOf = (el) => {
  const host = el && typeof el.closest === 'function' ? el.closest('[data-typing-editing]') : null
  return host ? attr(host, 'data-typing-editing') : null
}
export const validNodeRef = (ref) => (typeof ref === 'string' && NODE_REF.test(ref) ? ref : null)

// The first segment of a dashboard route path ('/feed/12' → 'feed', '/' →
// ''). null when it does not fit the door's pattern: the key is then left
// out of the block (§ 8.1: absent means the same as empty).
export const routeSegment = (path) => {
  const seg = String(path || '').replace(/^[#/]+/, '').split(/[/?#]/)[0].toLowerCase()
  return /^[a-z0-9-]{0,64}$/.test(seg) ? seg : null
}
export const isAuthRoute = (path) => String(path || '').replace(/^[#/]+/, '').split(/[/?#]/)[0].toLowerCase() === 'auth'

// Why a field is not recorded, or null when it is. `target` is the element
// the event fired on, `host` the element the recorder treats as the field
// (the same one, except under a registered adapter).
// `anyKind` is for a host with a registered adapter: the adapter names the
// text, so the event may come from any element of the editor.
export const exclusionOf = (target, host, routePath, anyKind = false) => {
  if (isAuthRoute(routePath)) return 'route'
  if (typingOff(target) || typingOff(host)) return 'off'
  if (!anyKind && !recordableKind(target)) return 'kind'
  if (autocompleteDenied(attr(target, 'autocomplete')) || autocompleteDenied(attr(host, 'autocomplete'))) return 'autocomplete'
  if (denied(fieldNameOf(host)) || (target !== host && denied(fieldNameOf(target)))) return 'name'
  if (labelDenied(host) || (target !== host && labelDenied(target))) return 'label'
  return null
}
