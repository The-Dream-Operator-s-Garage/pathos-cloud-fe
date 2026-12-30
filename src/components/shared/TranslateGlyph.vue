<template>
  <!-- Two letters, one from each of two scripts, drawn as strokes so they are
       crisp at 13px. While `turning` they turn over one after the other. -->
  <svg class="translate-glyph" :class="{ 'is-turning': turning }" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <g class="translate-glyph__near"><path d="M1 14.5 4.75 5 8.5 14.5M2.4 11.2h4.7" /></g>
    <g class="translate-glyph__far"><path d="M7.6 3.2h7.6M11.4 1.2v2M8.9 3.4c.7 2.6 2.6 4.9 5.5 6.3M13.9 3.4c-.4 2-1.5 3.8-3.2 5.1" /></g>
  </svg>
</template>

<script>
import { defineComponent } from 'vue'

export default defineComponent({
  name: 'TranslateGlyph',
  props: { turning: { type: Boolean, default: false } }
})
</script>

<style scoped lang="scss">
.translate-glyph {
  display: block;
  width: 13px;
  height: 13px;
  overflow: visible;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: square;
  stroke-linejoin: miter;
}
.translate-glyph g { transform-box: fill-box; transform-origin: center; }
.is-turning .translate-glyph__near { animation: translate-turn 1.4s steps(8) infinite; }
.is-turning .translate-glyph__far { animation: translate-turn 1.4s steps(8) 0.7s infinite; }
@keyframes translate-turn {
  0%, 50%, 100% { transform: scaleX(1); }
  25% { transform: scaleX(-1); }
}
@media (prefers-reduced-motion: reduce) {
  .is-turning .translate-glyph__near,
  .is-turning .translate-glyph__far { animation: none; }
}
</style>
