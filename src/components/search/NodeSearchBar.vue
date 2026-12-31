<template>
  <ElementSearchBar ref="bar" kind="nodes" />
</template>

<script>
import { defineComponent } from 'vue'
import ElementSearchBar from 'src/components/search/ElementSearchBar.vue'

// ElementSearchBar for nodes: its props and its `pick` pass straight through.
export default defineComponent({
  name: 'NodeSearchBar',
  components: { ElementSearchBar },
  methods: { focus () { this.$refs.bar.focus() } }
})
</script>
