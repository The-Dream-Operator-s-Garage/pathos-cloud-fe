<template>
  <ElementSearchBar ref="bar" kind="links" />
</template>

<script>
import { defineComponent } from 'vue'
import ElementSearchBar from 'src/components/search/ElementSearchBar.vue'

// ElementSearchBar for links: its props and its `pick` pass straight through.
export default defineComponent({
  name: 'LinkSearchBar',
  components: { ElementSearchBar },
  methods: { focus () { this.$refs.bar.focus() } }
})
</script>
