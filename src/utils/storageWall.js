import { reactive } from 'vue'

// THE STORAGE WALL'S SIGNAL (2026-12-27, free trial T14). An invited root
// past its tier is refused a new post, note, upload or comment with HTTP
// 507 / 50710 and a `storage` object (a guest's trial wall has none). The
// API interceptor calls `raiseStorageWall`; the identity window opens on its
// Storage well, whose tier section (`storage/StorageTier.vue`) watches `at`,
// reads the usage again and shows the refusal with the two ways out.
export const storageWall = reactive({ at: 0, error: null })

export function raiseStorageWall (error) {
  storageWall.error = error || null
  storageWall.at = Date.now()
  import('src/stores/identity')
    .then((m) => { const s = m.useIdentityStore(); if (!s.isOpen) s.open() })
    .catch(() => {})
}
