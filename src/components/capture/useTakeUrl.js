import { ref, watch, onBeforeUnmount } from 'vue'

// The address a face plays its tab's take from. An object URL pins its blob
// in memory until it is revoked, so one is made per take and let go when the
// take is, or with the face; the blob itself stays in the tab.
export const useTakeUrl = (tab) => {
  const url = ref('')
  const drop = () => { if (url.value) URL.revokeObjectURL(url.value); url.value = '' }
  watch(() => tab.take?.blob, (blob) => {
    drop()
    if (blob) url.value = URL.createObjectURL(blob)
  }, { immediate: true, flush: 'sync' })
  onBeforeUnmount(drop)
  return { url }
}
