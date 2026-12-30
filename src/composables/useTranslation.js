// ── AN ELEMENT'S TEXT IN ANOTHER LANGUAGE (doc/ui/shared-b.md § Translation) ──
// One shared state per element address, so its card in the feed, in the side
// viewer and in a window always agree. The key (shared/TranslateKey.vue)
// drives it; whoever draws the text asks `translatedOf(address)` and draws
// that in place of its own. The original is never written to: edit, fork,
// copy, share, pin and save go on reading the element itself.
//
// NOTHING IS ASKED OF THE API until a person presses the key: a feed holds
// hundreds of cards. The one exception is an element this person already
// translated in this tab (session storage: ids and the choice, never text):
// after a reload its open order is waited for again and its shown
// translation is read again.
import { reactive, shallowReactive, ref, computed, effectScope, watch, onMounted, onBeforeUnmount, unref } from 'vue'
import { translationService } from 'src/services/translation.service'
import { authService } from 'src/services/auth.service'
import { useAuthStore } from 'src/stores/auth'
import { sessionToken } from 'src/utils/session'
import { t, currentLocale, intlTag, formatNumber, LANGUAGES } from 'src/i18n'
import { fmtDog } from 'src/utils/dog'

const MEMORY_KEY = 'pathos_translate'
const MEMORY_MAX = 60
const POLL_FIRST = 1000
const POLL_MAX = 6000
export const MAX_CHARS = 40000

const AGENT_NAMES = { haiku: 'Haiku', sonnet: 'Sonnet' }
export const agentName = (key) => AGENT_NAMES[key] || key

const session = {
  get (k) { try { return sessionStorage.getItem(k) } catch (_) { return null } },
  set (k, v) { try { sessionStorage.setItem(k, v) } catch (_) { /* refused: this page only */ } }
}

// The keys are drawn once the server said this person can order here (the
// boot check, `GET /identity/verify` → `translate`), and leave again when a
// request finds translations switched off.
export const translationsOff = ref(true)
const turnOff = () => { translationsOff.value = true }
const askOffered = (id) => authService.verify()
  .then((r) => { if (owner === (id ?? null)) translationsOff.value = !r.translate })
  .catch(() => { /* not known: no key */ })

// A post answers to its skeleton's address.
const canon = (address) => String(address || '').replace(/^posts\//, 'skeletons/')
export const translatableAddress = (address) => /^(?:skeletons|posts|nodes)\/[0-9a-f]{64}$/.test(String(address || ''))

const LANG_CODES = LANGUAGES.map((l) => l.code)
const defaultLang = () => (LANG_CODES.includes(currentLocale()) ? currentLocale() : 'en')

// A language's name in the reader's own language: "English", "inglés".
export const languageName = (code) => {
  if (!code) return ''
  try { return new Intl.DisplayNames([intlTag()], { type: 'language' }).of(code) || code } catch (_) { return code }
}

// ── the book: address → state ──────────────────────────────────────────────
const book = shallowReactive(new Map())
const readers = new Map() // address → how many keys of it are mounted
const timers = new Map() // address → { id, wait }
let owner = null // the entity this book belongs to
let memory = {}

const textKey = (lang, agent) => `${lang}/${agent}`
const base = (tag) => String(tag || '').toLowerCase().split('-')[0]

const newState = (address) => reactive({
  address,
  lang: defaultLang(),
  agent: '', // '' until the reader picks one: the server's pick stands
  pay: '', // the same, for someone with both ways to pay
  summary: null,
  loading: false,
  ordering: false,
  texts: {}, // 'es/haiku' → the finished translation
  ids: {}, // the same key → its id, to read it again after a reload
  shown: '', // the key the line under the head speaks of
  showing: false, // is it drawn in place of the original?
  open: null, // { id, lang, agent }: the order being waited for
  sent: false, // an order left and its id is not known yet
  problem: null, // { code, values, run }
  say: '', // what the live region reads out
  speaker: null // the key that reads it out: the one pressed last
})

const remember = (s) => {
  if (book.get(s.address) !== s) return // another identity's, or forgotten
  delete memory[s.address]
  if (s.open || s.sent || Object.keys(s.ids).length) {
    memory[s.address] = { lang: s.lang, agent: s.agent, shown: s.shown, showing: s.showing, ids: { ...s.ids }, open: s.open ? { ...s.open } : null, sent: s.sent }
  }
  for (const k of Object.keys(memory).slice(0, -MEMORY_MAX)) delete memory[k]
  session.set(MEMORY_KEY, JSON.stringify({ owner, items: memory }))
}

const stopTimer = (address) => { clearTimeout(timers.get(address)?.id); timers.delete(address) }

// A translation is of the text ONE identity may read: another identity
// starts with an empty book.
const adoptOwner = (id) => {
  for (const a of [...timers.keys()]) stopTimer(a)
  book.clear()
  owner = id ?? null
  translationsOff.value = true
  if (sessionToken()) askOffered(id)
  memory = {}
  try {
    const kept = JSON.parse(session.get(MEMORY_KEY) || 'null')
    if (kept && kept.owner === owner && kept.items && typeof kept.items === 'object') memory = kept.items
  } catch (_) { /* unreadable: nothing remembered */ }
  for (const a of readers.keys()) recall(a)
}

let started = false
// Called at boot (App.vue): the check of a cached session is the same request.
export const startTranslations = () => {
  if (started) return
  started = true
  const auth = useAuthStore()
  adoptOwner(auth.entityId)
  effectScope(true).run(() => watch(() => auth.entityId, (id) => { if ((id ?? null) !== owner) adoptOwner(id) }))
  document.addEventListener('visibilitychange', () => {
    for (const [address, s] of book) {
      if (document.hidden) stopTimer(address)
      else if (s.open) waitFor(s, 0)
    }
  })
}

const stateOf = (address) => {
  let s = book.get(address)
  if (!s) { s = newState(address); book.set(address, s) }
  return s
}

// What this tab remembers of an element, when a key of it is mounted.
function recall (address) {
  if (translationsOff.value) return
  const kept = memory[address]
  if (!kept || book.has(address)) {
    const s = book.get(address)
    if (s?.open && !timers.has(address)) waitFor(s, 0)
    return
  }
  const s = stateOf(address)
  s.lang = LANG_CODES.includes(kept.lang) ? kept.lang : s.lang
  s.agent = kept.agent || ''
  s.ids = { ...kept.ids }
  s.open = kept.open || null
  if (s.open) waitFor(s, 0)
  else if (kept.sent) lookFor(s)
  if (kept.shown && kept.showing && s.ids[kept.shown]) readText(s, kept.shown, s.ids[kept.shown], { quiet: true })
}

// The page was left while an order was on its way: the summary knows whether
// it arrived. `refresh` waits for an open one; a finished one is shown.
async function lookFor (s) {
  await refresh(s)
  if (book.get(s.address) !== s) return
  if (!s.open && s.summary?.ready?.agent === agentOf(s)) await showText(s)
  if (s.summary) remember(s)
}

// ── what went wrong ────────────────────────────────────────────────────────
// Whole keys, so the catalog check sees them. The first group are a run's own
// errors (`translation.error`), the second a refusal of the order.
const PROBLEM_KEYS = {
  offline: 'translate.problem.offline',
  signed_out: 'translate.problem.offline',
  offline_all: 'translate.problem.offlineAll',
  limited: 'translate.problem.limited',
  failing: 'translate.problem.unusable',
  timeout: 'translate.problem.timeout',
  unusable: 'translate.problem.unusable',
  no_funds: 'translate.problem.funds',
  key_refused: 'translate.problem.keyRefused',
  key_limit: 'translate.problem.keyLimit',
  key_ceiling: 'translate.problem.keyCeiling',
  empty: 'translate.problem.empty',
  too_long: 'translate.problem.tooLong',
  too_many: 'translate.problem.tooMany',
  funds: 'translate.problem.fundsHave',
  no_way: 'translate.problem.noWay',
  sign_in: 'translate.problem.signIn',
  often: 'translate.problem.often',
  gone: 'translate.problem.gone',
  changed: 'translate.problem.changed',
  network: 'translate.problem.network',
  failed: 'translate.problem.failed'
}
export const problemText = (p) => {
  if (!p) return ''
  const values = { ...p.values, agent: agentName(p.values?.agent) }
  for (const k of ['chars', 'max']) if (values[k] != null) values[k] = formatNumber(values[k])
  const text = t(PROBLEM_KEYS[p.code] || PROBLEM_KEYS.failed, values)
  return p.run && p.dog ? `${text} ${t('translate.problem.noCharge')}` : text
}

const tooLong = (chars, max = MAX_CHARS) => (chars > max
  ? { code: 'too_long', values: { chars, max } }
  : { code: 'too_many', values: {} })

const REFUSALS = { 40050: 'empty', 40320: 'sign_in', 40350: 'no_way', 40920: 'funds', 50350: 'offline' }

// 404 / 40400 is both "this install does not translate" and "no such element
// for you". A question without an address tells them apart: while the switch
// is on it is a 400.
const isOff = async () => {
  try { await translationService.summary({}) } catch (e) { return e?.response?.status === 404 }
  return false
}

const refused = async (e, agent) => {
  const status = e?.response?.status || 0
  const err = e?.response?.data?.error || {}
  if (status === 404) {
    if (await isOff()) { turnOff(); return null }
    return { code: 'gone', values: {} }
  }
  if (Number(err.code) === 41350) return tooLong(Number(err.chars) || 0, Number(err.max) || MAX_CHARS)
  if (Number(err.code) === 40920) return { code: 'funds', values: { balance: fmtDog(err.balance) } }
  if (status === 429) return { code: 'often', values: {} }
  if (!status) return { code: 'network', values: {} }
  return { code: REFUSALS[Number(err.code)] || 'failed', values: { agent } }
}

// ── reading and ordering ───────────────────────────────────────────────────
const agentOf = (s) => s.agent || s.summary?.ready?.agent || s.summary?.agent || 'haiku'
const wayOf = (s) => (s.pay && s.summary?.ways?.[s.pay] ? s.pay : s.summary?.way || null)

// The text was in the asked language all along: there is nothing to swap.
export const isSame = (face) => {
  const names = Object.keys(face?.fields || {})
  return !!face && ((!!face.source && base(face.source) === base(face.lang)) || (names.length > 0 && names.every((n) => (face.same || []).includes(n))))
}

const settle = (s, face, { quiet = false } = {}) => {
  const key = textKey(face.lang, face.agent)
  s.texts[key] = face
  s.ids[key] = face.id
  s.shown = key
  s.showing = !isSame(face)
  s.problem = null
  if (!quiet) s.say = s.showing ? 'done' : 'same'
  remember(s)
}

async function readText (s, key, id, { quiet = false } = {}) {
  s.loading = true
  try {
    const { translation } = await translationService.text(id)
    settle(s, translation, { quiet })
    return true
  } catch (e) {
    // Its source changed since, or it is not this reader's any more.
    if (e?.response?.status === 404) delete s.ids[key]
    if (!quiet) s.problem = await refused(e, agentOf(s))
    remember(s)
    return false
  } finally { s.loading = false }
}

const turns = new Map()
const refresh = async (s) => {
  const turn = (turns.get(s.address) || 0) + 1
  turns.set(s.address, turn)
  s.loading = true
  try {
    const r = await translationService.summary({ ref: s.address, lang: s.lang, agent: s.agent })
    if (turns.get(s.address) !== turn) return
    s.summary = r
    if (r.open && !s.open && !s.ordering) {
      s.open = { id: r.open.id, lang: r.open.lang, agent: r.open.agent }
      remember(s)
      waitFor(s)
    }
  } catch (e) {
    const p = await refused(e, agentOf(s))
    if (turns.get(s.address) === turn) s.problem = p
  } finally { if (turns.get(s.address) === turn) s.loading = false }
}

// `dog`: it would have been paid in DOG, and a failed run costs none. On a
// personal key Anthropic may have billed it, so nothing is promised there.
const fail = (s, code, { agent, way }) => {
  s.problem = { code, values: { agent }, run: true, dog: way !== 'key' }
  s.say = 'failed'
}

// Ask about the open order until it is finished: slower each time, and only
// while the page is visible and a key of the element is mounted.
function waitFor (s, wait = POLL_FIRST) {
  stopTimer(s.address)
  if (!s.open || document.hidden || !readers.get(s.address)) return
  timers.set(s.address, { id: setTimeout(() => ask(s, wait), wait) })
}
async function ask (s, wait) {
  const order = s.open
  if (!order) return
  try {
    const { translation: face } = await translationService.one(order.id)
    if (s.open?.id !== order.id || book.get(s.address) !== s) return
    if (face.status === 'done') {
      s.open = null
      s.summary = null // the balance moved
      if (face.changed) { s.problem = { code: 'changed', values: {}, run: true }; s.say = 'failed'; remember(s) } else settle(s, face)
      return
    }
    if (face.status === 'failed') {
      s.open = null
      fail(s, face.error, face)
      remember(s)
      return
    }
  } catch (e) {
    const status = e?.response?.status || 0
    if (status >= 400 && status < 500 && status !== 429) {
      if (s.open?.id !== order.id) return
      s.open = null
      const p = await refused(e, order.agent)
      if (p) { s.problem = { ...p, run: true }; s.say = 'failed' }
      remember(s)
      return
    }
    // no answer this time: ask again
  }
  waitFor(s, Math.min(Math.max(wait, POLL_FIRST) * 1.4, POLL_MAX))
}

const order = async (s) => {
  if (s.ordering || s.open) return
  const [lang, agent, pay] = [s.lang, agentOf(s), wayOf(s)]
  s.agent = agent
  s.ordering = s.sent = true
  s.problem = null
  remember(s)
  try {
    // `pay` is always said: what the panel showed is what is charged.
    const { translation: face } = await translationService.order({ ref: s.address, lang, agent, pay: pay || undefined })
    s.sent = false
    if (face.status === 'done') { settle(s, face); return }
    if (face.status === 'failed') { fail(s, face.error, face); remember(s); return }
    s.open = { id: face.id, lang: face.lang, agent: face.agent }
    s.say = 'working'
    remember(s)
    waitFor(s)
  } catch (e) {
    s.sent = false
    s.problem = await refused(e, agent)
    s.say = 'failed'
    remember(s)
  } finally { s.ordering = false }
}

const showText = async (s) => {
  const agent = agentOf(s)
  const key = textKey(s.lang, agent)
  if (s.texts[key]) { settle(s, s.texts[key]); return true }
  const ready = s.summary?.ready
  const id = ready?.agent === agent ? ready.id : s.ids[key]
  return id ? readText(s, key, id) : false
}

// ── for whoever draws the text ─────────────────────────────────────────────
// { fields, lang } while a translation is shown, else null. Asks nothing and
// makes nothing: safe in the render of every card.
export const translatedOf = (address) => {
  const s = book.get(canon(address))
  const face = s?.showing ? s.texts[s.shown] : null
  return face?.fields ? { fields: face.fields, lang: face.lang } : null
}

// Before an edit: the original comes back.
export const showOriginal = (address) => {
  const s = book.get(canon(address))
  if (s?.showing) { s.showing = false; remember(s) }
}

// After an edit: what was translated is not the text any more.
export const forgetTranslation = (address) => {
  const a = canon(address)
  stopTimer(a)
  if (memory[a]) { delete memory[a]; session.set(MEMORY_KEY, JSON.stringify({ owner, items: memory })) }
  book.delete(a)
}

// ── for the key, its panel and the line ────────────────────────────────────
// `address`: a string, a ref or a getter. `hold` (the key alone): the open
// order is waited for while the caller is mounted.
export function useTranslation (address, { hold = false } = {}) {
  startTranslations()
  const at = computed(() => canon(typeof address === 'function' ? address() : unref(address)))
  const state = computed(() => book.get(at.value) || null)

  if (hold) {
    const take = (a) => { if (a) { readers.set(a, (readers.get(a) || 0) + 1); recall(a) } }
    const drop = (a) => {
      const n = (readers.get(a) || 0) - 1
      if (n > 0) readers.set(a, n)
      else { readers.delete(a); stopTimer(a) }
    }
    let held = ''
    onMounted(() => { held = at.value; take(held) })
    watch(at, (a) => { if (held) drop(held); held = a; take(a) })
    onBeforeUnmount(() => { if (held) drop(held); held = '' })
  }

  const face = computed(() => { const s = state.value; return s?.shown ? s.texts[s.shown] || null : null })
  const lang = computed(() => state.value?.lang || defaultLang())
  const agent = computed(() => (state.value ? agentOf(state.value) : 'haiku'))
  const way = computed(() => (state.value ? wayOf(state.value) : null))

  // What the panel draws. `have`: the asked language and agent are the text in hand.
  const view = computed(() => {
    const s = state.value
    if (!s) return 'loading'
    if (s.open || s.ordering) return 'working'
    if (s.problem) return 'problem'
    const f = s.texts[textKey(s.lang, agentOf(s))]
    if (f) return isSame(f) ? 'same' : 'have'
    const m = s.summary
    if (!m) return 'loading'
    if (s.loading) return 'loading'
    if (m.empty) return 'empty'
    if (m.too_long) return 'too_long'
    if (m.ready?.agent === agentOf(s)) return 'ready'
    // The text's own language is known from another translation of it.
    if (Object.values(s.texts).some((x) => x.source && base(x.source) === base(s.lang))) return 'same'
    const w = wayOf(s)
    if (!w) return 'no_way'
    if (w === 'dog') {
      const a = (m.agents || []).find((x) => x.key === agentOf(s))
      if (a && ['offline', 'signed_out'].includes(a.state)) return 'offline'
      if (!m.remote && m.balance != null && Number(m.balance) < Number(m.price)) return 'funds'
    }
    return 'idle'
  })
  const reason = computed(() => {
    const s = state.value
    const m = s?.summary
    switch (view.value) {
      case 'problem': return s.problem
      case 'empty': return { code: 'empty', values: {} }
      case 'too_long': return tooLong(Number(m.chars) || 0)
      case 'no_way': return { code: m.key?.state === 'refused' ? 'key_refused' : 'no_way', values: {} }
      case 'offline': return m.agents.every((a) => ['offline', 'signed_out'].includes(a.state))
        ? { code: 'offline_all', values: {} }
        : { code: 'offline', values: { agent: agentOf(s) } }
      case 'funds': return { code: 'funds', values: { balance: fmtDog(m.balance) } }
      default: return null
    }
  })

  const touch = (speaker) => { const s = stateOf(at.value); if (speaker) s.speaker = speaker; return s }

  return {
    state,
    face,
    lang,
    agent,
    way,
    view,
    reason,
    off: translationsOff,
    // One press of the key. Answers true when the panel must open: false
    // means the press already did all there was to do.
    async press (speaker) {
      const s = touch(speaker)
      if (s.open || s.shown || s.problem || s.ordering) { refresh(s); return true }
      if (s.loading) return false
      await refresh(s)
      if (translationsOff.value) return false
      if (s.summary?.ready && s.summary.ready.agent === agentOf(s) && !s.problem) return !(await showText(s)) && !translationsOff.value
      return true
    },
    pickLang (code) {
      const s = touch()
      s.lang = code
      s.problem = null
      refresh(s)
    },
    pickAgent (key) {
      const s = touch()
      s.agent = key
      s.problem = null
      refresh(s)
    },
    pickWay (w) { touch().pay = w },
    order: () => order(touch()),
    show: () => showText(touch()),
    // Back and forth between the original and the text in hand. No request.
    toggle () {
      const s = state.value
      if (!s?.shown || !s.texts[s.shown]) return
      s.showing = !s.showing
      s.say = s.showing ? 'done' : 'original'
      remember(s)
    },
    // The order goes on at the server; this page stops waiting for it.
    stopWaiting () {
      const s = state.value
      if (!s) return
      stopTimer(s.address)
      s.open = null
      s.say = ''
      remember(s)
    },
    retry () {
      const s = touch()
      const again = s.problem?.run || !s.summary
      s.problem = null
      return again && s.summary ? order(s) : refresh(s).then(() => (again && !s.problem && view.value === 'idle' ? order(s) : null))
    },
    dismiss () {
      const s = state.value
      if (!s) return
      s.problem = null
      if (!s.showing) s.shown = ''
      remember(s)
    }
  }
}
