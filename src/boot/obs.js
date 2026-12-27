import { boot } from 'quasar/wrappers'
import { installObsClient } from 'src/utils/obsClient'

// The observability client (docs/concepts/observability.md § The client).
// ONE capture-phase click listener, one visibility listener, one pagehide
// beacon, installed here and nowhere else. It sends nothing for an invited
// session unless the API records it (utils/obsClient.js `speaking`).
export default boot(() => {
  installObsClient()
})
