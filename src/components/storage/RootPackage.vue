<template>
  <!-- TAKE EVERYTHING (2026-12-27, free trial T15's face in the well —
       docs/concepts/packages.md § A whole root). A section of the identity
       window's Storage well: the person's whole root as one file. First a
       LOOK (a read: who is in it, how much, whether each tree's storage
       answers), then the download. An identity whose own storage does not
       answer is named, and the rest can be taken without it, said plainly.

       THE BRIEF (specs/styling.md): the mode's and the tier's sibling
       (`storage/StorageMode.vue`, `StorageTier.vue`), the same build:
       orange, the identity family (-1 well, -3 hairline, -8 fill, -10 ink);
       `--radius-xs`; one column at any width; no frieze; no new token. -->
  <div class="rootpkg" data-testid="root-package" data-obs="root.package" :data-phase="phase">
    <div class="rootpkg__head nasalization">
      <q-icon name="inventory_2" size="13px" />
      <span>Take everything</span>
    </div>
    <p class="rootpkg__note">
      Your whole account as one file: you and every identity under you, with every record, its signature and your files. No password, no key and no invite is in it. It can be brought back here, or to another pathos.
    </p>

    <div class="rootpkg__acts">
      <button type="button" class="rootpkg__btn" :disabled="busy" data-obs="root.package.look" data-testid="root-package-look" @click="look">
        <q-spinner v-if="phase === 'looking'" size="10px" />
        <span>{{ phase === 'looking' ? 'Looking…' : (plan ? 'Look again' : 'See what it would hold') }}</span>
      </button>
      <button
        v-if="plan && plan.exportable"
        type="button"
        class="rootpkg__btn rootpkg__btn--go"
        :disabled="busy"
        data-obs="root.package.download"
        data-testid="root-package-download"
        @click="download(false)"
      >
        <q-spinner v-if="phase === 'packing'" size="10px" />
        <span>{{ phase === 'packing' ? 'Packing…' : 'Download it' }}</span>
      </button>
      <button
        v-else-if="plan && canWithhold"
        type="button"
        class="rootpkg__btn rootpkg__btn--go"
        :disabled="busy"
        data-obs="root.package.download-rest"
        data-testid="root-package-download-rest"
        @click="download(true)"
      >
        <q-spinner v-if="phase === 'packing'" size="10px" />
        <span>{{ phase === 'packing' ? 'Packing…' : 'Download the rest' }}</span>
      </button>
    </div>

    <p v-if="error" class="rootpkg__note rootpkg__note--bad" role="alert" data-testid="root-package-error">{{ error }}</p>

    <div v-if="plan" class="rootpkg__plan" data-testid="root-package-plan">
      <p class="rootpkg__sum mono" data-testid="root-package-sum">
        {{ plural(plan.identities.length, 'identity', 'identities') }} · {{ fmtInt(plan.totals.records) }} records · {{ plural(plan.totals.files, 'file') }} · about {{ fmtBytes(plan.estimate_bytes) }}
      </p>
      <ul class="rootpkg__ids">
        <li v-for="i in plan.identities" :key="i.address" :data-reachable="i.reachable ? '1' : '0'">
          <span class="rootpkg__name">{{ i.display_name || i.address.slice(9, 17) }}</span>
          <span class="mono">{{ fmtInt(i.counts.records) }}</span>
          <span v-if="i.held_elsewhere && !i.reachable" class="rootpkg__away rootpkg__away--bad">its storage does not answer</span>
          <span v-else-if="i.held_elsewhere" class="rootpkg__away">read from its own storage</span>
        </li>
      </ul>
      <p v-if="!plan.exportable" class="rootpkg__note rootpkg__note--bad" data-testid="root-package-unreachable">
        {{ unreachableText }}
      </p>
    </div>

    <p v-if="done" class="rootpkg__note" data-testid="root-package-done">
      Saved {{ done.filename }} ({{ fmtBytes(done.bytes) }}).<template v-if="done.withheld"> {{ plural(done.withheld, 'identity was', 'identities were') }} left out, and the file says which.</template>
      Keep it somewhere of your own.
    </p>
  </div>
</template>

<script>
import { defineComponent, ref, computed } from 'vue'
import { packageService, packageErrorText } from 'src/services/package.service'

const fmtInt = (v) => Number(v || 0).toLocaleString()
const fmtBytes = (b) => {
  const n = Number(b || 0)
  if (n >= 1073741824) return (n / 1073741824).toFixed(2) + ' GB'
  if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB'
  return Math.max(1, Math.round(n / 1024)) + ' KB'
}
const plural = (n, one, many) => `${fmtInt(n)} ${Number(n) === 1 ? one : (many || one + 's')}`

export default defineComponent({
  name: 'RootPackage',
  setup () {
    const phase = ref('idle') // idle | looking | looked | packing | done
    const plan = ref(null)
    const error = ref('')
    const done = ref(null)
    const busy = computed(() => phase.value === 'looking' || phase.value === 'packing')

    // The root itself is never left out: only what hangs under it may be.
    const canWithhold = computed(() => !!plan.value && !plan.value.exportable && plan.value.identities[0]?.reachable !== false)
    const unreachableText = computed(() => {
      const away = (plan.value?.identities || []).filter((i) => !i.reachable)
      if (!away.length) return ''
      const names = away.map((i) => i.display_name || i.address.slice(9, 17)).join(', ')
      return canWithhold.value
        ? `${names}: kept on its own storage, which does not answer right now. Nothing is lost. Try again later for everything, or take the rest now: the file will say what it leaves out.`
        : `${names}: kept on its own storage, which does not answer right now. Nothing is lost. Try again when it does.`
    })

    const look = async () => {
      if (busy.value) return
      error.value = ''
      done.value = null
      phase.value = 'looking'
      const r = await packageService.rootPlan()
      if (!r.ok) { error.value = packageErrorText(r.error); plan.value = null; phase.value = 'idle'; return }
      plan.value = r
      phase.value = 'looked'
    }

    const download = async (withhold) => {
      if (busy.value || !plan.value) return
      error.value = ''
      phase.value = 'packing'
      const hash = String(plan.value.root?.address || '').split('/').pop()
      const r = await packageService.exportRoot({ withhold, hash })
      if (!r.ok) { error.value = packageErrorText(r.error); phase.value = 'looked'; return }
      packageService.save(r.blob, r.filename)
      // (across origins the browser hides the API's own count header, so it is read off the plan)
      done.value = { filename: r.filename, bytes: r.bytes, withheld: withhold ? plan.value.identities.filter((i) => !i.reachable).length : 0 }
      phase.value = 'done'
    }

    return { phase, plan, error, done, busy, canWithhold, unreachableText, look, download, fmtInt, fmtBytes, plural }
  }
})
</script>

<style lang="scss" scoped>
.rootpkg {
  margin: 6px 0 0;
  padding: 6px 8px 8px;
  border: 1px solid var(--orange-3);
  border-radius: var(--radius-xs);
  background: var(--orange-1);
  color: var(--orange-10);
}

.rootpkg__head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 0.72em;
  font-weight: 600;
}

.rootpkg__note {
  margin: 5px 0 0;
  font-size: 0.7em;
  line-height: 1.4;
  color: var(--ink-soft);

  &--bad { color: var(--red-10); }
}

.rootpkg__acts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.rootpkg__btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border: 1px solid var(--orange-8);
  border-radius: var(--radius-xs);
  background: var(--orange-1);
  color: var(--orange-10);
  font-size: 0.68em;
  font-weight: 700;
  letter-spacing: 0.03em;
  cursor: pointer;
  white-space: nowrap;

  &:hover:not(:disabled),
  &:focus-visible { background: var(--orange-3); outline: none; }
  &:disabled { opacity: 0.5; cursor: default; }

  &--go { background: var(--orange-8); color: var(--light-cream); }
  &--go:hover:not(:disabled),
  &--go:focus-visible { background: var(--orange-10); }
}

.rootpkg__plan {
  margin-top: 6px;
  padding: 5px 6px;
  border: 1px solid var(--orange-3);
  border-radius: var(--radius-xs);
  background: var(--light-cream);
}

.rootpkg__sum {
  margin: 0;
  font-size: 0.68em;
  color: var(--ink);
}

.rootpkg__ids {
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 4px 0 0;
  padding: 0;
  list-style: none;
  font-size: 0.7em;
  color: var(--ink-soft);

  li { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; }
}

.rootpkg__name { font-weight: 600; color: var(--ink); }
.rootpkg__away { color: var(--orange-8); }
.rootpkg__away--bad { color: var(--red-10); }
</style>
