<template>
  <ElementSearchBar ref="bar" kind="labels" />
</template>

<script>
import { defineComponent } from 'vue'
import ElementSearchBar from 'src/components/search/ElementSearchBar.vue'

// ElementSearchBar for labels: its props and its `pick` pass straight through.
export default defineComponent({
  name: 'LabelSearchBar',
  components: { ElementSearchBar },
  methods: { focus () { this.$refs.bar.focus() } }
})
</script>
