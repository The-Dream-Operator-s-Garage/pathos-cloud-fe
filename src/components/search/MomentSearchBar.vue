<template>
  <ElementSearchBar ref="bar" kind="moments" />
</template>

<script>
import { defineComponent } from 'vue'
import ElementSearchBar from 'src/components/search/ElementSearchBar.vue'

// ElementSearchBar for moments: its props and its `pick` pass straight through.
export default defineComponent({
  name: 'MomentSearchBar',
  components: { ElementSearchBar },
  methods: { focus () { this.$refs.bar.focus() } }
})
</script>
