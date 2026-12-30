// ── THE INTERFACE'S LANGUAGE (doc/ui/i18n.md) ──────────────────────────────
// The vue-i18n instance, the choice of language, and the helpers that write
// dates, numbers and API errors in it. English is in the main bundle; every
// other language is one chunk, loaded when it is chosen.
//
// Everything exported here reads the current language when it is CALLED. In a
// template, a computed or a function that makes text follow a switch without
// a reload; a constant built at import time never does.
//
// No store and no service is imported here: utils and services import this
// file. The account's saved choice is account.js.
import { createI18n } from 'vue-i18n'
import { Lang } from 'quasar'
import quasarEnglish from 'quasar/lang/en-US.js'
import english from './en/index.js'
import { LANGUAGES, SOURCE, PSEUDO, offeredFor, intlTagFor } from './languages.js'

export const LANG_KEY = 'pathos_lang'

const LOADERS = {
  es: () => import(/* webpackChunkName: "lang-es" */ './es/index.js'),
  'pt-BR': () => import(/* webpackChunkName: "lang-pt-br" */ './pt-BR/index.js'),
  fr: () => import(/* webpackChunkName: "lang-fr" */ './fr/index.js'),
  de: () => import(/* webpackChunkName: "lang-de" */ './de/index.js'),
  it: () => import(/* webpackChunkName: "lang-it" */ './it/index.js')
}
if (process.env.DEV) {
  LOADERS[PSEUDO] = () => import('./pseudo.js').then((m) => ({ default: m.pseudoCatalog(english), quasar: quasarEnglish }))
}

// French and Brazilian Portuguese count zero with the singular; the library's
// own rule (English, Spanish, German, Italian) does not.
const zeroIsOne = (count, forms) => (forms === 2 ? (Math.abs(count) < 2 ? 0 : 1) : Math.min(Math.abs(count) < 2 ? Math.floor(Math.abs(count)) : 2, forms - 1))

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: SOURCE,
  fallbackLocale: SOURCE,
  messages: { [SOURCE]: english },
  pluralRules: { fr: zeroIsOne, 'pt-BR': zeroIsOne },
  fallbackWarn: false,
  // A key absent from the chosen language shows English without a word; the
  // check script is what reports it.
  missingWarn: false
})

export { LANGUAGES }

const tags = () => (typeof navigator === 'undefined' ? [] : (navigator.languages?.length ? navigator.languages : [navigator.language]))
const offered = (code) => code === SOURCE || Object.prototype.hasOwnProperty.call(LOADERS, code)

export const currentLocale = () => i18n.global.locale.value

// `t` for scripts outside a component's setup: stores, utils, services.
export const t = (...args) => i18n.global.t(...args)

// Is there a message under this key, in the chosen language or in English?
export const has = (key) => i18n.global.te(key) || i18n.global.te(key, SOURCE)

const readChoice = () => {
  try {
    const code = localStorage.getItem(LANG_KEY)
    return code && offered(code) ? code : null
  } catch (_) { return null }
}

let turn = 0
// Switch the interface. Answers true once the text is in the new language,
// false when the language is not offered, its chunk did not load, or a later
// switch overtook this one. `remember: false` leaves the browser's saved
// choice alone (a guess from the browser's language is not a choice).
export async function setLocale (code, { remember = true } = {}) {
  if (!offered(code)) return false
  const mine = ++turn
  let quasar = quasarEnglish
  if (code !== SOURCE) {
    try {
      const pack = await LOADERS[code]()
      i18n.global.setLocaleMessage(code, pack.default)
      quasar = pack.quasar
    } catch (_) { return false }
    if (mine !== turn) return false
  }
  i18n.global.locale.value = code
  Lang.set(quasar)
  document.documentElement.setAttribute('lang', code === PSEUDO ? SOURCE : code) // after Lang.set, which writes its own
  if (remember) {
    try { localStorage.setItem(LANG_KEY, code) } catch (_) { /* storage refused: the choice lasts for this page */ }
  }
  return true
}

// The first language of a page load, before anything is drawn: the browser's
// saved choice, else the browser's own language when it is offered, else
// English. The account's choice arrives with the session (account.js).
export async function startLocale () {
  if (process.env.DEV) {
    // before the `#` only: after it, `?lang=` picks a legal page's document
    const asked = new URLSearchParams(window.location.search).get('lang')
    window.pathosLang = (code) => setLocale(code)
    if (asked && await setLocale(asked, { remember: false })) return
  }
  const saved = readChoice()
  const first = saved || offeredFor(tags()) || SOURCE
  if (!await setLocale(first, { remember: false })) await setLocale(SOURCE, { remember: false })
}

// ── dates and numbers ──────────────────────────────────────────────────────
export const intlTag = () => intlTagFor(currentLocale(), tags())

const NAMED = {
  day: (d, tag) => d.toLocaleDateString(tag),
  time: (d, tag) => d.toLocaleTimeString(tag)
}

// A Date, milliseconds or an ISO string → text. `how`: nothing (date and
// time), 'day', 'time', or Intl.DateTimeFormat options. Unreadable input → ''.
export function formatDate (input, how) {
  if (input == null || input === '') return ''
  const d = input instanceof Date ? input : new Date(input)
  if (!Number.isFinite(d.getTime())) return ''
  try {
    return NAMED[how] ? NAMED[how](d, intlTag()) : d.toLocaleString(intlTag(), how)
  } catch (_) { return '' }
}

export const formatNumber = (n, options) => (Number(n) || 0).toLocaleString(intlTag(), options)

// `toFixed` in the reader's language: 1.5 → "1,5" in German.
export const formatFixed = (n, digits = 1) => formatNumber(n, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false })

// A size already divided, with its unit: "1.5 MB", "1,5 Mo" in French.
export const sizeText = (n, digits, unit) => `${formatFixed(n, digits)} ${t(`common.unit.${unit}`)}`

// Milliseconds → "3m ago"; thirty days and older → the date.
export function relativeTime (ms, now = Date.now()) {
  const absolute = () => formatDate(ms, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  const diff = now - ms
  if (diff < 0) return diff > -60000 ? t('common.time.justNow') : t('common.time.future', { date: absolute() })
  const sec = Math.floor(diff / 1000)
  if (sec <= 1) return t('common.time.justNow')
  if (sec < 60) return t('common.time.secondsAgo', { count: sec }, sec)
  const m = Math.floor(sec / 60)
  if (m < 60) return t('common.time.minutesAgo', { count: m }, m)
  const h = Math.floor(m / 60)
  if (h < 24) return t('common.time.hoursAgo', { count: h }, h)
  const d = Math.floor(h / 24)
  if (d < 30) return t('common.time.daysAgo', { count: d }, d)
  return absolute()
}

// ── the API's errors ───────────────────────────────────────────────────────
// Takes what a caller has in hand: an axios rejection, an answer
// `{ success: false, error }`, or the error object. In English the server's
// own message is shown (it may name a value). In another language the code's
// catalog text is, first `<area>.errors.<code>` when `area` is given (the
// same number means different things behind different routes), then
// `errors.<code>`; a code without a text falls back to the server's message.
export function errorOf (error) {
  // An Error with no answer in it (no connection) says nothing a reader can use.
  return error?.response?.data?.error || error?.error || (error instanceof Error ? null : error) || null
}

export function errorText (error, { area = '', fallback = '' } = {}) {
  const e = errorOf(error)
  const message = typeof e === 'string' ? e : e?.message
  const code = Number(e?.code)
  if (code && !(currentLocale() === SOURCE && message)) {
    const key = [area && `${area}.errors.${code}`, `errors.${code}`].filter(Boolean).find(has)
    if (key) return t(key)
  }
  return ownWords(message || fallback) || t('common.error.unknown')
}

// The HTTP client's own English ("Network Error"), which a caller may hand
// over as the reason: kept in English, said in the catalog's words otherwise.
const CLIENT_SAID = /^(?:(Network Error|timeout of |timeout exceeded|Request aborted)|Request failed with status code )/
export function ownWords (text) {
  const said = currentLocale() !== SOURCE && CLIENT_SAID.exec(text || '')
  return said ? t(said[1] ? 'common.error.connection' : 'common.error.unknown') : text
}

// ── platform words ─────────────────────────────────────────────────────────
// A schema slot's name for the eye (TITLE → TÍTULO). Unknown names come back
// as they are: they are somebody's own. Never use it for a value that is
// compared, saved or sent.
export function slotWord (name) {
  const key = `vocab.slot.${name}`
  return /^[A-Z_]+$/.test(name || '') && has(key) ? t(key) : name
}

// An element kind's word: kindWord('post') "post", kindWord('post', 2) "posts".
export const kindWord = (kind, count = 1) => (has(`vocab.kind.${kind}`) ? t(`vocab.kind.${kind}`, count) : kind)

// A sentence about one kind of element: kindText('common.usePin.pin', 'post')
// is "Pin this post". The catalog holds the whole sentence once per kind,
// because "this", "a" and "no" follow the noun's gender in most languages.
// A kind without a sentence of its own takes the one for `element`.
export const kindText = (key, kind, named = {}) => t(has(`${key}.${kind}`) ? `${key}.${kind}` : `${key}.element`, named)
