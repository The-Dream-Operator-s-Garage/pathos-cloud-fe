<template>
  <!-- ── THE PAGE THAT BACKS A PLATONIC PERSON (2026-12-05, labeling plan
       phase 5). A person is here only because an encyclopedia has a page
       for them; this block says which page, in the page's own words
       (GET /entities/:id/reference — the API reads Wikipedia / fandom.com,
       this browser asks nobody until the reader opens the article).
       A short excerpt and a link: the page stays where it lives. Under
       it, a Wikipedia article draws through its ordinary embed (the
       reference is a public URL node); fandom.com refuses framing, so
       its block ends at the link. Draws nothing for an entity without a
       reference (a channel, an artist account). -->
  <section v-if="reference" class="entity-reference">
    <header class="entity-reference__head">
      <q-icon name="menu_book" size="14px" class="q-mr-xs" />
      <span>{{ $t('entities.reference.title') }}</span>
      <span class="entity-reference__source mono">{{ sourceName }}</span>
    </header>
    <div class="entity-reference__body">
      <img v-if="reference.image" class="entity-reference__image" :src="reference.image" :alt="reference.title || ''" loading="lazy" referrerpolicy="no-referrer">
      <div class="entity-reference__text">
        <div class="entity-reference__title">{{ reference.title }}</div>
        <div v-if="reference.description" class="entity-reference__desc">{{ reference.description }}</div>
        <p v-if="excerpt" class="entity-reference__extract">{{ excerpt }}</p>
        <a class="entity-reference__link mono" :href="reference.url" target="_blank" rel="noopener noreferrer">
          <q-icon name="open_in_new" size="11px" /> {{ shortUrl }}
        </a>
      </div>
    </div>
    <div v-if="embeds" class="entity-reference__embed">
      <ElementMini :address="reference.address" />
    </div>
  </section>
</template>

<script>
import { defineComponent, defineAsyncComponent, ref, computed, watch } from 'vue'
import { entityService } from 'src/services/entity.service'

const SOURCES = { wikipedia: 'Wikipedia', fandom: 'Fandom' }

export default defineComponent({
  name: 'EntityReference',
  components: {
    // Async: ElementMini's family imports the entity card back.
    ElementMini: defineAsyncComponent(() => import('src/components/shared/ElementMini.vue'))
  },
  props: {
    entityId: { type: [Number, String], required: true }
  },
  setup (props) {
    const reference = ref(null)

    const load = async () => {
      reference.value = null
      try {
        const r = await entityService.reference(props.entityId)
        if (r?.success && r.reference?.url) reference.value = r.reference
      } catch (_) { /* the card never fails over its reference */ }
    }
    watch(() => props.entityId, load, { immediate: true })

    const sourceName = computed(() => SOURCES[reference.value?.source] || reference.value?.source || '')
    // The description and the extract often open with the same sentence.
    const excerpt = computed(() => {
      const r = reference.value
      if (!r?.extract || r.extract === r.description) return ''
      return r.extract
    })
    const shortUrl = computed(() => {
      try { return decodeURIComponent(String(reference.value?.url || '').replace(/^https?:\/\//, '')) } catch (_) { return reference.value?.url || '' }
    })
    const embeds = computed(() => reference.value?.source === 'wikipedia' && !!reference.value?.address)

    return { reference, sourceName, excerpt, shortUrl, embeds }
  }
})
</script>

<style lang="scss" scoped>
.entity-reference {
  margin-top: 10px;
  border: 1px solid var(--grey-5);
  border-radius: 4px;
  background: var(--light-cream);
  overflow: hidden;
}
.entity-reference__head {
  display: flex;
  align-items: center;
  padding: 4px 8px;
  background: var(--grey-3);
  border-bottom: 1px solid var(--grey-5);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.entity-reference__source { margin-left: 6px; font-weight: 400; color: var(--grey-9); text-transform: none; }
.entity-reference__body {
  display: flex;
  gap: 10px;
  padding: 8px;
}
.entity-reference__image {
  flex: 0 0 auto;
  width: 72px;
  height: 96px;
  object-fit: cover;
  border: 1px solid var(--grey-5);
  border-radius: 3px;
  background: var(--grey-2);
}
.entity-reference__text { flex: 1 1 auto; min-width: 0; }
.entity-reference__title { font-size: 14px; font-weight: 700; color: var(--ink-1); }
.entity-reference__desc { font-size: 11px; color: var(--grey-10); margin-top: 1px; }
.entity-reference__extract {
  margin: 6px 0 0;
  font-size: 12px;
  line-height: 1.45;
  color: var(--ink-1);
}
.entity-reference__link {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-top: 6px;
  font-size: 10px;
  color: var(--grey-10);
  text-decoration: none;
  overflow-wrap: anywhere;

  &:hover { text-decoration: underline; }
}
.entity-reference__embed {
  border-top: 1px solid var(--grey-5);
  padding: 6px;
}
</style>
