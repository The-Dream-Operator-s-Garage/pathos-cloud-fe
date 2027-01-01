<template>
  <!-- THE LANGUAGE SWITCH (doc/ui/i18n.md). One wall of six tiles, each a
       language in its own name; the chosen one is fired in the ink. No
       flags: a language is not a country.

       THE BRIEF (specs/styling.md § Brief for a new component):
         Name and folder        identity/LanguageSwitch.vue
         What it shows          a tool: one choice out of six
         Colour family          the chrome greys (the identity window's own)
         Size tier              a section of a window, or a small plaque
         Family member          none wrapped: it is a well, like BudgetMeter
         What it nests          nothing
         Frieze                 none; the tiles are the pattern
         Corners                `--radius-sm` outside, square tiles inside
         Phone                  the tiles wrap to two or three a row
         New tokens             none
         Plates                 A1 (palette), A4 (the auth plaque)

       Native radio buttons under the tiles: arrow keys, Tab and a screen
       reader work as they do in any radio group. -->
  <fieldset class="lang" data-testid="language-switch" data-obs="identity.language">
    <legend class="lang__legend">{{ $t('identity.language.title') }}</legend>
    <span class="lang__mark" aria-hidden="true"><q-icon name="language" size="15px" /></span>
    <div class="lang__tiles">
      <label
        v-for="l in LANGUAGES"
        :key="l.code"
        class="lang__tile"
        :class="{ 'is-on': l.code === current }"
        :data-testid="'language-' + l.code"
      >
        <input
          type="radio"
          class="lang__input"
          :name="group"
          :value="l.code"
          :checked="l.code === current"
          @change="pick(l.code, $event)"
        >
        <span class="lang__name" :lang="l.code">{{ l.name }}</span>
      </label>
    </div>
  </fieldset>
</template>

<script>
import { defineComponent, computed, useId } from 'vue'
import { LANGUAGES, currentLocale } from 'src/i18n'
import { chooseLanguage } from 'src/i18n/account'

export default defineComponent({
  name: 'LanguageSwitch',
  setup () {
    const current = computed(() => currentLocale())
    // The browser moved the dot already; a language that did not load gives
    // it back to the one still drawn.
    const pick = async (code, e) => {
      const input = e.target
      if (await chooseLanguage(code) || code === current.value) return
      const box = input.closest('.lang')
      const on = box && [...box.querySelectorAll('input')].find((i) => i.value === current.value)
      if (on) on.checked = true
    }
    return { LANGUAGES, current, pick, group: 'lang-' + useId() }
  }
})
</script>

<style scoped lang="scss">
// `flex: none`: with its overflow hidden, a flex column would squash it.
.lang {
  flex: none;
  display: flex;
  align-items: stretch;
  min-width: 0;
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  border: 1px solid var(--grey-5);
  border-radius: var(--dock-inner-r, var(--radius-sm));
  overflow: hidden;
  background: var(--grey-5);   // the grout between the tiles
}

// The group's name, for a screen reader; the globe says it to the eye.
.lang__legend {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.lang__mark {
  display: grid;
  place-items: center;
  flex: 0 0 30px;
  margin-right: 1px;
  background: var(--plaque-flat);
  color: var(--grey-9);
}

.lang__tiles {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 1px;
}

.lang__tile {
  position: relative;
  flex: 1 1 auto;
  display: grid;
  place-items: center;
  min-height: 28px;
  padding: 0 10px;
  background: var(--plaque-flat);
  color: var(--grey-9);
  font-family: var(--font-display);
  font-size: 11px;
  letter-spacing: 0.02em;
  white-space: nowrap;
  cursor: pointer;

  &:hover { background: var(--light-cream); }
  &.is-on { background: var(--grey-9); color: var(--light-cream); cursor: default; }
  &:has(:focus-visible) { box-shadow: inset 0 0 0 2px var(--orange-8); }
  &.is-on:has(:focus-visible) { box-shadow: inset 0 0 0 2px var(--light-cream); }
}

// Over the whole tile, unseen: the press and the focus are the radio's own.
.lang__input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: inherit;
}

@media (max-width: 600px) {
  .lang__tile { min-height: 36px; }
}
</style>
