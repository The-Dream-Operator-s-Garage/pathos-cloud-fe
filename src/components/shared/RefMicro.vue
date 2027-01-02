<template>
  <!-- Micro-tier inline reference: the smallest clickable form of a
       [[pathos:…]] ref. Wraps MicroChip and self-resolves its route (and
       pioneer treatment) via /refs/summary — used on NODE surfaces where
       references stay compact, versus posts where they bloom into Minis. -->
  <!-- A locked ref renders the lock-bubbled chip instead — clicking opens
       the request panel Talavero guards, same as the block tier. -->
  <LockedChip v-if="isLocked" :address="address" />
  <MicroChip
    v-else
    :kind="chipKind"
    :hash-str="hash"
    :to="route"
    :display="label || undefined"
    :pioneer="isPioneer"
    :claim-status="claimStatus"
    :integrity="integrityCard"
    :full-address="shown"
  />
</template>

<script>
import { defineComponent, ref, computed, onMounted, watch } from 'vue'
import MicroChip from './MicroChip.vue'
import LockedChip from './LockedChip.vue'
import { refService } from 'src/services/ref.service'

export default defineComponent({
  name: 'RefMicro',
  components: { MicroChip, LockedChip },
  props: {
    // '<kind>/<hash>' reference.
    address: { type: String, default: '' },
    // Optional human display text ([[pathos:…|label]]).
    label: { type: String, default: '' },
    // Show the newest version of a node the reader may open, not the one named
    // (a body keeps the address it was written with).
    latest: { type: Boolean, default: false }
  },
  setup (props) {
    const resolved = ref(null)

    const parts = computed(() => {
      const p = (props.address || '').trim().split('/')
      return p.length >= 2
        ? { prefix: p[p.length - 2], hash: p[p.length - 1] }
        : { prefix: 'unknown', hash: '' }
    })

    const load = async () => {
      resolved.value = null
      if (!props.address) return
      try {
        const r = await refService.summary(props.address, { latest: props.latest })
        if (r?.success) resolved.value = r.summary
      } catch (_) { /* chip stays inert */ }
    }
    onMounted(load)
    watch(() => props.address, load)

    // the newer version the reference now shows, else the address it names
    const shown = computed(() => (resolved.value?.version_of ? `${parts.value.prefix}/${resolved.value.hash}` : props.address))
    const route = computed(() => resolved.value?.route || null)
    const isPioneer = computed(() => resolved.value?.pioneer === true)
    // Claim refs carry STATUS down to the chip (Thread D reader surface).
    const claimStatus = computed(() => resolved.value?.claim?.status || null)
    // The integrity verdict rides the same summary (integrity-debt plan).
    const integrityCard = computed(() => resolved.value?.integrity || null)
    // Access doctrine: the summary's locked stub means the viewer cannot
    // read this element — the chip must say so, not sit inert.
    const isLocked = computed(() => resolved.value?.locked === true)

    // A skeleton ref whose summary carries the dashboard mark wears the
    // DASHBOARD kind (phase 9) — brown glyph, brown ink — the way a POST
    // instance's route turns its chip; the address itself is untouched.
    const chipKind = computed(() => (resolved.value?.dashboard ? 'dashboards' : parts.value.prefix))

    return { prefix: computed(() => parts.value.prefix), chipKind, hash: computed(() => shown.value.split('/').pop()), shown, route, isPioneer, claimStatus, integrityCard, isLocked }
  }
})
</script>
