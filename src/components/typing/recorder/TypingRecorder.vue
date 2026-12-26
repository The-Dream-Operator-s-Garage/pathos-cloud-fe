<template>
  <!-- THE TYPING RECORDER'S FACE (docs/concepts/typing.md § 9.7, § 9.8): the
       footer chip that shows and toggles the recorder, and the first-run
       notice. One mount, in the footer bar's centre run. With the build
       flag off (quasar.config.js → TYPING_RECORDER) nothing renders. -->
  <template v-if="typing.flag">
    <TypingChip />
    <TypingNotice />
  </template>
</template>

<script>
import { defineComponent } from 'vue'
import { useTypingStore } from 'src/stores/typing'
import TypingChip from './TypingChip.vue'
import TypingNotice from './TypingNotice.vue'

export default defineComponent({
  name: 'TypingRecorder',
  components: { TypingChip, TypingNotice },
  setup () {
    return { typing: useTypingStore() }
  }
})
</script>
