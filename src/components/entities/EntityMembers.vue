<template>
  <!-- ── WHO BELONGS TO WHOM (2026-12-14, the sound standard § bands). A
       platonic BAND is a platonic organization with members; this block
       draws both directions off one read (GET /entities/:id/graph):
       a band's MEMBERS, a person's BANDS. Each row is an entity link — a
       door to that entity's window — with its roles (founder, member,
       former member), the years the source gave, and how many public
       sounds that neighbour has here. The block draws only when there is
       an edge. `sky` = inside the origin constellation: the rows become
       stars on the night sky, each joined to this entity by a thread. -->
  <section v-if="groups.length" class="entity-members" :class="{ 'entity-members--sky': sky }">
    <template v-for="g in groups" :key="g.key">
      <header class="entity-members__head" :data-group="g.key">
        <q-icon :name="g.icon" size="14px" class="q-mr-xs" />
        <span>{{ g.title }}</span>
        <span class="entity-members__count mono">{{ g.rows.length }}</span>
      </header>
      <div
        v-for="row in g.rows"
        :key="`${g.key}-${row.node.id}`"
        class="entity-members__row"
        :data-entity="row.node.id"
      >
        <span v-if="sky" class="entity-members__thread" aria-hidden="true" />
        <router-link :to="`/entities/${row.node.id}`" class="entity-members__who" :title="$t('entities.members.open', { name: row.node.name || $t('vocab.kind.entity', 1) })">
          <EntityAvatar
            :entity="row.node.photo ? { id: row.node.id, display_name: row.node.name, photo: row.node.photo } : null"
            :id="row.node.id"
            :size="sky ? 30 : 24"
          />
          <span class="entity-members__name">{{ row.node.name || $t('entities.numbered', { id: row.node.id }) }}</span>
        </router-link>
        <span class="entity-members__roles mono">{{ row.roles }}</span>
        <span v-if="row.years" class="entity-members__years mono">{{ row.years }}</span>
        <span v-if="row.node.sounds" class="entity-members__sounds mono" :title="$t('entities.members.sounds', { count: row.node.sounds }, row.node.sounds)">
          <q-icon name="graphic_eq" size="11px" /> {{ row.node.sounds }}
        </span>
      </div>
    </template>
  </section>
</template>

<script>
import { defineComponent, ref, computed, watch } from 'vue'
import { entityService } from 'src/services/entity.service'
import EntityAvatar from './EntityAvatar.vue'
import { t } from 'src/i18n'

// A role as a reader says it. FOUNDER first: it is the stronger fact.
const ROLE_KEY = { FOUNDER: 'entities.members.founder', MEMBER: 'entities.members.member', 'FORMER MEMBER': 'entities.members.formerMember' } // i18n-ok
const ROLE_ORDER = ['FOUNDER', 'MEMBER', 'FORMER MEMBER'] // i18n-ok

export default defineComponent({
  name: 'EntityMembers',
  components: { EntityAvatar },
  props: {
    entityId: { type: [Number, String], required: true },
    sky: { type: Boolean, default: false }
  },
  setup (props) {
    const graph = ref(null)

    const load = async () => {
      graph.value = null
      const id = Number(props.entityId)
      if (!id) return
      try {
        const r = await entityService.graph(id)
        // A retarget may have landed while this read was in flight.
        if (Number(props.entityId) === id) graph.value = r
      } catch (_) { /* no graph: the block simply does not draw */ }
    }

    const rowsFor = (side) => {
      const g = graph.value
      const me = Number(props.entityId)
      if (!g?.edges?.length) return []
      const byId = new Map((g.nodes || []).map((n) => [n.id, n]))
      return g.edges
        .filter((e) => (side === 'members' ? e.org === me : e.member === me))
        .map((e) => {
          const node = byId.get(side === 'members' ? e.member : e.org) || { id: side === 'members' ? e.member : e.org }
          const roles = ROLE_ORDER.filter((r) => e.roles.includes(r)).map((r) => t(ROLE_KEY[r])).join(' · ')
          const from = e.from ? String(e.from).slice(0, 4) : null
          const to = e.to ? String(e.to).slice(0, 4) : null
          const years = from && to ? `${from}–${to}` : from ? t('entities.members.since', { year: from }) : to ? t('entities.members.until', { year: to }) : ''
          return { node, roles, years }
        })
    }

    const groups = computed(() => {
      const out = []
      const members = rowsFor('members')
      const bands = rowsFor('bands')
      if (members.length) out.push({ key: 'members', title: t('entities.members.title'), icon: 'groups', rows: members })
      if (bands.length) out.push({ key: 'bands', title: t('entities.members.memberOf'), icon: 'music_note', rows: bands })
      return out
    })

    watch(() => props.entityId, load, { immediate: true })
    return { groups }
  }
})
</script>

<style lang="scss" scoped>
.entity-members {
  margin-top: 10px;
}
.entity-members__head {
  display: flex;
  align-items: center;
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--pathos-ink-soft, #6b6b6b);
  padding: 6px 0 4px;
}
.entity-members__count {
  margin-left: 6px;
  font-size: 10px;
  opacity: 0.7;
}
.entity-members__row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  padding: 4px 0;
  min-width: 0;
}
.entity-members__who {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  color: inherit;
  text-decoration: none;
}
.entity-members__who:hover .entity-members__name,
.entity-members__who:focus-visible .entity-members__name {
  text-decoration: underline;
}
.entity-members__name {
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.entity-members__roles,
.entity-members__years,
.entity-members__sounds {
  font-size: 10px;
  white-space: nowrap;
  opacity: 0.75;
}
.entity-members__sounds {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

/* On the night sky: the rows are stars of the same constellation, each
   hanging off this entity by a short thread. */
.entity-members--sky {
  position: relative;
  z-index: 1;
  margin: 6px 14px 14px;
  padding-top: 6px;
  border-top: 1px solid rgba(255, 213, 128, 0.18);
  color: #f3e9d2;

  .entity-members__head { color: rgba(255, 213, 128, 0.85); }
  .entity-members__row { padding-left: 2px; }
  .entity-members__thread {
    flex: 0 0 14px;
    height: 1px;
    background: linear-gradient(90deg, rgba(255, 213, 128, 0), rgba(255, 213, 128, 0.7));
  }
  .entity-members__roles { color: #ffd580; opacity: 0.95; }
}
</style>
