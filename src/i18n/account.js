// THE LANGUAGE ON THE ACCOUNT. The saved choice rides the navigation
// StateHolder (`POST /nav/state`) under a key that is no route, so it follows
// the acting seat to every browser. A guest and a signed-out reader have the
// browser's copy only.
import { navService } from 'src/services/nav.service'
import { realToken } from 'src/utils/session'
import { LANGUAGES, LANG_KEY, currentLocale, setLocale } from './index.js'

const STATE_KEY = 'settings:language'
// A choice made before signing in (the sign-in page) is newer than the
// account's: it is saved to the account at the first chance, not replaced.
const PICKED_KEY = 'pathos_lang_picked'

// A pick made on this page beats the account's answer still on its way.
let pickedHere = false

const real = (code) => LANGUAGES.some((l) => l.code === code)
const session = (act) => { try { return act(sessionStorage) } catch (_) { return null } }

const saveToAccount = (code) => navService.saveState({ elementKey: STATE_KEY, state: { lang: code } })

// The reader picked a language.
export async function chooseLanguage (code) {
  if (!await setLocale(code)) return false
  pickedHere = true
  if (!real(code)) return true
  if (realToken()) saveToAccount(code)
  else session((s) => s.setItem(PICKED_KEY, '1'))
  return true
}

// The session's saved states arrived (stores/navigation.js).
export async function adoptAccountLanguage (states) {
  if (!realToken()) return
  if (pickedHere && !session((s) => s.getItem(PICKED_KEY))) return
  if (session((s) => s.getItem(PICKED_KEY))) {
    session((s) => s.removeItem(PICKED_KEY))
    let picked = null
    try { picked = localStorage.getItem(LANG_KEY) } catch (_) { /* refused */ }
    if (real(picked)) { saveToAccount(picked); return }
  }
  const saved = states?.[STATE_KEY]?.state?.lang
  if (real(saved) && saved !== currentLocale()) await setLocale(saved)
}
