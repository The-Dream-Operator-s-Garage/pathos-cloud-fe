<template>
  <ElementSearchBar ref="bar" kind="skeletons" />
</template>

<script>
import { defineComponent } from 'vue'
import ElementSearchBar from 'src/components/search/ElementSearchBar.vue'

// ElementSearchBar for skeletons: its props and its `pick` pass straight through.
export default defineComponent({
  name: 'SkeletonSearchBar',
  components: { ElementSearchBar },
  methods: { focus () { this.$refs.bar.focus() } }
})
</script>
