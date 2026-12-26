import { boot } from 'quasar/wrappers'
import { useAuthStore } from 'src/stores/auth'
import { installTypingRecorder } from 'src/composables/useTypingRecorder'

// The typing recorder (docs/concepts/typing.md § 9). ONE capture-phase
// listener set for the whole page, installed here and nowhere else. With the
// TYPING_RECORDER build flag off (quasar.config.js) `installTypingRecorder`
// does nothing at all: no listener, no request, nothing emptied.
export default boot(({ router, store }) => {
  installTypingRecorder({ router, pinia: store, authStore: useAuthStore(store) })
})
