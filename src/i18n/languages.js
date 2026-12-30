// The languages on offer, each in its own name. `en` is the source and the
// fallback; `xx` is the made-up one (pseudo.js), development builds only.
export const SOURCE = 'en'
export const PSEUDO = 'xx'

export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Español' },
  { code: 'pt-BR', name: 'Português (Brasil)' },
  { code: 'fr', name: 'Français' },
  { code: 'de', name: 'Deutsch' },
  { code: 'it', name: 'Italiano' }
]

const base = (tag) => String(tag || '').toLowerCase().split('-')[0]

// The offered language that serves a browser's list of tags, or null. The
// first tag that is served wins, so the reader's own order is kept.
export function offeredFor (tags) {
  for (const tag of tags || []) {
    const hit = LANGUAGES.find((l) => l.code.toLowerCase() === String(tag).toLowerCase()) ||
      LANGUAGES.find((l) => base(l.code) === base(tag))
    if (hit) return hit.code
  }
  return null
}

// The tag dates and numbers are written with: the reader's own region of the
// chosen language when the browser names one (es-MX for es), else the
// language itself. English without a region is en-US.
export function intlTagFor (code, tags) {
  const lang = code === PSEUDO ? SOURCE : code
  const own = (tags || []).find((t) => String(t).toLowerCase() === lang.toLowerCase() ||
    (String(t).includes('-') && base(t) === lang.toLowerCase()))
  if (own && own.includes('-')) return own
  return lang === SOURCE ? 'en-US' : lang
}
