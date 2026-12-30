<template>
  <router-view />
</template>

<script>
import { defineComponent, onMounted, onBeforeUnmount } from 'vue'
import { watchSessionEnd } from 'src/utils/leaveToAuth'
import { startTranslations } from 'src/composables/useTranslation'

export default defineComponent({
  name: 'App',
  setup () {
    // On boot, if a token is cached, verify it against the API.
    // If the entity no longer exists (e.g. after a DB wipe), the 401
    // interceptor in api.js clears the cache and redirects to /auth.
    // Its answer also says whether the translate keys are drawn, so the
    // request is made there, and again when the identity changes.
    onMounted(startTranslations)
    // A logout in ANOTHER tab ends this tab's session too — reloaded onto
    // /auth so none of its windows or trail outlive the token (2026-11-08).
    const unwatch = watchSessionEnd()
    onBeforeUnmount(unwatch)
  }
})
</script>
