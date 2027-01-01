<template>
  <!-- THE TRIAL FEEDS CONTROL (2026-12-27, free trial wave 2b —
       docs/plans/free-trial.md § Feed templates; allegue: "control the trial
       feeds from a dashboard component"). The owner's `TRIAL_FEEDS` set: each
       `FEED_TEMPLATE` with its title, its blurb, an active switch and its
       ordered posts. A feed is created and worded here (FeedTemplateForm); its
       posts are added, removed and reordered by the slot routes, and the
       switch is add / remove on the set's `ACTIVE` list. The set also names
       the post the side viewer opens on (`OPENS_WITH`), and the shelf at the
       foot (PublicPostsShelf) holds the owner's public posts in no feed. Nothing here is behind the trial flag, so the feeds are
       curated before the trial is turned on.

       THE BRIEF (specs/styling.md § Brief for a new component):
         Name and folder        trial/FeedTemplatesPanel.vue
         What it shows          a tool: the acting entity's TRIAL_FEEDS set
         Colour family          indigo (posts, feed): -1 wells, -3 hairlines,
                                -8 contrast, -10 ink
         Size tier              a board cell (`virtual: 'feed-templates'`)
         Family member          the board's flush cell skin (the session card
                                and the obs table); ElementMini for a post;
                                MicroChip for a template; SlotPicker to add
         Slots it fills         head (title, counts, refresh) · body (one
                                section per template) · no foot
         What it nests          one ElementMini per member post
         Frieze                 none
         Corners                square and flush in its slot; rows square;
                                the switch and the warning are pills
         Phone                  a member's tools move above its mini
         New tokens             none
         Plates                 C1 (nested containers), A1 (palette) -->
  <div class="feed-tpl" data-obs="trial.feeds" data-testid="feed-templates" :data-state="state">
    <div class="feed-tpl__head">
      <q-icon name="dynamic_feed" size="13px" class="feed-tpl__mark" />
      <span class="feed-tpl__title nasalization" :title="$t('trial.feeds.title')">{{ $t('trial.feeds.title') }}</span>
      <span v-if="state === 'ready'" class="feed-tpl__count mono" data-testid="feed-templates-count">{{ $t('trial.feeds.count', { drawn: activeCount, total: templates.length }) }}</span>
      <span class="feed-tpl__fill" />
      <MicroChip v-if="set" class="feed-tpl__door" kind="skeleton" :id="set.id" :path="set.path" collapsed dense :title="$t('trial.feeds.openSet')" />
      <button v-if="state === 'ready'" type="button" class="feed-tpl__btn" :title="$t('trial.feeds.new')" :aria-label="$t('trial.feeds.new')" data-obs="trial.feeds.new" data-testid="feed-templates-new" @click="editing = editing === 'new' ? null : 'new'">
        <q-icon name="add" size="14px" />
      </button>
      <button type="button" class="feed-tpl__btn" :disabled="loading" :title="$t('trial.feeds.refresh')" :aria-label="$t('common.action.refresh')" data-obs="trial.feeds.refresh" data-testid="feed-templates-refresh" @click="load">
        <q-icon name="refresh" size="13px" />
      </button>
    </div>

    <div class="feed-tpl__body">
      <div v-if="state === 'loading'" class="feed-tpl__quiet"><q-spinner size="14px" color="indigo-8" /></div>
      <div v-else-if="state === 'none'" class="feed-tpl__quiet" data-testid="feed-templates-none">
        <q-icon name="info" size="15px" />
        <span>{{ $t('trial.feeds.none') }}</span>
      </div>
      <div v-else-if="state === 'error'" class="feed-tpl__quiet">
        <q-icon name="cloud_off" size="15px" />
        <span>{{ $t('trial.feeds.unread') }}</span>
      </div>

      <template v-else>
        <div v-if="notice" class="feed-tpl__notice" role="status" data-testid="feed-templates-notice">{{ notice }}</div>

        <!-- THE SIDE VIEWER'S OPENING POST, one for every feed. -->
        <div class="feed-tpl__side" data-testid="feed-side">
          <span class="feed-tpl__side-word">{{ $t('trial.feeds.side.opensOn') }}</span>
          <template v-if="side && !sideEdit">
            <MicroChip kind="skeleton" :id="side.id" :path="side.address" collapsed dense :title="$t('trial.feeds.openPost')" />
            <span class="feed-tpl__side-name" data-testid="feed-side-name">{{ side.title }}</span>
            <span v-if="side.warning" class="feed-tpl__warn" :title="side.warning()" data-testid="feed-side-warning"><q-icon name="visibility_off" size="11px" />{{ $t('trial.feeds.side.notPublic') }}</span>
          </template>
          <span v-else-if="!sideEdit" class="feed-tpl__side-name">{{ $t('trial.feeds.side.any') }}</span>
          <SlotPicker v-if="sideEdit" class="feed-tpl__side-pick" compact autofocus kind-hint="posts" :placeholder="$t('trial.feeds.side.search')" @pick="setSide" />
          <button type="button" class="feed-tpl__btn" :disabled="busy" :title="sideEdit ? $t('trial.feeds.side.keep') : $t('trial.feeds.side.change')" :aria-label="sideEdit ? $t('common.action.cancel') : $t('trial.feeds.side.choose')" data-obs="trial.feeds.side" data-testid="feed-side-edit" @click="sideEdit = !sideEdit">
            <q-icon :name="sideEdit ? 'close' : 'edit'" size="12px" />
          </button>
        </div>

        <FeedTemplateForm v-if="editing === 'new'" fresh :busy="busy" @save="create" @cancel="editing = null" />

        <section
          v-for="t in templates"
          :key="t.id"
          class="feed-tpl__tpl"
          :class="{ 'is-open': openId === t.id, 'is-off': !t.active }"
          :data-template="t.id"
          data-testid="feed-template"
        >
          <header class="feed-tpl__tpl-head">
            <button
              type="button"
              class="feed-tpl__fold"
              :aria-expanded="openId === t.id ? 'true' : 'false'"
              :title="openId === t.id ? $t('trial.feeds.fold') : $t('trial.feeds.unfold')"
              data-obs="trial.feeds.fold"
              data-testid="feed-template-fold"
              @click="toggle(t)"
            >
              <q-icon :name="openId === t.id ? 'expand_more' : 'chevron_right'" size="15px" />
              <span class="feed-tpl__name nasalization" data-testid="feed-template-title">{{ t.title || $t('trial.feeds.untitled') }}</span>
            </button>
            <span class="feed-tpl__n mono" :title="$t('trial.feeds.posts', { count: t.count })">{{ t.count }}</span>
            <span v-if="t.warned" class="feed-tpl__warn" :title="$t('trial.feeds.warned', { count: t.warned })" data-testid="feed-template-warned">
              <q-icon name="visibility_off" size="11px" />{{ t.warned }}
            </span>
            <span class="feed-tpl__fill" />
            <button type="button" class="feed-tpl__btn" :title="$t('trial.feeds.wordsHint')" :aria-label="$t('trial.feeds.words')" data-obs="trial.feeds.words" data-testid="feed-template-edit" @click="editing = editing === t.id ? null : t.id">
              <q-icon name="edit" size="12px" />
            </button>
            <MicroChip class="feed-tpl__door" kind="skeleton" :id="t.id" :path="t.path" collapsed dense :title="$t('trial.feeds.openFeed')" />
            <!-- THE ACTIVE SWITCH: on = the template is on the set's ACTIVE
                 list and may be drawn for a visitor. -->
            <button
              type="button"
              class="feed-tpl__switch"
              :class="{ 'is-on': t.active }"
              role="switch"
              :aria-checked="t.active ? 'true' : 'false'"
              :disabled="busy"
              :title="t.active ? $t('trial.feeds.drawnHint') : $t('trial.feeds.offHint')"
              data-obs="trial.feeds.active"
              data-testid="feed-template-active"
              @click="setActive(t, !t.active)"
            >
              <span class="feed-tpl__switch-dot" />
              <span class="feed-tpl__switch-word">{{ t.active ? $t('trial.feeds.drawn') : $t('trial.feeds.off') }}</span>
            </button>
          </header>
          <FeedTemplateForm v-if="editing === t.id" :title="t.title" :blurb="t.blurb" :busy="busy" @save="(w) => reword(t, w)" @cancel="editing = null" />
          <p v-else-if="t.blurb" class="feed-tpl__blurb" data-testid="feed-template-blurb">{{ t.blurb }}</p>

          <div v-if="openId === t.id" class="feed-tpl__members">
            <div v-if="t.loading" class="feed-tpl__quiet"><q-spinner size="12px" color="indigo-8" /></div>
            <div v-else-if="!t.members.length" class="feed-tpl__quiet">{{ $t('trial.feeds.empty') }}</div>
            <ol v-else class="feed-tpl__list">
              <li
                v-for="(m, i) in t.members"
                :key="m.linkId"
                class="feed-tpl__member"
                :class="{ 'is-dragging': drag && drag.linkId === m.linkId, 'is-over': over === m.linkId, 'is-warned': !!m.warning }"
                :data-link="m.linkId"
                data-testid="feed-member"
                @dragover.prevent="onDragOver(t, m)"
                @drop.prevent="onDrop(t, m)"
              >
                <div class="feed-tpl__tools">
                  <span
                    class="feed-tpl__grip"
                    draggable="true"
                    :title="$t('trial.feeds.drag')"
                    data-obs="trial.feeds.drag"
                    @dragstart="onDragStart(t, m, $event)"
                    @dragend="onDragEnd"
                  >
                    <q-icon name="drag_indicator" size="14px" />
                  </span>
                  <span class="feed-tpl__pos mono">{{ i + 1 }}</span>
                  <button type="button" class="feed-tpl__btn" :disabled="busy || i === 0" :title="$t('common.action.moveUp')" :aria-label="$t('common.action.moveUp')" data-obs="trial.feeds.up" data-testid="feed-member-up" @click="move(t, i, -1)">
                    <q-icon name="keyboard_arrow_up" size="14px" />
                  </button>
                  <button type="button" class="feed-tpl__btn" :disabled="busy || i === t.members.length - 1" :title="$t('common.action.moveDown')" :aria-label="$t('common.action.moveDown')" data-obs="trial.feeds.down" data-testid="feed-member-down" @click="move(t, i, 1)">
                    <q-icon name="keyboard_arrow_down" size="14px" />
                  </button>
                  <button type="button" class="feed-tpl__btn feed-tpl__btn--remove" :disabled="busy" :title="$t('trial.feeds.removeHint')" :aria-label="$t('common.action.remove')" data-obs="trial.feeds.remove" data-testid="feed-member-remove" @click="remove(t, m)">
                    <q-icon name="close" size="13px" />
                  </button>
                </div>
                <div class="feed-tpl__mini">
                  <div v-if="m.warning" class="feed-tpl__member-warn" data-testid="feed-member-warning">
                    <q-icon name="visibility_off" size="12px" />
                    <span>{{ m.warning() }}</span>
                    <button v-if="m.closed" type="button" class="feed-tpl__open" :disabled="busy" data-obs="trial.feeds.publish" data-testid="feed-member-publish" @click="makePublic(t, m)">{{ m.opens ? $t('trial.feeds.publishAll') : $t('trial.feeds.publish') }}</button>
                  </div>
                  <ElementMini :key="'tpl:' + m.address" :address="m.address" />
                </div>
              </li>
            </ol>
            <div class="feed-tpl__add" data-obs="trial.feeds.add" data-testid="feed-member-add">
              <SlotPicker compact kind-hint="posts" :exclude="t.members.map((m) => m.address)" :placeholder="$t('trial.feeds.add')" @pick="(ref) => add(t, ref)" />
            </div>
          </div>
        </section>

        <PublicPostsShelf ref="shelf" :listed="listed" :target="openTemplate ? openTemplate.title || $t('trial.feeds.thisFeed') : ''" :busy="busy" @add="(ref) => add(openTemplate, ref)" />
      </template>
    </div>
  </div>
</template>

<script>
import { defineComponent, defineAsyncComponent, ref, computed, onMounted } from 'vue'
import MicroChip from 'src/components/shared/MicroChip.vue'
import SlotPicker from 'src/components/dashboard/SlotPicker.vue'
import FeedTemplateForm from 'src/components/trial/FeedTemplateForm.vue'
import PublicPostsShelf from 'src/components/trial/PublicPostsShelf.vue'
import { refService } from 'src/services/ref.service'
import { skeletonService } from 'src/services/skeleton.service'
import { pathService } from 'src/services/path.service'
import { accessService } from 'src/services/access.service'
import { useAuthStore } from 'src/stores/auth'
// `t` is a template all through this file.
import { t as text, errorOf, errorText } from 'src/i18n'

const MAX_MEMBERS = 100 // a template is read to its first 100 members

export default defineComponent({
  name: 'FeedTemplatesPanel',
  components: {
    MicroChip,
    SlotPicker,
    FeedTemplateForm,
    PublicPostsShelf,
    // Async for the board's import ring (DashboardSlot explains it).
    ElementMini: defineAsyncComponent(() => import('src/components/shared/ElementMini.vue'))
  },
  setup () {
    const auth = useAuthStore()
    const state = ref('loading') // loading | ready | none | error
    const loading = ref(false)
    const busy = ref(false)
    const notice = ref('')
    const set = ref(null) // { id, path, templatesRef, activeRef }
    const templates = ref([])
    const openId = ref(null)
    const drag = ref(null)
    const over = ref(null)
    const editing = ref(null) // the feed whose words are open: its id, or 'new'
    const side = ref(null) // { id, address, title, warning }
    const sideEdit = ref(false)
    const shelf = ref(null)

    const openTemplate = computed(() => templates.value.find((t) => t.id === openId.value) || null)
    const listed = computed(() => templates.value.flatMap((t) => t.members.map((m) => m.address)))
    const activeCount = computed(() => templates.value.filter((t) => t.active).length)
    const say = (words) => { notice.value = words; if (words) setTimeout(() => { if (notice.value === words) notice.value = '' }, 6000) }
    const why = (e, fallback) => {
      const code = Number(errorOf(e)?.code)
      if (code === 40908) return text('trial.feeds.errorMoved')
      if (code === 40303 || code === 40304) return text('trial.feeds.errorLocked')
      if (e?.response?.status === 403) return text('trial.feeds.errorOwner')
      return errorText(e, { fallback })
    }

    const slotOf = (walk, name) => (walk?.slots || []).find((s) => s.slotName === name) || null
    const stepsOf = async (ref_) => {
      if (!ref_) return []
      const r = await pathService.byHash(ref_, 'forward', { limit: MAX_MEMBERS })
      return (r?.steps || []).filter((s) => s.link)
    }
    // A step's target as an address, whatever kind it is.
    const addressOf = (step) => {
      const t = step.target || {}
      return t[t.kind]?.path || ''
    }

    // Is a member something a visitor will be shown? Asked once per address.
    // A warning is a function that says it, or nothing: it stands on the
    // screen, so it follows a change of language.
    const _public = new Map()
    const warningOf = async (step) => {
      const address = addressOf(step)
      if (!address) return () => text('trial.feeds.memberGone')
      if (step.target?.kind !== 'skeleton') return () => text('trial.feeds.memberKind')
      if (!_public.has(address)) {
        try {
          const r = await accessService.status(address)
          _public.set(address, r?.public === true)
        } catch (_) { _public.set(address, null) }
      }
      const pub = _public.get(address)
      if (pub === false) return () => text('trial.feeds.memberClosed')
      return null
    }

    const loadMembers = async (t) => {
      t.loading = true
      try {
        const steps = await stepsOf(t.itemsRef)
        const members = steps.map((s) => ({ linkId: s.link.id, address: addressOf(s), kind: s.target?.kind || '', warning: null, closed: false, opens: null }))
        const seen = new Set()
        await Promise.all(members.map(async (m, i) => {
          m.warning = await warningOf(steps[i])
          m.closed = _public.get(m.address) === false
        }))
        for (const m of members) {
          if (!m.warning && seen.has(m.address)) m.warning = () => text('trial.feeds.memberTwice')
          seen.add(m.address)
        }
        t.members = members
        t.count = members.length
        t.warned = members.filter((m) => m.warning).length
      } catch (_) {
        t.members = []
      }
      t.loading = false
    }

    const loadTemplate = async (step, activeByAddress) => {
      const sk = step.target?.skeleton
      const walk = await skeletonService.walk(sk.id)
      const t = {
        id: sk.id,
        path: sk.path,
        linkId: step.link.id,
        title: slotOf(walk, 'TITLE')?.textValue || '',
        blurb: slotOf(walk, 'BLURB')?.textValue || '',
        itemsRef: slotOf(walk, 'ITEMS')?.ref || '',
        active: activeByAddress.has(sk.path),
        activeLinkId: activeByAddress.get(sk.path) || null,
        members: [],
        count: 0,
        warned: 0,
        loading: false
      }
      return t
    }

    const readSide = async (address) => {
      if (!address) { side.value = null; return }
      const [sum, st] = await Promise.all([refService.summary(address).catch(() => null), accessService.status(address).catch(() => null)])
      side.value = {
        id: sum?.summary?.id ?? null,
        address,
        title: sum?.summary?.primary || address.split('/').pop().slice(0, 8),
        warning: st && st.public !== true ? () => text('trial.feeds.side.closed') : null
      }
    }

    const load = async () => {
      if (loading.value) return
      loading.value = true
      _public.clear()
      if (shelf.value) shelf.value.load()
      if (!templates.value.length) state.value = 'loading'
      try {
        // The set: the oldest TRIAL_FEEDS instance the acting entity owns
        // (the rule `trialFeedService` draws by).
        const head = await skeletonService.templateHead('TRIAL_FEEDS')
        const list = await skeletonService.listInstances(head.skeleton.id, { limit: 100 })
        const mine = (list.instances || []).filter((i) => i.owner_id === auth.entityId).sort((a, b) => a.id - b.id)[0]
        if (!mine) { set.value = null; templates.value = []; state.value = 'none'; loading.value = false; return }
        const walk = await skeletonService.walk(mine.id)
        set.value = { id: mine.id, path: mine.path, templatesRef: slotOf(walk, 'TEMPLATES')?.ref || '', activeRef: slotOf(walk, 'ACTIVE')?.ref || '' }
        readSide(slotOf(walk, 'OPENS_WITH')?.ref || '')
        const [tSteps, aSteps] = await Promise.all([stepsOf(set.value.templatesRef), stepsOf(set.value.activeRef)])
        const activeByAddress = new Map(aSteps.map((s) => [addressOf(s), s.link.id]))
        const next = await Promise.all(tSteps.filter((s) => s.target?.kind === 'skeleton' && s.target.skeleton).map((s) => loadTemplate(s, activeByAddress)))
        templates.value = next
        state.value = 'ready'
        // Every template's members are read at once: the head needs each
        // count and each warning before a section is opened.
        await Promise.all(templates.value.map(loadMembers))
        if (!openId.value && templates.value.length) openId.value = templates.value[0].id
      } catch (e) {
        state.value = e?.response?.status === 404 ? 'none' : 'error'
      }
      loading.value = false
    }
    onMounted(load)

    const toggle = (t) => { openId.value = openId.value === t.id ? null : t.id }

    // One write at a time; a failure reads the truth back.
    const act = async (fn, fallback, after) => {
      if (busy.value) return
      busy.value = true
      try {
        const r = await fn()
        if (r && r.success === false) throw Object.assign(new Error('refused'), { error: r.error })
        if (after) await after(r)
      } catch (e) {
        say(why(e, fallback))
        await load()
      }
      busy.value = false
    }

    const setActive = (t, on) => act(async () => {
      if (on) {
        const r = await skeletonService.addSlotMember(set.value.id, 'ACTIVE', t.path)
        t.active = true
        t.activeLinkId = r?.link?.id || null
        return r
      }
      const r = await skeletonService.removeSlotMember(set.value.id, 'ACTIVE', t.activeLinkId)
      t.active = false
      t.activeLinkId = null
      return r
    }, text('trial.feeds.failed.active'))

    const publishAll = async (refs) => {
      const r = await accessService.publish(refs)
      const bad = (r.results || []).find((x) => !x.success)
      if (bad) throw Object.assign(new Error('refused'), { error: bad.error })
    }

    const setSide = (ref_) => act(
      () => skeletonService.setSlot(set.value.id, 'OPENS_WITH', ref_),
      text('trial.feeds.failed.side'),
      async () => { sideEdit.value = false; await readSide(ref_) }
    )

    // A new feed is public (visitors read its words) and off: it is drawn
    // when its owner switches it on.
    const create = ({ title, blurb }) => act(async () => {
      const r = await skeletonService.instantiate('FEED_TEMPLATE', { TITLE: { text: title }, ...(blurb ? { BLURB: { text: blurb } } : {}) })
      if (!r.success) return r
      const walk = await skeletonService.walk(r.skeleton.id)
      await publishAll([r.skeleton.path, slotOf(walk, 'BLURB')?.ref].filter(Boolean))
      const listed_ = await skeletonService.addSlotMember(set.value.id, 'TEMPLATES', r.skeleton.path)
      return { ...listed_, made: r.skeleton.id }
    }, text('trial.feeds.failed.create'), async (r) => {
      editing.value = null
      await load()
      openId.value = r.made
    })

    // TITLE follows the skeleton's audience by itself; a new BLURB note is
    // published here.
    const reword = (t, { title, blurb }) => act(async () => {
      if (title !== t.title) await skeletonService.setSlot(t.id, 'TITLE', { text: title })
      if (blurb !== t.blurb) {
        const r = await skeletonService.setSlot(t.id, 'BLURB', { text: blurb })
        if (r.ref && blurb) await publishAll([r.ref])
      }
      t.title = title
      t.blurb = blurb
      editing.value = null
    }, text('trial.feeds.failed.words'))

    // Making a listed post public opens what it shows as well. When that is
    // more than the post, the first press says so and the second does it.
    const makePublic = (t, m) => act(async () => {
      if (!m.opens) {
        const r = await accessService.tree({ ref: m.address })
        const inside = (r.tree || []).filter((n) => n.owned && n.gated && !n.public && n.kind === 'nodes').map((n) => n.address)
        if (inside.length) {
          m.opens = inside
          m.warning = () => text('trial.feeds.memberOpens', { count: inside.length }, inside.length)
          return
        }
      }
      await publishAll([m.address, ...(m.opens || [])])
      _public.delete(m.address)
      await loadMembers(t)
    }, text('trial.feeds.failed.publish'))

    const add = (t, ref_) => act(
      () => skeletonService.addSlotMember(t.id, 'ITEMS', ref_),
      text('trial.feeds.failed.add'),
      async (r) => {
        // The first add materializes the list: its ref is on the answer.
        if (!t.itemsRef) t.itemsRef = r?.path?.path || ''
        if (!t.itemsRef) { const walk = await skeletonService.walk(t.id); t.itemsRef = slotOf(walk, 'ITEMS')?.ref || '' }
        await loadMembers(t)
      }
    )

    const remove = (t, m) => act(
      () => skeletonService.removeSlotMember(t.id, 'ITEMS', m.linkId),
      text('trial.feeds.failed.remove'),
      () => loadMembers(t)
    )

    // The whole order in one call: every live link id, once.
    const reorder = (t, next) => {
      const before = t.members
      t.members = next
      return act(
        () => skeletonService.orderSlotMembers(t.id, 'ITEMS', next.map((m) => m.linkId)),
        text('trial.feeds.failed.order'),
        null
      ).then(() => { if (state.value !== 'ready') t.members = before })
    }
    const move = (t, i, by) => {
      const j = i + by
      if (j < 0 || j >= t.members.length) return
      const next = t.members.slice()
      const [m] = next.splice(i, 1)
      next.splice(j, 0, m)
      return reorder(t, next)
    }

    const onDragStart = (t, m, ev) => {
      drag.value = { templateId: t.id, linkId: m.linkId }
      if (ev.dataTransfer) {
        ev.dataTransfer.effectAllowed = 'move'
        ev.dataTransfer.setData('text/plain', m.address)
      }
    }
    const onDragOver = (t, m) => { if (drag.value?.templateId === t.id) over.value = m.linkId }
    const onDragEnd = () => { drag.value = null; over.value = null }
    const onDrop = (t, m) => {
      const d = drag.value
      onDragEnd()
      if (!d || d.templateId !== t.id || d.linkId === m.linkId) return
      const from = t.members.findIndex((x) => x.linkId === d.linkId)
      const to = t.members.findIndex((x) => x.linkId === m.linkId)
      if (from < 0 || to < 0) return
      const next = t.members.slice()
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return reorder(t, next)
    }

    return { state, loading, busy, notice, set, templates, openId, drag, over, activeCount, editing, side, sideEdit, shelf, openTemplate, listed, load, setSide, create, reword, makePublic, toggle, setActive, add, remove, move, onDragStart, onDragOver, onDragEnd, onDrop }
  }
})
</script>

<style lang="scss" scoped>
// The board's flush cell skin, in the feed's indigo.
.feed-tpl {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  background: var(--grey-3);
  color: var(--dock-ink, var(--indigo-10));
  overflow: hidden;
}

.feed-tpl__head,
.feed-tpl__tpl-head {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 24px;
  padding: 3px 4px 3px 8px;
}

.feed-tpl__head { border-bottom: 1px solid var(--grey-5); }
.feed-tpl__mark { flex: none; color: var(--dock-ink, var(--indigo-8)); }
.feed-tpl__title { min-width: 0; overflow: hidden; text-overflow: ellipsis; font-size: 0.72em; font-weight: 600; white-space: nowrap; }
.feed-tpl__count,
.feed-tpl__n { flex: none; font-size: 0.62em; color: var(--dock-ink, var(--indigo-8)); white-space: nowrap; }
.feed-tpl__fill { flex: 1 1 auto; }
.feed-tpl__door { flex: none; }

.feed-tpl__btn {
  flex: none;
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--dock-inner-r, var(--radius-xs));
  background: transparent;
  color: var(--dock-ink, var(--indigo-8));
  cursor: pointer;

  &:hover:not(:disabled),
  &:focus-visible { border-color: var(--dock-rule-strong, var(--indigo-3)); color: var(--dock-ink, var(--indigo-10)); outline: none; }
  &:disabled { opacity: 0.35; cursor: default; }
  &--remove:hover:not(:disabled) { border-color: var(--red-4); color: var(--red-10); }
}

.feed-tpl__body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  scrollbar-width: thin;
}

.feed-tpl__quiet {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  padding: 10px;
  font-size: 0.74em;
  line-height: 1.4;
  color: var(--dock-ink, var(--indigo-8));

  .q-icon { flex: none; margin-top: 1px; }
}

.feed-tpl__notice {
  padding: 5px 8px;
  font-size: 0.72em;
  color: var(--dock-ink, var(--indigo-10));
  background: var(--dock-soft, var(--indigo-1));
  border-bottom: 1px solid var(--dock-rule-strong, var(--indigo-3));
}

.feed-tpl__side {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 26px;
  padding: 3px 4px 3px 8px;
  font-size: 0.74em;
  border-bottom: 1px solid var(--grey-5);
}

.feed-tpl__side-word { flex: none; color: var(--dock-ink, var(--indigo-8)); }
.feed-tpl__side-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.feed-tpl__side-pick { flex: 1 1 auto; min-width: 0; }

.feed-tpl__open {
  flex: none;
  height: 20px;
  padding: 0 7px;
  border: 1px solid var(--dock-rule-strong, var(--orange-8));
  border-radius: var(--dock-inner-r, 0);
  background: transparent;
  color: inherit;
  font-family: var(--font-display);
  font-size: 0.9em;
  cursor: pointer;

  &:focus-visible { outline: 1px solid var(--red-10); outline-offset: 1px; }
  &:disabled { opacity: 0.5; cursor: default; }
}

.feed-tpl__tpl {
  border-bottom: 1px solid var(--grey-5);

  &.is-off .feed-tpl__name { color: var(--grey-8); }
}

.feed-tpl__tpl-head { background: var(--dock-soft, var(--indigo-1)); }

.feed-tpl__fold {
  display: flex;
  align-items: center;
  gap: 2px;
  min-width: 0;
  padding: 0;
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;

  &:focus-visible { outline: 1px solid var(--dock-ink, var(--indigo-8)); outline-offset: 1px; }
}

.feed-tpl__name {
  min-width: 0;
  font-size: 0.76em;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.feed-tpl__warn {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 0 5px;
  border: 1px solid var(--red-4);
  border-radius: var(--radius-pill);
  font-size: 0.62em;
  color: var(--red-10);
  background: var(--red-1);
}

.feed-tpl__switch {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 18px;
  padding: 0 7px 0 3px;
  border: 1px solid var(--grey-6);
  border-radius: var(--radius-pill);
  background: var(--grey-2);
  color: var(--grey-9);
  font-family: var(--font-display);
  font-size: 0.6em;
  cursor: pointer;

  &.is-on { flex-direction: row-reverse; padding: 0 3px 0 7px; border-color: var(--dock-ink, var(--indigo-8)); background: var(--dock-ink, var(--indigo-8)); color: var(--dock-soft, var(--indigo-1)); }
  &:focus-visible { outline: 1px solid var(--dock-ink, var(--indigo-10)); outline-offset: 1px; }
  &:disabled { cursor: default; opacity: 0.7; }
}

.feed-tpl__switch-dot {
  width: 12px;
  height: 12px;
  border-radius: var(--radius-pill);
  background: var(--grey-6);

  .is-on > & { background: var(--dock-soft, var(--indigo-1)); }
}

.feed-tpl__blurb {
  margin: 0;
  padding: 3px 8px 4px 25px;
  font-size: 0.72em;
  line-height: 1.35;
  color: var(--ink-soft);
  background: var(--dock-soft, var(--indigo-1));
}

.feed-tpl__list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.feed-tpl__member {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  padding: 4px 6px 4px 2px;
  border-top: 1px solid var(--grey-4);

  &.is-dragging { opacity: 0.45; }
  // The drop mark is an inset line, so the row does not move under the pointer.
  &.is-over { box-shadow: inset 0 2px 0 var(--dock-ink, var(--indigo-8)); }
  &.is-warned { background: var(--red-1); }
}

.feed-tpl__tools {
  flex: none;
  display: grid;
  grid-template-columns: 18px 20px;
  align-items: center;
  justify-items: center;
  row-gap: 1px;
}

.feed-tpl__grip { cursor: grab; color: var(--dock-ink-mute, var(--indigo-4)); display: grid; place-items: center; &:active { cursor: grabbing; } }
.feed-tpl__pos { font-size: 0.66em; color: var(--dock-ink, var(--indigo-8)); }

.feed-tpl__mini { flex: 1 1 auto; min-width: 0; }

.feed-tpl__member-warn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 0 2px 3px;
  font-size: 0.7em;
  color: var(--red-10);
}

.feed-tpl__add { padding: 6px 8px 8px 25px; border-top: 1px solid var(--grey-4); }

@media (max-width: 600px) {
  .feed-tpl__member { flex-direction: column; }
  .feed-tpl__tools { grid-template-columns: repeat(5, 22px); }
  .feed-tpl__mini { width: 100%; }
  .feed-tpl__add,
  .feed-tpl__blurb { padding-left: 8px; }
}

@media (prefers-reduced-motion: reduce) {
  .feed-tpl * { transition: none; }
}
</style>
