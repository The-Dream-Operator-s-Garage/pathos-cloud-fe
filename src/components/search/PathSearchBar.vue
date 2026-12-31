<template>
  <ElementSearchBar ref="bar" kind="paths" />
</template>

<script>
import { defineComponent } from 'vue'
import ElementSearchBar from 'src/components/search/ElementSearchBar.vue'

// ElementSearchBar for paths: its props and its `pick` pass straight through.
export default defineComponent({
  name: 'PathSearchBar',
  components: { ElementSearchBar },
  methods: { focus () { this.$refs.bar.focus() } }
})
</script>
