// NAMES THE DASHBOARD SAVED IN ENGLISH, FOR THE EYE (doc/ui/i18n.md).
// A visit in the stack and a parked window keep their name on the server. A
// name somebody wrote stays as it is; one the dashboard made itself from a
// kind and an id ("Post #12", "Label 3fa9c1") is made again in the reader's
// language when it is drawn. Never save or compare what these return.
import { currentLocale, has, kindWord, t } from 'src/i18n'
import { SOURCE } from 'src/i18n/languages'

const MADE = /^([A-Za-z]+)( #\d+| [0-9a-f]{6,10}| · [0-9a-f]{6,10})$/
const PAGES = {
  '/feed': 'common.savedName.page.feed',
  '/nodes': 'common.savedName.page.nodes',
  '/labels': 'common.savedName.page.labels',
  '/paths': 'common.savedName.page.paths',
  '/skeletons': 'common.savedName.page.skeletons',
  '/organizations': 'common.savedName.page.organizations'
}
const WINDOWS = { 'Keep going': 'shared.window.keepGoing', 'Sign in': 'shared.window.signIn' } // i18n-ok

// A name made of a kind and an id or a hash.
export function savedName (name) {
  if (!name || currentLocale() === SOURCE) return name || ''
  const m = MADE.exec(name)
  const kind = m?.[1].toLowerCase()
  if (!m || !has(`vocab.kind.${kind}`)) return name
  const word = kindWord(kind)
  return (m[1][0] === kind[0] ? word : word.charAt(0).toUpperCase() + word.slice(1)) + m[2]
}

// A stop of the stack: `{ title, type, id, route }`.
export function stopName (stop) {
  if (!stop) return ''
  if (currentLocale() === SOURCE) return stop.title
  if (stop.type === 'feed' || stop.type === 'explorer') {
    const path = String(stop.route || '').split('?')[0]
    const key = path.startsWith('/files') ? 'common.savedName.page.files' : PAGES[path]
    return key ? t(key) : stop.title
  }
  if (stop.type === 'node_edit' && stop.id) return t('common.savedName.editNode', { id: stop.id })
  return savedName(stop.title)
}

// A parked window: `{ label, target }`. '' when it has saved no name yet.
export function windowName (viewer) {
  const key = viewer?.target?.kind === 'auth' && WINDOWS[viewer.label]
  return key && currentLocale() !== SOURCE ? t(key) : savedName(viewer?.label)
}
