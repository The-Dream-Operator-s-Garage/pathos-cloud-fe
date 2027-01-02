// THE TRASH KEY (2026-12-14, service plan § 7.4: "a trash key on every
// element face"). The pin's sibling (`usePin`): one session-wide set, so a
// card, a Mini and a window showing the same element answer the same way.
//
//   · the KINDS a bin takes — node | skeleton (posts and dashboards ARE
//     skeletons) | path | link. Labels, moments, secrets and entities have
//     no key: the API refuses them (trashService `TYPE_OF`).
//   · the OWNER — only an element's owner throws it. A face that knows the
//     owner (`ownerId`) shows the key to the owner alone; a face that does
//     not know shows it and lets the API answer (40310, said in a toast).
//   · the STATE — a thrown element leaves every listing, so a face on
//     screen is not in a bin until THIS session throws it. From then on the
//     key is lit and the same press restores it (the undo), and the toast
//     carries the same undo.
//   · the ANSWER — a throw can be done and its answer lost, late or broken.
//     Then `/trash/state` is asked, and only what it confirms is said.
//   · the EPOCH — `trashEpoch` ticks on every throw and restore. The Trash
//     section re-reads on it, and a list may drop the element on it.
import { ref, computed } from 'vue'
import { Notify } from 'quasar'
import { trashService } from 'src/services/trash.service'
import { useAuthStore } from 'src/stores/auth'
import { kindFor, prefixFor } from 'src/utils/kinds'
import { errorText, kindText, t } from 'src/i18n'

// The kinds a bin takes (api: trashService `TYPE_OF`).
export const TRASH_TYPE = { nodes: 'node', skeletons: 'skeleton', posts: 'skeleton', dashboards: 'skeleton', paths: 'path', links: 'link' }

// 'type:id' → trash item id, for what this session threw
const thrownItems = ref(new Map())
export const trashEpoch = ref(0)

export const isThrown = (type, id) => thrownItems.value.has(`${type}:${id}`)

const setThrown = (key, itemId) => {
  const next = new Map(thrownItems.value)
  if (itemId == null) next.delete(key); else next.set(key, itemId)
  thrownItems.value = next
  trashEpoch.value++
}

// The Trash section restored (or moved) something by its item id.
export function forgetThrownItem (itemId) {
  for (const [k, v] of thrownItems.value) if (v === itemId) { setThrown(k, null); return }
  trashEpoch.value++
}

const say = (message, actions) => Notify.create({ message, timeout: actions ? 6000 : 3500, position: 'top', classes: 'trash-toast', actions })
const refusal = (e) => errorText(e, { fallback: t('common.useTrash.noAnswer') })

const codeOf = (e) => Number(e?.response?.data?.error?.code) || 0
// What a failed act says. Without an answer the client only has its own words.
const failed = (e) => say(e?.response ? refusal(e) : t('common.useTrash.noAnswer'))

// Did the server answer for this act? No answer and a 5xx leave it unknown:
// the work may be done, or still be under way. A full quota (507) is a refusal.
const unanswered = (e) => !e?.response || (e.response.status >= 500 && e.response.status !== 507)

// Where an element stands after an act whose answer does not settle it.
// `settled(state)` says the act is done; an unknown act is asked about a few
// times, since it may still be running. → the state, or null: not confirmed.
const ASKS = 4
const ASK_GAP_MS = 2000
const confirm = async (type, id, e, settled) => {
  for (let n = unanswered(e) ? ASKS : 1; n > 0; n--) {
    try {
      const s = await trashService.state({ kind: type, id })
      if (settled(s)) return s
    } catch (_) { /* unreadable: nothing is confirmed by it */ }
    if (n > 1) await new Promise((resolve) => setTimeout(resolve, ASK_GAP_MS))
  }
  return null
}

// One act at a time on an element: an act may wait long for its answer, and
// a second press meanwhile would only be refused.
const acting = new Set()
const alone = async (key, act) => {
  if (acting.has(key)) return false
  acting.add(key)
  try { return await act() } finally { acting.delete(key) }
}

// The two acts, free of any component: a list that draws many faces in one
// `v-for` (the feed) cannot call a composable per row and presses these.
// `word` names the element in the toast ("post", "node"…). → is it done?
export const restoreElement = (type, id, word = 'element') => alone(`${type}:${id}`, async () => {
  const key = `${type}:${id}`
  const itemId = thrownItems.value.get(key)
  if (!itemId) return false
  try {
    await trashService.restore(itemId)
  } catch (e) {
    // 40400: no such item in a bin. It was restored before, here or elsewhere.
    const out = (unanswered(e) || codeOf(e) === 40400) &&
      await confirm(type, id, e, (s) => s?.success === true && s.trashed === false)
    if (!out) { failed(e); return false }
  }
  setThrown(key, null)
  say(kindText('common.useTrash.restored', word))
  return true
})

export const throwElement = (type, id, word = 'element') => alone(`${type}:${id}`, async () => {
  const key = `${type}:${id}`
  let item
  let also = 0
  try {
    const r = await trashService.throwAway({ kind: type, id })
    item = r.item
    also = r.also
  } catch (e) {
    // 40901: already in a bin. The state names the item only to its owner.
    const s = (unanswered(e) || codeOf(e) === 40901) &&
      await confirm(type, id, e, (x) => x?.trashed === true && x.item?.id != null)
    if (!s) { failed(e); return false }
    item = s.item
  }
  setThrown(key, item?.id ?? null)
  const told = also ? t('common.useTrash.thrownWith', { count: also }, also) : t('common.useTrash.thrown')
  // Nothing to take back alone: a part comes back with its whole, and an
  // erased element never does.
  const undo = item?.id != null && !item.part_of && !item.erased_at
  say(told, undo ? [{ label: t('common.action.undo'), color: 'white', handler: () => restoreElement(type, id, word) }] : undefined)
  return true
})

export const toggleElement = (type, id, word) => (isThrown(type, id) ? restoreElement(type, id, word) : throwElement(type, id, word))

// `spec` — a getter returning the element's facts as its row resolves:
//   { kind, id, label, ownerId }  (kind: a kinds.js prefix or slug)
export function useTrash (spec) {
  const auth = useAuthStore()
  const facts = computed(() => spec() || {})
  const prefix = computed(() => prefixFor(facts.value.kind || 'unknown'))
  const meta = computed(() => kindFor(prefix.value))
  const trashType = computed(() => TRASH_TYPE[prefix.value] || null)
  const trashKey = computed(() => (trashType.value && facts.value.id != null ? `${trashType.value}:${facts.value.id}` : null))
  const mine = computed(() => {
    const o = facts.value.ownerId
    if (o == null) return true // the face does not know: the API answers
    return o === auth.entityId || (auth.rootEntityId != null && o === auth.rootEntityId)
  })
  const throwable = computed(() => !!trashKey.value && mine.value)
  const thrown = computed(() => !!(trashKey.value && thrownItems.value.has(trashKey.value)))
  const trashBusy = ref(false)

  const toggleTrash = async () => {
    if (!trashKey.value || trashBusy.value) return
    trashBusy.value = true
    await toggleElement(trashType.value, facts.value.id, meta.value.kind)
    trashBusy.value = false
  }
  const trashTitle = computed(() => kindText(thrown.value ? 'common.useTrash.restore' : 'common.useTrash.throw', meta.value.kind))
  const trashIcon = computed(() => (thrown.value ? 'restore_from_trash' : 'delete_outline'))

  return { trashType, throwable, thrown, trashBusy, trashTitle, trashIcon, toggleTrash }
}
