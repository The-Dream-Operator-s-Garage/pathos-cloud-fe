<template>
  <ElementSearchBar ref="bar" kind="entities" />
</template>

<script>
import { defineComponent } from 'vue'
import ElementSearchBar from 'src/components/search/ElementSearchBar.vue'

// ElementSearchBar for entities: its props and its `pick` pass straight through.
export default defineComponent({
  name: 'EntitySearchBar',
  components: { ElementSearchBar },
  methods: { focus () { this.$refs.bar.focus() } }
})
</script>
