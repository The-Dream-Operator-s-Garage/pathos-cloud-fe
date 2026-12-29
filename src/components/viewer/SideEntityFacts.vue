<template>
  <!-- WHO ANSWERS UNDER THIS NAME, first in an entity's Details: a platonic
       entity, a non-human seat and an alter-ego each say what they are, with
       the public account or page behind them. An organization shows its own
       facts and the door to where it is managed. -->
  <div class="side-facts">
    <p v-if="nature" class="side-facts__nature">
      <q-icon :name="nature.icon" size="15px" /><span>{{ nature.text }}</span>
    </p>
    <a v-if="account" class="side-facts__link" :href="account" target="_blank" rel="noopener noreferrer">
      <q-icon name="open_in_new" size="11px" /> {{ account.replace(/^https?:\/\//, '') }}
    </a>
    <EntityReference v-if="entity.platonic?.reference" :entity-id="entity.id" />
    <router-link v-if="entity.platonic?.same_as" class="side-facts__link" :to="`/entities/${entity.platonic.same_as.entity_id}`">
      <q-icon name="merge" size="11px" /> the same as entity #{{ entity.platonic.same_as.entity_id }}
    </router-link>

    <template v-if="organization">
      <p v-if="org.mission || org.tagline" class="side-facts__say">{{ org.mission || org.tagline }}</p>
      <dl class="side-facts__rows">
        <template v-if="organization.member_count != null"><dt>members</dt><dd>{{ organization.member_count }}</dd></template>
        <template v-if="organization.parent"><dt>part of</dt><dd><router-link :to="`/organizations/${organization.parent.id}`">{{ organization.parent.name }}</router-link></dd></template>
        <template v-if="org.founded_at"><dt>founded</dt><dd><MomentInfo :moment="org.founded_at" dense /></dd></template>
        <template v-if="org.founder"><dt>founder</dt><dd><EntityInfo :id="org.founder.id" dense /></dd></template>
        <template v-if="org.website"><dt>website</dt><dd><a :href="org.website" target="_blank" rel="noopener noreferrer">{{ org.website }}</a></dd></template>
      </dl>
      <router-link class="side-facts__link" :to="`/organizations/${organization.id}`">
        <q-icon name="corporate_fare" size="13px" /> Open the organization page
      </router-link>
    </template>

    <EntityReferences :entity-id="entity.id" />
  </div>
</template>

<script>
import { defineComponent, computed } from 'vue'
import MomentInfo from 'src/components/moments/MomentInfo.vue'
import EntityInfo from 'src/components/entities/EntityInfo.vue'
import EntityReference from 'src/components/entities/EntityReference.vue'
import EntityReferences from 'src/components/entities/EntityReferences.vue'
import { isNonHuman } from 'src/utils/entityKind'
import { PLATONIC_ICON, platonicAccount } from 'src/utils/platonic'

export default defineComponent({
  name: 'SideEntityFacts',
  components: { MomentInfo, EntityInfo, EntityReference, EntityReferences },
  props: {
    // GET /entities/:id → entity, labels, organization
    entity: { type: Object, required: true },
    labels: { type: Array, default: () => [] },
    organization: { type: Object, default: null }
  },
  setup (props) {
    const org = computed(() => props.organization?.org_profile || {})
    const nature = computed(() => {
      if (props.organization) return null
      const p = props.entity.platonic
      if (p) {
        const kind = p.kind ? String(p.kind).toLowerCase() : 'entity'
        const how = p.reference
          ? 'It stands for someone a public link named, identified by the encyclopedia page below; nothing here was written by them.'
          : 'The platform read it off public links; what it owns here was published for it, not written by it.'
        return { icon: PLATONIC_ICON, text: `A platonic ${kind} — nobody logs in as this. ${how} Stewarded by ${p.steward?.name || 'the DOG Library'} until its rightful owner is invited.` }
      }
      if (isNonHuman(props.entity, props.labels)) return { icon: 'smart_toy', text: 'A non-human seat — an agent answers under this name. Its origin constellation names who stands behind it.' }
      if (props.entity.type_id === 4) return { icon: 'theater_comedy', text: 'An alter-ego — an identity a person operates. The origin constellation unravels it to its root when that is disclosed.' }
      return null
    })
    return { org, nature, account: computed(() => platonicAccount(props.entity.platonic)) }
  }
})
</script>

<style scoped lang="scss">
.side-facts {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
  min-width: 0;
  &:empty { display: none; }
}
.side-facts__nature,
.side-facts__say { margin: 0; line-height: 1.4; }
.side-facts__nature {
  display: flex;
  gap: 7px;
  padding: 6px 8px;
  color: var(--ink-soft);
  background: var(--grey-1, #fafafa);
  border: 1px solid var(--grey-5, #bdbdbd);
  border-radius: 4px;
  :deep(.q-icon) { flex: 0 0 auto; margin-top: 2px; }
}
.side-facts__link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  overflow-wrap: anywhere;
  color: var(--ink);
}
.side-facts__rows {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 3px 10px;
  margin: 0;
  dt { color: var(--ink-soft); }
  dd { margin: 0; overflow-wrap: anywhere; }
  a { color: var(--ink); }
}
</style>
