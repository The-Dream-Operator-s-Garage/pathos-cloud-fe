<template>
  <!-- THE HEAD OF A CREATION WINDOW, built like the side viewer's: the kind's
       ink as the floor, and on it one cream bar with the lights, the window's
       name and the search bar of what the window makes (the default slot). -->
  <header class="dock-bar dock-head">
    <div class="dock-head__room">
      <div class="traffic">
        <button :data-obs="obs + '.close'" type="button" class="traffic__dot traffic__dot--red"
          :title="closeTip || $t('common.action.close')" @click="store.close()">
          <q-icon name="close" />
        </button>
        <button :data-obs="obs + '.minimize'" type="button" class="traffic__dot traffic__dot--yellow"
          :title="$t('common.window.minimize')" @click="store.minimize()">
          <q-icon name="remove" />
        </button>
        <button :data-obs="obs + '.maximize'" type="button" class="traffic__dot traffic__dot--green"
          :title="store.isMaximized ? $t('common.window.restoreSize') : $t('common.window.maximize')"
          @click="store.toggleMaximize()">
          <q-icon :name="store.isMaximized ? 'close_fullscreen' : 'open_in_full'" />
        </button>
      </div>
      <span class="dock-bar__plate">
        <q-icon :name="icon" size="14px" class="dock-bar__icon" />
        <span class="dock-bar__title nasalization" :title="title">{{ title }}</span>
      </span>
      <span v-if="meta" class="dock-bar__meta mono" :title="meta">{{ meta }}</span>
      <div v-if="$slots.default" class="dock-head__search"><slot /></div>
    </div>
  </header>
</template>

<script>
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'DockHeader',
  props: {
    icon: { type: String, required: true },
    title: { type: String, required: true },
    meta: { type: String, default: '' },
    // the window's store: `close`, `minimize`, `toggleMaximize`, `isMaximized`
    store: { type: Object, required: true },
    // the window's `data-obs` id; each light adds its own word
    obs: { type: String, required: true },
    closeTip: { type: String, default: '' }
  }
})
</script>

<style scoped lang="scss">
// The colours are the window's own dials: `--dock-plate` (the kind's ink) and
// `--dock-tone` (the kind's colour). The sizes are the side viewer's head:
// 3px of ink round a 32px cream bar that holds a 24px field.
.dock-bar.dock-head {
  height: 38px;
  padding: 3px;
  background: var(--dock-plate);
  border-bottom: 0;
}

.dock-head__room {
  // concentric with the window's top corners, never under the floor
  --head-r-bottom: 3px;
  --head-r-top: max(var(--head-r-bottom), calc(var(--dock-radius, 0px) - 3px));
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 3px 3px 3px 8px;
  background: var(--light-cream);
  border: 1px solid color-mix(in srgb, var(--dock-tone) 70%, white);
  border-radius: var(--head-r-top) var(--head-r-top) var(--head-r-bottom) var(--head-r-bottom);

  .traffic { position: static; flex: 0 0 auto; }

  .dock-bar__plate {
    flex: 0 1 auto;
    min-width: 0;
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .dock-bar__icon,
  .dock-bar__title { color: var(--dock-plate); }
  .dock-bar__title { font-size: 0.82em; letter-spacing: 0.03em; }
  .dock-bar__meta { flex: 0 1 auto; color: var(--dock-ink-mute); }
}

.dock-head__search {
  // the host's tones, for a bar that wears them (`host-tone`)
  --search-plate: var(--dock-plate);
  --search-tone: var(--dock-tone);
  flex: 1 1 0;
  min-width: 120px;
  display: flex;
}

// The tabs below already show how many are open: the count goes first.
@container creation-dock (max-width: 560px) {
  .dock-head__room .dock-bar__meta { display: none; }
}
@media (max-width: 600px) {
  .dock-head__room { gap: 8px; }
}
</style>
