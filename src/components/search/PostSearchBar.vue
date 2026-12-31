<template>
  <ElementSearchBar ref="bar" kind="posts" />
</template>

<script>
import { defineComponent } from 'vue'
import ElementSearchBar from 'src/components/search/ElementSearchBar.vue'

// ElementSearchBar for posts: its props and its `pick` pass straight through.
export default defineComponent({
  name: 'PostSearchBar',
  components: { ElementSearchBar },
  methods: { focus () { this.$refs.bar.focus() } }
})
</script>
