import { ref, computed, onMounted } from 'vue'
import { feedService } from 'src/services/feed.service'
import { isGhostSession } from 'src/utils/session'
import { MADE_BY, MADE_BY_KINDS, keptKinds, bodyFor, markFor, markText as textOfMark } from 'src/utils/madeBy'
import { t } from 'src/i18n'

// ── THE AUTHOR-KIND LENS (2026-12-27, free trial T11) ───────────────────────
// The feed's saved default: which kinds of author it keeps. The server
// applies it to every feed read that names neither `madeBy` nor
// `excludeMadeBy` (docs/concepts/labels.md § The author-kind lens), so the
// dashboard sends no parameter: it saves the default and reads again.
// A ghost, a key and a token have no default (403 / 40347 on PUT), so the
// button is not shown to a ghost.
export function useMadeByLens ({ onChange } = {}) {
  const shown = !isGhostSession()
  const kept = ref(MADE_BY_KINDS.slice())
  const saving = ref(false)

  const on = computed(() => kept.value.length !== MADE_BY_KINDS.length)
  const mark = computed(() => markFor(kept.value)) // compared by the menu
  const markText = computed(() => textOfMark(kept.value)) // drawn on the button
  const title = computed(() => (on.value
    ? t('common.useMadeByLens.keeps', { kinds: kept.value.map((k) => MADE_BY[k].word).join(', ') })
    : t('common.useMadeByLens.open')))

  onMounted(async () => {
    if (!shown) return
    try {
      const r = await feedService.getMadeBy()
      kept.value = keptKinds(r?.default || null)
    } catch (_) { /* an API without the door: the lens stays open */ }
  })

  // Save a set of kept kinds. An empty set is never sent: a default that
  // keeps no kind is refused by the API, and it would hide the whole feed.
  const save = async (next) => {
    const want = MADE_BY_KINDS.filter((k) => next.includes(k))
    if (!want.length || saving.value) return
    if (want.join() === kept.value.join()) return
    const before = kept.value
    kept.value = want
    saving.value = true
    try {
      const r = await feedService.setMadeBy(bodyFor(want))
      kept.value = keptKinds(r?.default || null)
      if (onChange) onChange(kept.value)
    } catch (_) {
      kept.value = before
    }
    saving.value = false
  }
  const toggle = (k) => save(kept.value.includes(k) ? kept.value.filter((x) => x !== k) : [...kept.value, k])

  return { shown, kept, on, mark, markText, title, saving, save, toggle, KINDS: MADE_BY_KINDS, WORDS: MADE_BY }
}
