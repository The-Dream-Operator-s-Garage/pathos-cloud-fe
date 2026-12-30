<!--
  THE IDENTITY WINDOW (2026-08-31, user ask) — the left drawer's
  profile/organizations features, bundled into an expandable window rising
  from the footer bar's LEFT end, exactly over the IdentityChip that opens
  it (the platform's a-window-rides-its-button doctrine, mirrored to the
  bar's other corner: the creation docks rise over their chips at the right
  half, this one rises over the identity section's seat).

  CHROME: the dock family's — the shared `--plaque-coat` sheet (NO coat of
  its own: a colorway is its lines, wells and ink, never its sheet — the
  dock-coat witness's law), the `.dock-bar` header row with a traffic
  light, a rising cast, a rounded free corner.

  ⭐ 2026-09-11 (user ask: "apply to it the same aesthetic and inner frieze
  bar as the dashboard window so they look consistent instead of the
  identity window being orange") — THE ORANGE MAP IS RETIRED. For eleven
  days this window was the one QUASAR ORANGE surface on the platform
  (orange-3 hairlines, orange-1/-2 wells, orange-10 ink, orange-8
  contrast); it now wears the FLYOUT FAMILY's chrome, the same five
  `--dock-*` values `.dock-window--dashboard` declares — `--grey-4` lines
  and wells, `--grey-5` strong edge, brown-8 / brown-4 head ink — plus the
  family's two named pieces the board also carries: the `slim` FriezeBar on
  its `--grey-9` base (`.flyout-window__frieze`) between the head and the
  body, and the two-tone BEVEL on the wells (grey-5 on the lit walls,
  brown-1 where the floor climbs back). The dials are the seam, not a
  repaint: the same one chat used to go lime and the board used to go grey,
  so the two windows the footer bar's two ends open are now one family seen
  twice. The COAT never moved — it was `--plaque-coat` before and after,
  which is why this is a colorway change and not a coat one.

  ⚠ The `--orange-*` ramp itself STAYS MINTED in _tokens.scss (§ THE
  IDENTITY WINDOW'S ORANGE MAP): nothing else reads it today, but it is a
  hand-declared family (the file never imports Quasar's palette) and
  deleting it is a separate, reversible decision from wearing it.

  CONTENT, top to bottom:
    · the PROFILE CARD — face, name, @handle (the drawer block's facts at
      window scale) + the two actions that lived with them: Profile and
      Log out.
    · the ACTING band — while wearing a mask: which org, which title, and
      the way back to yourself.
    · ORGANIZATIONS — every membership with its role title, admin state and
      the put-on-the-mask identity switch (EntityOrganizations' seam, worn
      here); the All-organizations link is the drawer item's successor.
    · DELEGATED READS (2026-10-31, docs/plans/entity-storage.md S3 /
      docs/concepts/access.md § Delegated reads) — between ORGANIZATIONS
      and BADGES, where the plan seats the Storage well: the acting seat's
      live `entity_delegation` records. GIVEN = who may read everything
      this seat may read (an alter-ego lists its root from its mint; a
      mask lists its org, LOCKED with the org's name while the policy
      mandates it) each with a revoke; RECEIVED = whose reads this seat
      holds (a root lists its alter-egos) each with a drop. SEAT-STRICT
      like the API: put on a mask and both lists change.
    · LANGUAGE — the interface's language (LanguageSwitch.vue), under the
      profile card; a guest's window has it over the form.
    · TRASH (2026-12-14) — the bins (components/trash/TrashPanel.vue):
      the private TRASH tree, the picked bin's items with their origin,
      restore / move / erase.
    · BADGES — the wardrobe: each org-given role title with a visibility
      toggle; shown badges ride the bar chip so the authority an org
      granted can be pointed at.
-->
<template>
  <transition name="dock-slide">
    <section data-obs="dock.identity"
      v-if="identity.isOpen && !identity.isMinimized"
      class="identity-dock dock-window"
      :class="{ 'is-max': identity.isMaximized }"
      :data-dock-key="'identity'"
      :style="{ zIndex: windows.zOf('identity'), ...windows.winDragStyle('identity') }"
    >
      <!-- ⭐ THE THREE LIGHTS (2026-11-03, user ask: every window a bar
           opens "contains and has implemented on itself the three traffic
           light buttons"). Red alone stood here since the window was born;
           yellow parks it as a tab on top of the identity section (the
           creation docks' minitab, NavigationBar `parkedTabs`), green fills
           the run between the rail and the footer. -->
      <header class="dock-bar">
        <div class="traffic">
          <button data-obs="dock.identity.close" type="button" class="traffic__dot traffic__dot--red"
            :title="$t('common.action.close')" @click="identity.close()">
            <q-icon name="close" />
          </button>
          <button data-obs="dock.identity.minimize" type="button" class="traffic__dot traffic__dot--yellow"
            :title="$t('identity.window.minimize')" @click="identity.minimize()">
            <q-icon name="remove" />
          </button>
          <button data-obs="dock.identity.maximize" type="button" class="traffic__dot traffic__dot--green"
            :title="identity.isMaximized ? $t('common.window.restoreSize') : $t('common.window.maximize')" @click="identity.toggleMaximize()">
            <q-icon :name="identity.isMaximized ? 'close_fullscreen' : 'open_in_full'" />
          </button>
        </div>
        <q-icon name="person" size="14px" class="dock-bar__icon" />
        <span class="dock-bar__title nasalization">{{ $t('identity.window.title') }}</span>
        <q-space />
        <span class="dock-bar__meta mono">{{ handle }}</span>
      </header>

      <!-- THE FLYOUT FAMILY'S BAND (2026-09-11) — the dashboard window's
           piece, mounted at the same station: between the head and what the
           window holds. `slim` (half height, one wave) on the family's
           `--grey-9` base through `.flyout-window__frieze`, so the motif
           inverts and the brown waves read as the light ON a dark strip —
           the one carved, one dark thing in the box, at both ends of the
           bar now. -->
      <FriezeChecker :rows="2" class="flyout-window__frieze" />

      <!-- A GUEST'S IDENTITY (2026-12-27, docs/plans/free-trial.md, thread
           T6). A hosted ghost has no profile to edit, no organizations, no
           keys and nothing to log out of: its window is who it is for now,
           one sentence on what that means, and THE AUTH FORM, the way out of
           the trial. A sign-in replaces the ghost and reloads, as it does in
           the side viewer. -->
      <div v-if="isGhost" class="identity-dock__body identity-dock__body--ghost" data-testid="identity-ghost" data-obs="identity.ghost">
        <div class="identity-dock__card">
          <EntityAvatar :entity="user" :size="40" />
          <div class="identity-dock__who">
            <span class="identity-dock__name">{{ name }}</span>
            <span class="identity-dock__handle mono">{{ $t('identity.guest.name') }}</span>
          </div>
        </div>
        <p v-if="ghostKept" class="identity-dock__ghost-note" data-testid="identity-ghost-kept">
          {{ $t('identity.guest.noteKept') }}
        </p>
        <p v-else class="identity-dock__ghost-note">
          {{ $t('identity.guest.note') }}
        </p>
        <!-- THE TRIAL'S BUDGET (free trial T5): what the visit gives and
             how much of it is used. It is read when the window opens. -->
        <BudgetMeter v-if="identity.isOpen" />
        <!-- THE FAREWELL'S PERMANENT DOOR (free trial T9): once the guest
             has made something, the bag is one press away at any time. -->
        <button
          v-if="ghostHasWork"
          type="button"
          class="identity-dock__btn identity-dock__keep"
          :title="$t('identity.guest.keepTitle')"
          data-obs="identity.ghost.keep"
          data-testid="identity-ghost-keep"
          @click="openFarewell"
        >
          <q-icon name="shopping_bag" size="13px" />
          <span>{{ $t('identity.guest.keep') }}</span>
        </button>
        <!-- KEEP THE VISIT WITH GOOGLE (free trial T12): the consent and
             its act, or the kept visit's account, copy and release. -->
        <GoogleKeep v-if="identity.isOpen" />
        <!-- A guest kept with Google brings a bag back too: it lasts, so
             it can hold what the bag restores. -->
        <div v-if="ghostKept" class="identity-dock__well" data-testid="identity-ghost-bag-well">
          <div class="identity-dock__well-head nasalization">
            <q-icon name="shopping_bag" size="13px" />
            <span>{{ $t('identity.bag.title') }}</span>
          </div>
          <PackageImport />
        </div>
        <LanguageSwitch />
        <AuthForm :head="false" class="identity-dock__ghost-form" @authenticated="onGhostAuthenticated" />
      </div>

      <div v-else class="identity-dock__body">
        <!-- ── The profile card ─────────────────────────────── -->
        <div class="identity-dock__card">
          <EntityAvatar :entity="user" :size="40" />
          <div class="identity-dock__who">
            <span class="identity-dock__name">{{ name }}</span>
            <span class="identity-dock__handle mono">{{ handle }}</span>
          </div>
          <div class="identity-dock__actions">
            <button type="button" class="identity-dock__btn" :title="$t('identity.profile.openTitle')" @click="goToProfile">
              <q-icon name="badge" size="13px" />
              <span>{{ $t('identity.profile.open') }}</span>
            </button>
            <button type="button" class="identity-dock__btn identity-dock__btn--quiet" :title="$t('identity.profile.logOut')" @click="handleLogout">
              <q-icon name="logout" size="13px" />
              <span>{{ $t('identity.profile.logOut') }}</span>
            </button>
          </div>
        </div>

        <!-- ── Acting-as — only while a mask is on ──────────── -->
        <div v-if="isAlterEgo" class="identity-dock__acting">
          <q-icon name="theater_comedy" size="15px" />
          <div class="identity-dock__acting-text">
            <span class="identity-dock__acting-line">
              <i18n-t v-if="identity.actingOrg" keypath="identity.mask.wearingIn" scope="global">
                <template #org><b>{{ identity.actingOrg.name }}</b></template>
              </i18n-t>
              <template v-else>{{ $t('identity.mask.wearing') }}</template>
            </span>
            <span v-if="identity.actingOrg?.role_title" class="identity-dock__acting-title">
              {{ identity.actingOrg.role_title }}
            </span>
          </div>
          <button type="button" class="identity-dock__btn" :disabled="switching !== null" @click="takeOffMask">
            <q-icon name="logout" size="13px" />
            <span>{{ $t('identity.mask.takeOff') }}</span>
          </button>
        </div>

        <!-- ── The interface's language (doc/ui/i18n.md) ────── -->
        <LanguageSwitch />

        <!-- ── Organizations ────────────────────────────────── -->
        <div class="identity-dock__well">
          <div class="identity-dock__well-head nasalization">
            <q-icon name="reduce_capacity" size="13px" />
            <span>{{ $t('identity.orgs.title') }}</span>
            <span v-if="identity.organizations.length" class="identity-dock__count mono">{{ identity.organizations.length }}</span>
            <button type="button" class="identity-dock__refresh" :title="$t('common.action.refresh')" @click="identity.load(true)">
              <q-icon name="refresh" size="12px" />
            </button>
          </div>

          <div v-if="identity.loading && !identity.organizations.length" class="identity-dock__empty">
            <q-spinner size="14px" />
          </div>
          <div v-else-if="!identity.organizations.length" class="identity-dock__empty">
            {{ $t('identity.orgs.empty') }}
          </div>

          <div v-for="o in identity.organizations" :key="o.member_id" class="identity-dock__org">
            <div class="identity-dock__org-head">
              <OrgLogoChip :org="{ id: o.id, name: o.name, logo: o.logo }" :size="16" :link="false" />
              <a class="identity-dock__org-name" href="#" @click.prevent="goToOrg(o)">{{ o.name }}</a>
              <span v-if="o.is_admin" class="identity-dock__admin">{{ $t('identity.orgs.admin') }}</span>
              <span v-if="o.role_title" class="identity-dock__role">{{ o.role_title }}</span>
            </div>
            <div v-if="o.mask" class="identity-dock__org-mask">
              <q-icon name="theater_comedy" size="12px" />
              <span class="identity-dock__mask-name">{{ o.mask.display_name }}</span>
              <span v-if="o.mask.acting" class="identity-dock__acting-chip">{{ $t('identity.mask.acting') }}</span>
              <button
                v-else
                type="button"
                class="identity-dock__btn identity-dock__btn--tiny"
                :disabled="switching !== null"
                @click="wearMask(o.mask)"
              >
                <q-spinner v-if="switching === o.mask.id" size="10px" />
                <q-icon v-else name="login" size="11px" />
                <span>{{ $t('identity.mask.putOn') }}</span>
              </button>
            </div>
          </div>

          <button type="button" class="identity-dock__all" @click="goToOrgs">
            {{ $t('identity.orgs.all') }}
            <q-icon name="arrow_forward" size="12px" />
          </button>
        </div>

        <!-- ── Storage — where this identity's bytes live, and who reads them ──
             THE STORAGE WELL (plan S4, 2026-11-01 — docs/concepts/storage.md
             § Who stores): the S3 Delegated reads well GROWN, not a fourth
             well (the handoff's instruction). Top: the backend line (this
             server / Google Drive + mode + the linked account), the
             inherited-from line while an identity stores where its root
             stores, the usage line (elements · segments · bytes, Drive's
             quota when linked), the org lock when ORG_STORAGE_POLICY says
             BACKEND_LOCKED, and the acts — Link Google Drive / Sync now ·
             Unlink. Below, under its own sub-head: the delegated reads
             exactly as S3 drew them. `data-testid="identity-delegations"`
             stays on the whole well (flow-delegation reads its text).
             ⭐ 2026-11-03 (allegue: "icons for popular sites next to the
             links or the buttons, in color"): what talks to Google wears
             Google's own marks (utils/brandIcons.js) — Drive on the backend
             line, Link Google Drive and open in Drive; the G on the sign-in
             line. The well-head glyph stays the font's, like every head. -->
        <div class="identity-dock__well identity-dock__well--storage" data-testid="identity-delegations">
          <div class="identity-dock__well-head nasalization">
            <q-icon :name="storage?.google?.linked ? 'cloud' : 'dns'" size="13px" />
            <span>{{ $t('identity.storage.title') }}</span>
            <span v-if="storage" class="identity-dock__count mono" data-testid="identity-storage-backend">{{ storage.google?.linked ? $t('identity.storage.headDrive', { mode: modeWord }) : $t('identity.storage.thisServer') }}</span>
            <button type="button" class="identity-dock__refresh" :title="$t('common.action.refresh')" @click="identity.loadStorage(); identity.loadDelegations()">
              <q-icon name="refresh" size="12px" />
            </button>
          </div>

          <div class="identity-dock__storage" data-testid="identity-storage">
            <div v-if="!storage" class="identity-dock__empty">{{ $t('identity.storage.loading') }}</div>
            <template v-else>
              <div class="identity-dock__storage-row">
                <q-icon :name="storage.google.linked ? BRANDS.googleDrive : 'dns'" size="18px" class="identity-dock__storage-glyph" data-testid="identity-storage-glyph" />
                <div class="identity-dock__storage-text">
                  <span class="identity-dock__storage-line" data-testid="identity-storage-line">
                    <template v-if="storage.google.linked">
                      <i18n-t keypath="identity.storage.on" scope="global"><template #place><b>Google Drive</b></template></i18n-t> · {{ modeWord }}<template v-if="storage.google.email"> · <span class="mono">{{ storage.google.email }}</span></template>
                    </template>
                    <template v-else>
                      <i18n-t keypath="identity.storage.on" scope="global"><template #place><b>{{ $t('identity.storage.thisServer') }}</b></template></i18n-t><template v-if="storage.packed"> · {{ $t('identity.storage.packed') }}</template>
                    </template>
                  </span>
                  <span v-if="storage.source === 'inherited' && storage.inherited_from" class="identity-dock__storage-meta" data-testid="identity-storage-inherited">
                    <i18n-t keypath="identity.storage.inherited" scope="global"><template #who><b>{{ whoName(storage.inherited_from) }}</b></template></i18n-t><template v-if="storage.can_link"> — {{ $t('identity.storage.inheritedLink') }}</template>
                  </span>
                  <span v-else-if="storage.google.linked && storage.google.own" class="identity-dock__storage-meta mono">
                    <template v-if="syncing">{{ $t('identity.storage.uploading') }}<template v-if="sync.total != null"> · {{ $t('identity.storage.filesDone', { done: sync.done, total: sync.total }) }}</template></template>
                    <template v-else>{{ storage.google.state === 'ok' ? $t('identity.storage.mirror') : stateWord('identity.storage.state', storage.google.state) }}<template v-if="storage.google.last_sync_at"> · {{ $t('identity.storage.synced', { when: ago(storage.google.last_sync_at) }) }}</template><template v-else> · {{ $t('identity.storage.notSynced') }}</template></template>
                    <template v-if="storage.google.folder_url"> · <a :href="storage.google.folder_url" target="_blank" rel="noopener noreferrer" class="identity-dock__storage-folder" data-testid="identity-storage-folder" :title="$t('identity.storage.openTitle')"><q-icon :name="BRANDS.googleDrive" size="11px" />{{ $t('identity.storage.open') }}</a></template>
                  </span>
                </div>
              </div>

              <!-- the pass in flight: a striped bar that moves as bytes land, and the count -->
              <div v-if="syncing" class="identity-dock__sync" data-testid="identity-storage-syncing" :title="syncTitle">
                <div class="identity-dock__bar identity-dock__bar--sync">
                  <div class="identity-dock__bar-fill identity-dock__bar-fill--sync" :class="{ 'is-indeterminate': syncPct === null }" :style="syncPct === null ? undefined : { width: syncPct + '%' }" />
                </div>
                <span class="identity-dock__sync-text mono">{{ syncText }}</span>
              </div>

              <!-- the quota line: what this tree weighs here, and on Drive when linked -->
              <div class="identity-dock__storage-usage mono" data-testid="identity-storage-usage">
                {{ $t('identity.storage.elements', { count: fmtInt(storage.usage.elements) }, storage.usage.elements) }} · {{ $t('identity.storage.segments', { count: storage.usage.segments }, storage.usage.segments) }} · {{ $t('identity.storage.here', { size: fmtBytes(storage.usage.pack_bytes) }) }}<template v-if="storage.usage.plain_files"> · {{ $t('identity.storage.plainFiles', { count: fmtInt(storage.usage.plain_files) }, storage.usage.plain_files) }}</template>
                <template v-if="storage.google.quota?.reachable"> · {{ storage.google.quota.limit ? $t('identity.storage.quotaOf', { used: fmtBytes(storage.google.quota.usage), limit: fmtBytes(storage.google.quota.limit) }) : $t('identity.storage.quota', { used: fmtBytes(storage.google.quota.usage) }) }}</template>
                <template v-else-if="storage.google.linked && storage.google.own && storage.google.quota"> · {{ $t('identity.storage.unreachable') }}</template>
              </div>
              <!-- the alter-egos that store where this seat stores (no row of their own):
                   their packs ride this seat's mirror, each in its own sub-folder (E0) -->
              <div v-if="storage.usage.inheritors?.count" class="identity-dock__storage-usage mono" data-testid="identity-storage-inheritors" :title="storage.usage.inheritors.list.map((l) => l.handle).join(' · ')">
                {{ $t('identity.storage.inheritors', { count: storage.usage.inheritors.count }, storage.usage.inheritors.count) }} · {{ $t('identity.storage.elements', { count: fmtInt(storage.usage.inheritors.elements) }, storage.usage.inheritors.elements) }} · {{ $t('identity.storage.segments', { count: storage.usage.inheritors.segments }, storage.usage.inheritors.segments) }} · {{ fmtBytes(storage.usage.inheritors.pack_bytes) }}<template v-if="storage.google.linked && storage.google.own"> — {{ $t('identity.storage.inheritorsMirrored') }}</template><template v-else> — {{ $t('identity.storage.inheritorsWithYou') }}</template>
              </div>
              <!-- THE MODE (free trial T13): mirrored, or moved to the Drive, and
                   the two-press act each way -->
              <StorageMode v-if="identity.isOpen" :storage="storage" />
              <!-- THE TIER (free trial T14): elements against the tier, the price,
                   the day's signed record, and the act of buying a plan -->
              <StorageTier v-if="identity.isOpen" />
              <!-- TAKE EVERYTHING (free trial T15): the whole root as one file -->
              <RootPackage v-if="identity.isOpen && storage.packages?.root" />
              <div v-if="quotaPct !== null" class="identity-dock__bar" :title="$t('identity.storage.quotaUsed', { percent: quotaPct })">
                <div class="identity-dock__bar-fill" :style="{ width: quotaPct + '%' }" />
              </div>

              <div v-if="storage.policy?.BACKEND_LOCKED === 'yes'" class="identity-dock__storage-lock" data-testid="identity-storage-lock">
                <q-icon name="lock" size="11px" />
                <span>{{ storage.policy.org?.name ? $t('identity.storage.lockedBy', { org: storage.policy.org.name }) : $t('identity.storage.locked') }}</span>
              </div>

              <div class="identity-dock__storage-acts">
                <button
                  v-if="!storage.google.own && storage.can_link"
                  type="button"
                  class="identity-dock__btn"
                  data-testid="identity-storage-link"
                  :disabled="storageBusy !== null"
                  :title="$t('identity.storage.linkTitle')"
                  @click="linkGoogle"
                >
                  <q-spinner v-if="storageBusy === 'link'" size="11px" />
                  <q-icon v-else :name="BRANDS.googleDrive" size="13px" />
                  <span>{{ $t('identity.storage.link') }}</span>
                </button>
                <template v-else-if="storage.google.own">
                  <button type="button" class="identity-dock__btn identity-dock__btn--tiny" data-testid="identity-storage-sync" :disabled="storageBusy !== null || syncing" :title="syncing ? $t('identity.storage.syncRunning') : $t('identity.storage.syncTitle')" @click="syncStorage">
                    <q-spinner v-if="storageBusy === 'sync' || syncing" size="10px" />
                    <q-icon v-else name="sync" size="11px" />
                    <span>{{ $t('identity.storage.sync') }}</span>
                  </button>
                  <button
                    v-if="storage.policy?.BACKEND_LOCKED !== 'yes'"
                    type="button"
                    class="identity-dock__btn identity-dock__btn--tiny identity-dock__btn--quiet"
                    data-testid="identity-storage-unlink"
                    :disabled="storageBusy !== null || syncing"
                    :title="$t('identity.storage.unlinkTitle')"
                    @click="unlinkGoogle"
                  >
                    <q-spinner v-if="storageBusy === 'unlink'" size="10px" />
                    <q-icon v-else name="link_off" size="11px" />
                    <span>{{ $t('identity.storage.unlink') }}</span>
                  </button>
                </template>
                <span v-else-if="!storage.configured" class="identity-dock__storage-meta" data-testid="identity-storage-unconfigured">{{ $t('identity.storage.unconfigured') }}</span>
              </div>

              <div v-if="storage.login?.google_linked" class="identity-dock__storage-meta" data-testid="identity-storage-login">
                <q-icon :name="BRANDS.google" size="11px" /> <i18n-t v-if="storage.login.google_email" keypath="identity.storage.signInAs" scope="global"><template #email><span class="mono">{{ storage.login.google_email }}</span></template></i18n-t><template v-else>{{ $t('identity.storage.signIn') }}</template>
              </div>

              <div class="identity-dock__hint">
                {{ $t('identity.storage.hint') }}
              </div>
            </template>
          </div>

          <!-- ── Delegated reads — who reads everything I own (S3) ──── -->
          <div class="identity-dock__deleg-head nasalization" data-testid="identity-delegations-head">
            <q-icon name="key" size="12px" />
            <span>{{ $t('identity.delegations.title') }}</span>
            <span v-if="identity.delegations.given.length" class="identity-dock__count mono">{{ identity.delegations.given.length }}</span>
          </div>

          <div class="identity-dock__deleg-sub">{{ $t('identity.delegations.given') }}</div>
          <div v-if="!identity.delegations.given.length" class="identity-dock__empty">
            {{ $t('identity.delegations.none') }}
          </div>
          <div
            v-for="d in identity.delegations.given"
            :key="'g' + d.id"
            class="identity-dock__deleg identity-dock__deleg--given"
            :class="{ 'is-mandated': !d.revocable }"
          >
            <EntityAvatar :entity="d.grantee" :size="22" />
            <div class="identity-dock__deleg-who">
              <span class="identity-dock__deleg-name">{{ whoName(d.grantee) }}</span>
              <span class="identity-dock__deleg-meta mono">
                {{ d.kinds || $t('identity.delegations.everything') }}<template v-if="d.moment?.human"> · {{ $t('identity.delegations.since', { when: momentText(d.moment.human) }) }}</template>
              </span>
            </div>
            <span
              v-if="!d.revocable"
              class="identity-dock__deleg-lock"
              :title="d.mandated_by_org?.name ? $t('identity.delegations.mandatedBy', { org: d.mandated_by_org.name }) : $t('identity.delegations.mandatedByOrg')"
            >
              <q-icon name="lock" size="11px" />
              <span>{{ d.mandated_by_org?.name || $t('identity.delegations.mandated') }}</span>
            </span>
            <button
              v-else
              type="button"
              class="identity-dock__btn identity-dock__btn--tiny identity-dock__deleg-revoke"
              :disabled="revoking !== null"
              :title="$t('identity.delegations.revokeTitle')"
              @click="revokeDelegation(d)"
            >
              <q-spinner v-if="revoking === d.id" size="10px" />
              <q-icon v-else name="key_off" size="11px" />
              <span>{{ $t('common.action.revoke') }}</span>
            </button>
          </div>

          <template v-if="identity.delegations.received.length">
            <div class="identity-dock__deleg-sub">{{ $t('identity.delegations.received') }}</div>
            <div
              v-for="d in identity.delegations.received"
              :key="'r' + d.id"
              class="identity-dock__deleg identity-dock__deleg--received"
            >
              <EntityAvatar :entity="d.grantor" :size="22" />
              <div class="identity-dock__deleg-who">
                <span class="identity-dock__deleg-name">{{ whoName(d.grantor) }}</span>
                <span class="identity-dock__deleg-meta mono">
                  {{ d.kinds || $t('identity.delegations.everything') }}<template v-if="d.moment?.human"> · {{ $t('identity.delegations.since', { when: momentText(d.moment.human) }) }}</template>
                </span>
              </div>
              <button
                type="button"
                class="identity-dock__btn identity-dock__btn--tiny identity-dock__deleg-drop"
                :disabled="revoking !== null"
                :title="$t('identity.delegations.dropTitle')"
                @click="revokeDelegation(d)"
              >
                <q-spinner v-if="revoking === d.id" size="10px" />
                <q-icon v-else name="key_off" size="11px" />
                <span>{{ $t('identity.delegations.drop') }}</span>
              </button>
            </div>
          </template>

          <div class="identity-dock__hint">
            {{ $t('identity.delegations.hint') }}
          </div>
        </div>

        <!-- ── Keys — capability secrets (2026-11-02) ─────────────
             THE KEYS WELL (docs/plans/chrome-history-extension.md Part 7),
             the Storage well's idiom: head glyph + live count + refresh,
             one row per key the acting seat and its alter-egos own (label,
             purpose glyph, scopes, last use, whose seat it acts as, the
             bound history as a door, Revoke). NEW KEY → CHROME HISTORY
             finds or mints the ROOT's "Chrome" alter-ego and mints the key
             AS it on one request — the page keeps its own seat; the token
             shows ONCE with Copy and its on-chain receipt. -->
        <div class="identity-dock__well identity-dock__well--keys" data-testid="identity-keys">
          <div class="identity-dock__well-head nasalization">
            <q-icon name="vpn_key" size="13px" />
            <span>{{ $t('identity.keys.title') }}</span>
            <span v-if="liveKeys.length" class="identity-dock__count mono" data-testid="identity-keys-count">{{ liveKeys.length }}</span>
            <button type="button" class="identity-dock__refresh" :title="$t('common.action.refresh')" @click="identity.loadKeys()">
              <q-icon name="refresh" size="12px" />
            </button>
          </div>

          <div v-if="freshKey" class="identity-dock__key-fresh" data-testid="identity-key-fresh">
            <div class="identity-dock__key-fresh-head">
              <q-icon name="new_releases" size="13px" />
              <span>{{ $t('identity.keys.copyNow') }}</span>
            </div>
            <div class="identity-dock__key-token mono" data-testid="identity-key-token">{{ freshKey.token }}</div>
            <div class="identity-dock__key-fresh-acts">
              <button type="button" class="identity-dock__btn identity-dock__btn--tiny" data-testid="identity-key-copy" @click="copyKey">
                <q-icon :name="copied ? 'check' : 'content_copy'" size="11px" />
                <span>{{ copied ? $t('common.action.copied') : $t('common.action.copy') }}</span>
              </button>
              <MicroChip kind="secrets" :id="freshKey.secret.id" :path="freshKey.secret.path" collapsed data-testid="identity-key-receipt" />
              <span class="identity-dock__deleg-meta mono">{{ freshKey.alterEgo ? $t('identity.keys.receiptAs', { name: freshKey.alterEgo.display_name }) : $t('identity.keys.receiptYou') }}</span>
              <button type="button" class="identity-dock__btn identity-dock__btn--tiny identity-dock__key-done" data-testid="identity-key-done" @click="freshKey = null">{{ $t('common.action.done') }}</button>
            </div>
            <div v-if="freshKey.purpose === 'publish'" class="identity-dock__hint" data-testid="identity-key-hint-publish">
              {{ $t('identity.keys.hintPublish') }}
            </div>
            <div v-else-if="freshKey.purpose === 'translate'" class="identity-dock__hint" data-testid="identity-key-hint-translate">
              {{ $t('identity.keys.hintTranslate') }}
            </div>
            <div v-else class="identity-dock__hint">
              {{ freshKey.alterEgo ? $t('identity.keys.hintChromeAs', { name: freshKey.alterEgo.display_name }) : $t('identity.keys.hintChromeYou') }}
            </div>
          </div>

          <div v-if="!identity.keysLoaded" class="identity-dock__empty">{{ $t('identity.keys.loading') }}</div>
          <div v-else-if="!identity.keys.length" class="identity-dock__empty">
            {{ $t('identity.keys.empty') }}
          </div>
          <div
            v-for="k in identity.keys"
            :key="k.id"
            class="identity-dock__key"
            :class="{ 'is-revoked': !!k.revoked_at }"
            data-testid="identity-key-row"
          >
            <q-icon :name="purposeGlyph(k.purpose)" size="18px" class="identity-dock__storage-glyph" />
            <div class="identity-dock__deleg-who">
              <span class="identity-dock__deleg-name">{{ k.label }}</span>
              <span class="identity-dock__deleg-meta mono">
                {{ k.scopes.join(' · ') }} · {{ k.revoked_at ? $t('identity.keys.revokedWhen', { when: ago(k.revoked_at) }) : (k.last_used_at ? $t('identity.keys.used', { when: ago(k.last_used_at) }) : $t('identity.keys.neverUsed')) }}<template v-if="k.owner?.display_name"> · {{ $t('identity.keys.as', { name: k.owner.display_name }) }}</template><template v-if="k.idle"> · {{ $t('identity.keys.idle') }}</template>
              </span>
            </div>
            <button
              v-if="k.skeleton?.id"
              type="button"
              class="identity-dock__btn identity-dock__btn--tiny"
              data-testid="identity-key-open"
              :title="$t('identity.keys.historyTitle')"
              @click="openKeyHistory(k)"
            >
              <q-icon name="history" size="11px" />
              <span>{{ $t('identity.keys.history') }}</span>
            </button>
            <button
              v-if="!k.revoked_at && k.purpose === 'chrome-history'"
              type="button"
              class="identity-dock__btn identity-dock__btn--tiny identity-dock__key-pins"
              :class="{ 'is-on': k.scopes.includes('pin') }"
              data-testid="identity-key-pins"
              :disabled="keyBusy !== null"
              :aria-pressed="k.scopes.includes('pin') ? 'true' : 'false'"
              :title="k.scopes.includes('pin') ? $t('identity.keys.pinsOnTitle') : $t('identity.keys.pinsOffTitle')"
              @click="toggleKeyPins(k)"
            >
              <q-spinner v-if="keyBusy === 'pins-' + k.id" size="10px" />
              <q-icon v-else name="push_pin" size="11px" />
              <span>{{ k.scopes.includes('pin') ? $t('identity.keys.pinsOn') : $t('identity.keys.pins') }}</span>
            </button>
            <button
              v-if="!k.revoked_at"
              type="button"
              class="identity-dock__btn identity-dock__btn--tiny"
              data-testid="identity-key-revoke"
              :disabled="keyBusy !== null"
              :title="$t('identity.keys.revokeTitle')"
              @click="revokeKey(k)"
            >
              <q-spinner v-if="keyBusy === k.id" size="10px" />
              <q-icon v-else name="key_off" size="11px" />
              <span>{{ $t('common.action.revoke') }}</span>
            </button>
          </div>

          <div class="identity-dock__storage-acts">
            <input
              v-model="newKeyLabel"
              class="identity-dock__key-label mono"
              data-typing="off"
              data-testid="identity-key-label"
              :placeholder="$t('identity.keys.labelPlaceholder')"
              maxlength="80"
            >
            <button
              type="button"
              class="identity-dock__btn"
              data-testid="identity-key-new"
              :disabled="keyBusy !== null"
              :title="$t('identity.keys.newChromeTitle')"
              @click="newChromeKey"
            >
              <q-spinner v-if="keyBusy === 'new'" size="11px" />
              <q-icon v-else :name="BRANDS.chrome" size="13px" />
              <span>{{ $t('identity.keys.newChrome') }}</span>
            </button>
            <button
              type="button"
              class="identity-dock__btn"
              data-testid="identity-key-new-publish"
              :disabled="keyBusy !== null"
              :title="$t('identity.keys.newPublishTitle')"
              @click="newPublishKey"
            >
              <q-spinner v-if="keyBusy === 'new-publish'" size="11px" />
              <q-icon v-else name="publish" size="13px" />
              <span>{{ $t('identity.keys.newPublish') }}</span>
            </button>
            <button
              v-if="identity.keyTranslate"
              type="button"
              class="identity-dock__btn"
              data-testid="identity-key-new-translate"
              :disabled="keyBusy !== null"
              :title="$t('identity.keys.newTranslateTitle')"
              @click="newTranslateKey"
            >
              <q-spinner v-if="keyBusy === 'new-translate'" size="11px" />
              <q-icon v-else name="translate" size="13px" />
              <span>{{ $t('identity.keys.newTranslate') }}</span>
            </button>
          </div>
        </div>

        <!-- the key that pays for one's own translations -->
        <AgentKeyWell v-if="identity.isOpen" />

        <!-- ── Bring back a bag (free trial T9) — a person's own login
             only: a package restores an identity under the importer. ── -->
        <div v-if="canImport" class="identity-dock__well" data-testid="identity-bag-well">
          <div class="identity-dock__well-head nasalization">
            <q-icon name="shopping_bag" size="13px" />
            <span>{{ $t('identity.bag.title') }}</span>
          </div>
          <PackageImport />
        </div>

        <!-- ── Trash — the bins (2026-12-14, service plan § 7.4) ── -->
        <TrashPanel />

        <!-- ── Badges — the wardrobe ────────────────────────── -->
        <div class="identity-dock__well">
          <div class="identity-dock__well-head nasalization">
            <q-icon name="military_tech" size="13px" />
            <span>{{ $t('identity.badges.title') }}</span>
            <span v-if="identity.badges.length" class="identity-dock__count mono">{{ identity.badges.length }}</span>
          </div>

          <div v-if="!identity.badges.length" class="identity-dock__empty">
            {{ $t('identity.badges.empty') }}
          </div>

          <div v-for="b in identity.badges" :key="b.id" class="identity-dock__badge-row">
            <span class="identity-dock__badge" :class="{ 'is-shown': b.shown }">
              <OrgLogoChip :org="b.org" :size="12" :link="false" />
              <!-- An untitled seat still names its role (2026-09-22 PM: every
                   seat is a badge now — the glyph on the chip says which). -->
              <span class="identity-dock__badge-title">{{ b.title || (b.is_admin ? $t('identity.badges.admin') : $t('identity.badges.member')) }}</span>
              <span class="identity-dock__badge-org">· {{ b.org.name }}</span>
            </span>
            <button
              type="button"
              class="identity-dock__eye"
              :class="{ 'is-on': b.shown }"
              :title="b.shown ? $t('identity.badges.hide') : $t('identity.badges.wear')"
              @click="identity.toggleBadge(b.id)"
            >
              <q-icon :name="b.shown ? 'visibility' : 'visibility_off'" size="13px" />
            </button>
          </div>

          <div v-if="identity.badges.length" class="identity-dock__hint">
            {{ $t('identity.badges.hint') }}
          </div>
        </div>
      </div>
    </section>
  </transition>
</template>

<script>
import { defineComponent, ref, computed, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useAuthStore } from 'src/stores/auth'
import { useIdentityStore } from 'src/stores/identity'
import { useWindowsStore } from 'src/stores/windows'
import { useFlyoutViewersStore } from 'src/stores/flyoutViewers'
import EntityAvatar from 'src/components/entities/EntityAvatar.vue'
import OrgLogoChip from 'src/components/organizations/OrgLogoChip.vue'
import FriezeChecker from 'src/components/layout/FriezeChecker.vue'
import PackageImport from 'src/components/trial/PackageImport.vue'
import GoogleKeep from 'src/components/trial/GoogleKeep.vue'
import BudgetMeter from 'src/components/trial/BudgetMeter.vue'
import StorageTier from 'src/components/storage/StorageTier.vue'
import StorageMode from 'src/components/storage/StorageMode.vue'
import RootPackage from 'src/components/storage/RootPackage.vue'
import { offerFarewell } from 'src/utils/farewell'
import { ghostMade } from 'src/utils/session'
import MicroChip from 'src/components/shared/MicroChip.vue'
import TrashPanel from 'src/components/trash/TrashPanel.vue'
import AuthForm from 'src/components/auth/AuthForm.vue'
import AgentKeyWell from './AgentKeyWell.vue'
import LanguageSwitch from 'src/components/identity/LanguageSwitch.vue'
import { BRANDS } from 'src/utils/brandIcons'
import { errorText, formatNumber, has, t, sizeText } from 'src/i18n'
import { momentText } from 'src/utils/time'

export default defineComponent({
  name: 'IdentityDock',
  components: { EntityAvatar, OrgLogoChip, FriezeChecker, MicroChip, TrashPanel, AuthForm, LanguageSwitch, AgentKeyWell, PackageImport, BudgetMeter, GoogleKeep, StorageTier, StorageMode, RootPackage },
  setup () {
    const $q = useQuasar()
    const router = useRouter()
    const auth = useAuthStore()
    const identity = useIdentityStore()
    const windows = useWindowsStore()
    const flyouts = useFlyoutViewersStore()
    const switching = ref(null)
    const revoking = ref(null)

    const storageBusy = ref(null)

    const user = computed(() => auth.user)
    const isAlterEgo = computed(() => auth.isActingAsAlterEgo)
    // The free trial's hosted ghost: the window is the way in (see template).
    const isGhost = computed(() => auth.isGhost)
    // Read when the window opens: a ghost's first post lights the door.
    const ghostHasWork = computed(() => identity.isOpen && auth.isGhost && ghostMade())
    // Import is a person's own login: not a ghost, not while a mask is on.
    const canImport = computed(() => !auth.isGhost && !auth.isActingAsAlterEgo)
    // A guest kept with Google (free trial T12): it stays, and it imports.
    const ghostKept = computed(() => auth.isGhost && !!auth.user?.google)
    const openFarewell = () => offerFarewell('chip')
    const onGhostAuthenticated = () => { window.location.reload() }
    // The guest's own form sits under `v-if="isGhost"`: a sign-in flips the
    // store, the form is unmounted before its `authenticated` is heard, and
    // the shell would go on as it booted (a ghost's). The reload hangs on
    // the session itself, so it happens whoever took the sign-in.
    watch(() => auth.isGhost, (now, was) => { if (was && !now) window.location.reload() })
    // STORAGE (S4): the well reads the store's facts; the acts below move
    // them on the server's word.
    const storage = computed(() => identity.storage)
    const quotaPct = computed(() => {
      const q = storage.value?.google?.quota
      if (!q || !q.reachable || !q.limit || q.usage == null) return null
      return Math.min(100, Math.round((q.usage / q.limit) * 1000) / 10)
    })
    // THE PASS IN FLIGHT (2026-11-02): `storage.google.sync` is the mirror as
    // it runs (done/total files, bytes, the current name) or null. While it
    // is there the well re-reads the facts every 2 s and draws the bar; when
    // it leaves, the row's state says how the pass ended. The first real pass
    // took 5m39s and outlived the proxy — the button's request is not the
    // truth of a sync, the row is.
    const sync = computed(() => storage.value?.google?.sync || null)
    const syncing = computed(() => !!sync.value)
    const syncPct = computed(() => {
      const s = sync.value
      if (!s) return null
      if (s.bytes_total) return Math.min(100, Math.round((s.bytes_done / s.bytes_total) * 1000) / 10)
      if (s.total) return Math.min(100, Math.round((s.done / s.total) * 1000) / 10)
      return null
    })
    // The server's word for a state or a mode; one it does not know is shown as sent.
    const stateWord = (group, word) => (has(`${group}.${word}`) ? t(`${group}.${word}`) : String(word || '').replace(/_/g, ' '))
    const modeWord = computed(() => stateWord('identity.storage.modes', storage.value?.mode))
    const syncText = computed(() => {
      const s = sync.value
      if (!s) return ''
      if (s.total == null) return t('identity.sync.listing')
      const facts = [t('identity.sync.uploading'), t('identity.storage.filesDone', { done: s.done, total: s.total })]
      if (s.bytes_total) facts.push(t('identity.sync.bytesDone', { done: fmtBytes(s.bytes_done), total: fmtBytes(s.bytes_total) }))
      if (s.current) facts.push(s.current)
      return facts.join(' · ')
    })
    const syncTitle = computed(() => (sync.value?.started_at ? t('identity.sync.runningSince', { when: ago(sync.value.started_at) }) : t('identity.sync.running')))
    let syncTimer = null
    const stopFollowing = () => { if (syncTimer) clearInterval(syncTimer); syncTimer = null }
    watch(syncing, (now, before) => {
      if (now && !syncTimer) syncTimer = setInterval(() => identity.loadStorage(), 2000)
      if (!now) {
        stopFollowing()
        if (before) {
          const st = storage.value?.google?.state
          if (st === 'ok') $q.notify({ type: 'positive', message: t('identity.sync.ok'), icon: 'cloud_done' })
          else if (st) $q.notify({ type: 'negative', message: t('identity.sync.ended', { state: stateWord('identity.sync.state', st) }) })
        }
      }
    }, { immediate: true })
    onBeforeUnmount(stopFollowing)
    const fmtInt = (n) => formatNumber(n)
    const fmtBytes = (n) => {
      const b = Number(n) || 0
      if (b < 1024) return sizeText(b, 0, 'B')
      if (b < 1024 * 1024) return sizeText(b / 1024, 1, 'KB')
      if (b < 1024 * 1024 * 1024) return sizeText(b / 1024 / 1024, 1, 'MB')
      return sizeText(b / 1024 / 1024 / 1024, 2, 'GB')
    }
    const ago = (iso) => {
      const ms = Date.now() - new Date(iso).getTime()
      if (!Number.isFinite(ms) || ms < 0) return t('common.time.justNow')
      const m = Math.round(ms / 60000)
      if (m < 1) return t('common.time.justNow')
      if (m < 60) return t('identity.time.minutesAgo', { count: m }, m)
      const h = Math.round(m / 60)
      if (h < 48) return t('identity.time.hoursAgo', { count: h }, h)
      const d = Math.round(h / 24)
      return t('identity.time.daysAgo', { count: d }, d)
    }
    const name = computed(() =>
      auth.user?.display_name || auth.user?.username || (auth.isGhost ? t('identity.guest.name') : t('entities.numbered', { id: auth.user?.id })))
    const handle = computed(() =>
      auth.user?.username ? `@${auth.user.username}` : (auth.isGhost ? t('identity.guest.name') : t('entities.numbered', { id: auth.user?.id })))

    // Navigations close the window first so the destination lands in full
    // view — the same row-activate-parks bargain the side widgets strike.
    // PROFILE opens the entity WINDOW since 2026-09-11 (user ask: the
    // entity flyout "whenever we click on an entity … from the entity
    // window"): the one entity door on the platform that was a
    // programmatic push rather than a link, hand-wired to the same store
    // the link door feeds — seeded with the user the chip already draws,
    // so the window opens lettered.
    const goToProfile = () => {
      const u = auth.user
      identity.close()
      if (u?.id) flyouts.spawnEntity({ id: u.id, username: u.username, display_name: u.display_name, photo: u.photo })
    }
    const goToOrg = (o) => {
      identity.close()
      router.push('/organizations/' + o.id)
    }
    const goToOrgs = () => {
      identity.close()
      router.push('/organizations')
    }

    // Logout followed the section out of the drawer: an action belongs with
    // the identity it ends. No route push after it (2026-11-08): the store
    // reloads the app onto /auth itself (utils/leaveToAuth.js).
    const handleLogout = () => {
      identity.close()
      auth.logout()
    }

    // The put-on-the-mask switch — EntityOrganizations' seam, worn here.
    // A switch re-issues the JWT; the store reload moves the acting flag.
    const wearMask = async (mask) => {
      switching.value = mask.id
      try {
        await auth.switchIdentity(mask.id)
        $q.notify({ type: 'positive', message: t('identity.mask.nowActing', { name: mask.display_name }), icon: 'theater_comedy' })
        await identity.load(true)
      } catch (e) {
        $q.notify({ type: 'negative', message: errorText(e, { area: 'identity', fallback: t('identity.mask.switchFailed') }) })
      } finally { switching.value = null }
    }

    const takeOffMask = async () => {
      switching.value = 'root'
      try {
        await auth.switchIdentity(auth.rootEntityId)
        $q.notify({ type: 'positive', message: t('identity.mask.backToYourself'), icon: 'person' })
        await identity.load(true)
      } catch (e) {
        $q.notify({ type: 'negative', message: errorText(e, { area: 'identity', fallback: t('identity.mask.switchFailed') }) })
      } finally { switching.value = null }
    }

    // THE GOOGLE LINK (S4): the consent page is a navigation away — the
    // dance returns to /#/feed?gticket=…, which MainLayout redeems and then
    // reopens this window on the new facts.
    const linkGoogle = async () => {
      storageBusy.value = 'link'
      try {
        const r = await identity.linkGoogle()
        if (!r.success) $q.notify({ type: 'negative', message: errorText(r.error, { area: 'identity', fallback: t('identity.storage.linkFailed') }) })
      } catch (e) {
        $q.notify({ type: 'negative', message: errorText(e, { area: 'identity', fallback: t('identity.storage.linkFailed') }) })
      } finally { storageBusy.value = null }
    }
    const unlinkGoogle = async () => {
      storageBusy.value = 'unlink'
      try {
        const r = await identity.unlinkGoogle()
        if (r.success) $q.notify({ type: 'positive', message: t('identity.storage.unlinked'), icon: 'link_off' })
        else $q.notify({ type: 'negative', message: errorText(r.error, { area: 'identity', fallback: t('identity.storage.unlinkFailed') }) })
      } catch (e) {
        $q.notify({ type: 'negative', message: errorText(e, { area: 'identity', fallback: t('identity.storage.unlinkFailed') }) })
      } finally { storageBusy.value = null }
    }
    const syncStorage = async () => {
      storageBusy.value = 'sync'
      try {
        const r = await identity.syncStorage()
        if (r.success && r.accepted) $q.notify({ type: 'info', message: t('identity.sync.accepted'), icon: 'sync' })
        else if (r.success) $q.notify({ type: 'positive', message: t(r.failed?.length ? 'identity.sync.doneFailed' : 'identity.sync.done', { uploaded: r.uploaded, updated: r.updated, unchanged: r.unchanged, failed: r.failed?.length }), icon: 'sync' })
        else $q.notify({ type: 'negative', message: errorText(r.error, { area: 'identity', fallback: t('identity.sync.failed') }) })
      } catch (e) {
        $q.notify({ type: 'negative', message: errorText(e, { area: 'identity', fallback: t('identity.sync.failed') }) })
      } finally { storageBusy.value = null }
    }

    // DELEGATED READS (S3): the row leaves on the server's word; a mandated
    // record answers 403 code 40330 and the window says whose rule it is.
    const whoName = (c) => c?.display_name || c?.username || t('entities.numbered', { id: c?.id ?? '?' })
    const revokeDelegation = async (d) => {
      revoking.value = d.id
      try {
        const r = await identity.revokeDelegation(d.id)
        if (r.success) $q.notify({ type: 'positive', message: t('identity.delegations.revoked'), icon: 'key_off' })
        else $q.notify({ type: 'negative', message: errorText(r.error, { area: 'identity', fallback: t('identity.delegations.revokeFailed') }) })
      } catch (e) {
        $q.notify({ type: 'negative', message: errorText(e, { area: 'identity', fallback: t('identity.delegations.revokeFailed') }) })
      } finally { revoking.value = null }
    }

    // KEYS (2026-11-02): live = not revoked; the token is shown once and
    // dropped from memory on Done (it is never stored anywhere else).
    const keyBusy = ref(null)
    const newKeyLabel = ref('')
    const freshKey = ref(null)
    const copied = ref(false)
    const liveKeys = computed(() => identity.keys.filter((k) => !k.revoked_at))
    // a key's purpose, said by the mark of what it serves (Chrome's own, in colour)
    const purposeGlyph = (p) => (p === 'chrome-history' ? BRANDS.chrome : p === 'publish' ? 'publish' : p === 'translate' ? 'translate' : 'vpn_key')
    const newChromeKey = async () => {
      keyBusy.value = 'new'
      try {
        const label = newKeyLabel.value.trim() || 'Chrome · this computer' // i18n-ok (saved)
        const r = await identity.newChromeKey({ label })
        if (r.success && r.token) {
          freshKey.value = { token: r.token, secret: r.secret, alterEgo: r.alterEgo, purpose: 'chrome-history' }
          copied.value = false
          newKeyLabel.value = ''
          if (r.created) $q.notify({ type: 'info', message: t('identity.keys.chromeMinted'), icon: 'travel_explore' })
        } else $q.notify({ type: 'negative', message: errorText(r.error, { area: 'identity', fallback: t('identity.keys.mintFailed') }) })
      } catch (e) {
        $q.notify({ type: 'negative', message: errorText(e, { area: 'identity', fallback: t('identity.keys.mintFailed') }) })
      } finally { keyBusy.value = null }
    }
    // a key of the current seat, no alter-ego: for an app that publishes, or
    // for another install that orders translations
    const newSeatKey = async (purpose, fallback, mint) => {
      keyBusy.value = `new-${purpose}`
      try {
        const label = newKeyLabel.value.trim() || fallback
        const r = await mint({ label })
        if (r.success && r.token) {
          freshKey.value = { token: r.token, secret: r.secret, alterEgo: null, purpose }
          copied.value = false
          newKeyLabel.value = ''
        } else $q.notify({ type: 'negative', message: errorText(r.error, { area: 'identity', fallback: t('identity.keys.mintFailed') }) })
      } catch (e) {
        $q.notify({ type: 'negative', message: errorText(e, { area: 'identity', fallback: t('identity.keys.mintFailed') }) })
      } finally { keyBusy.value = null }
    }
    const newPublishKey = () => newSeatKey('publish', 'App publish', identity.newPublishKey) // i18n-ok (saved)
    const newTranslateKey = () => newSeatKey('translate', 'Translate', identity.newTranslateKey) // i18n-ok (saved)
    const copyKey = async () => {
      try { await navigator.clipboard.writeText(freshKey.value.token); copied.value = true } catch (_) { copied.value = false }
    }
    const revokeKey = async (k) => {
      keyBusy.value = k.id
      try {
        const r = await identity.revokeKey(k.id)
        if (r.success) $q.notify({ type: 'positive', message: t('identity.keys.revoked', { label: k.label }), icon: 'key_off' })
        else $q.notify({ type: 'negative', message: errorText(r.error, { area: 'identity', fallback: t('identity.delegations.revokeFailed') }) })
      } catch (e) {
        $q.notify({ type: 'negative', message: errorText(e, { area: 'identity', fallback: t('identity.delegations.revokeFailed') }) })
      } finally { keyBusy.value = null }
    }
    const toggleKeyPins = async (k) => {
      const on = !k.scopes.includes('pin')
      keyBusy.value = 'pins-' + k.id
      try {
        const r = await identity.setKeyPins(k.id, on)
        if (r.success) $q.notify({ type: 'positive', message: t(on ? 'identity.keys.canPin' : 'identity.keys.noLongerPins', { label: k.label }), icon: 'push_pin' })
        else $q.notify({ type: 'negative', message: errorText(r.error, { area: 'identity', fallback: t('identity.keys.changeFailed') }) })
      } catch (e) {
        $q.notify({ type: 'negative', message: errorText(e, { area: 'identity', fallback: t('identity.keys.changeFailed') }) })
      } finally { keyBusy.value = null }
    }
    // The door: the key's CHROME_HISTORY instance in a window (its grid
    // draws the visits lane — ChromeHistoryLane). The root opens it through
    // the alter-ego's delegation, no mask worn.
    const openKeyHistory = (k) => { flyouts.spawnRef(k.skeleton.path || String(k.skeleton.id), { flyout: true }) }

    return {
      momentText,
      stateWord,
      modeWord,
      identity,
      windows,
      switching,
      revoking,
      keyBusy,
      newKeyLabel,
      freshKey,
      copied,
      liveKeys,
      purposeGlyph,
      BRANDS,
      newChromeKey,
      newPublishKey,
      newTranslateKey,
      copyKey,
      revokeKey,
      toggleKeyPins,
      openKeyHistory,
      storageBusy,
      sync,
      syncing,
      syncPct,
      syncText,
      syncTitle,
      storage,
      quotaPct,
      fmtInt,
      fmtBytes,
      ago,
      linkGoogle,
      unlinkGoogle,
      syncStorage,
      whoName,
      revokeDelegation,
      user,
      isAlterEgo,
      isGhost,
      ghostHasWork,
      canImport,
      ghostKept,
      openFarewell,
      onGhostAuthenticated,
      name,
      handle,
      goToProfile,
      goToOrg,
      goToOrgs,
      handleLogout,
      wearMask,
      takeOffMask
    }
  }
})
</script>

<style lang="scss" scoped>
// The window's own geometry: rising from the identity section's seat at the
// bar's LEFT end (the .dock-window base supplies position: fixed + the flex
// column). Bottom welded to the bar, left flush at the screen edge — so the
// one free corner is the top-RIGHT, which takes the dock radius; casts rise
// and reach RIGHT (the stack panel's mirrored-at-this-corner pair). The
// shared coat, the FLYOUT FAMILY's lines.
.identity-dock {
  // ⭐ THE COLORWAY (2026-09-11, user ask: "the same aesthetic … as the
  // dashboard window … instead of the identity window being orange") — the
  // five values `.dock-window--dashboard` declares, restated here rather than
  // shared through that class because that class is also a GEOMETRY (right-
  // edge join, edit mode, the maximize footprint) and this window rises at
  // the opposite corner. The dials are the house seam for exactly this: chat
  // went lime through them, the board went grey, the post window blue-grey —
  // a window in another colorway is a handful of properties on its root and
  // nothing else.
  // ⚠ `--dock-coat` IS NOT AMONG THEM and must not be added: the sheet comes
  // from `--plaque-coat` below (`background`), and `fsck --static`'s
  // `dock-coat` witness fails on an unsanctioned second declaration. A
  // colorway is its lines, wells and ink — never its sheet.
  --dock-well: var(--grey-4);
  --dock-rule: var(--grey-4);
  --dock-rule-strong: var(--grey-5);
  --dock-ink: var(--brown-8);
  --dock-ink-mute: var(--brown-4);

  left: 0;
  right: auto;
  bottom: var(--nav-footer-h);
  width: min(420px, 100vw);
  height: auto;
  max-height: calc(100vh - var(--top-chrome-h, var(--media-tabs-h, 0px)) - var(--nav-footer-h) - 14px);
  // ⭐ THE VEIL (2026-09-22 PM4, user ask: the labels window's "red veil over
  // the cream color" applied here) — `--identity-coat`: the same light-cream
  // sheet the bar and the docks wear, under the ENTITY family's pale
  // (blue-grey-1) at 40% instead of the bar's grey-3 — the creation docks'
  // recipe (`--labels-coat`, `--maker-coat`…) in this window's family. A
  // layer list, legal only in `background`; the sheet underneath is still
  // `--light-cream`, so "colorway is lines/wells/ink, never the sheet"
  // holds — the veil is a wash on the sheet, not another sheet. (Was
  // `--plaque-coat`, the bar's own list, 2026-09-11 → this pass.)
  background: var(--plaque-coat); // ⭐ 2026-10-12: the dashboard's sheet (was `--identity-coat`)
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  border: 1px solid var(--dock-rule-strong);
  border-left: none;
  border-bottom: none;
  border-top-left-radius: 0;
  border-top-right-radius: var(--radius-md);
  // ⭐ the head-bar drag (2026-10-12, utils/dockDrag.js; sideways only 10-31)
  translate: var(--win-dx, 0px) 0;
  box-shadow:
    0 -10px 40px rgba(var(--ink-rgb-deep), 0.18),
    5px 0 12px rgba(var(--ink-rgb-deep), 0.16);
}

// GREEN (2026-11-03): the whole height from the rail to the bar, the seat's
// width kept — the creation docks' maximize is a width, this window's
// natural growth is up. Square at its free corner, no drag offset.
.identity-dock.is-max {
  top: var(--top-chrome-h, var(--media-tabs-h, 0px));
  max-height: none;
  border-top-right-radius: 0;
  translate: none;
}

// ⭐ THE PHONE WINDOW (2026-11-03) — the footprint every bar-born window
// shares on a phone (_components.scss § THE PHONE WINDOW): the feed's span,
// 90% of the run between the bars, standing on the footer; green = that
// whole run, edge to edge, square. Restated HERE because this file's scoped
// `.identity-dock` outranks the global rule.
@media (max-width: 600px) {
  .identity-dock {
    left: 0;
    right: var(--phone-win-r);
    width: auto;
    top: auto;
    height: var(--phone-win-h);
    max-height: none;
    translate: none;
    border-right: 1px solid var(--dock-rule-strong);
    border-top-right-radius: var(--radius-md);
  }
  .identity-dock.is-max {
    right: 0;
    top: var(--top-chrome-h, var(--media-tabs-h, 0px));
    height: auto;
    border-right: none;
    border-top-right-radius: 0;
  }
}

// The header row on the shared coat, ruled and inked in the family's dials —
// `--dock-rule` under it, `--dock-ink` on the glyph and title, `--dock-ink-mute`
// on the meta. The same three the board's head wears at the bar's other end.
// ⭐ THE HEAD IS THE BODY'S COAT (2026-09-22 PM4d, user ask: "paint the
// header with the same color as the body of the window"; PM4c had it
// blue-grey-9 for one commit): `--identity-head` = `--identity-coat`, the
// veil over the cream — one material from the head to the floor — with the
// entity family's INK on the glyph and title and its ACCENT on the meta so
// the words read on the light coat and tie to the slate frieze under them.
// The rule under the head is the FRIEZE's floor (-10), so head → frieze
// reads as a light band then a dark one cut into it. The board's three head
// dials (`--dock-rule` / `--dock-ink` / `--dock-ink-mute`) still dress the
// BODY — the wells' rules and the section titles.
// ⭐ THE DASHBOARD'S HEAD AND FRIEZE (2026-10-12, user ask: "recolor the
// author and chat windows under the same color pallette as the general
// dashboard window"): the head on the window's own plaque with the
// `--grey-4` underline, the brown dial inks; the slim frieze back on
// `.flyout-window__frieze`'s `--grey-9` plate with FriezeBar's default
// waves. The blue-grey `--identity-head*` / `--identity-frieze*` recipe of
// 2026-09-22 PM4c/d is in git (the tokens stay minted, unworn here).
.identity-dock .dock-bar {
  background: var(--plaque-coat);
  border-bottom: 1px solid var(--dock-rule);
}

.identity-dock .dock-bar__icon,
.identity-dock .dock-bar__title { color: var(--dock-ink); }
.identity-dock .dock-bar__meta { color: var(--dock-ink-mute); text-transform: none; }

.identity-dock__body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;

  &::-webkit-scrollbar       { width: 5px; }
  &::-webkit-scrollbar-track { background: transparent; }
  &::-webkit-scrollbar-thumb { background: var(--dock-rule); border-radius: 999px; }
}

// ── The profile card ─────────────────────────────────────────
.identity-dock__card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background: var(--paper-card, #fff);
  border: 1px solid var(--dock-rule);
  border-radius: var(--radius-md);
}

// The guest's window (free trial T6): the card, one sentence, the form.
.identity-dock__ghost-note {
  margin: 0;
  padding: 0 2px;
  color: var(--dock-ink);
  font-size: 0.8em;
  line-height: 1.45;
}

.identity-dock__ghost-form {
  border: 1px solid var(--dock-rule);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.identity-dock__who {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  min-width: 0;
  flex: 1 1 auto;
}

.identity-dock__name {
  font-size: 0.92em;
  font-weight: 700;
  color: var(--ink-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.identity-dock__handle {
  font-size: 0.72em;
  color: rgba(66, 66, 66, 0.62);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.identity-dock__actions {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 0 0 auto;
}

// The window's one button skin: a pale face (`--grey-2`, a step above the
// coat rather than the sunk `--dock-well` a floor takes), the family's strong
// rim and its ink; the quiet variant mutes further still (logout is an
// action, not a destination — the drawer's own register for it, and the one
// place in this window that was already grey while the rest was orange).
.identity-dock__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 3px 9px;
  border: 1px solid var(--dock-rule-strong);
  border-radius: var(--radius-sm, 6px);
  background: var(--grey-2);
  color: var(--dock-ink);
  font-size: 0.7em;
  font-weight: 700;
  letter-spacing: 0.03em;
  cursor: pointer;
  white-space: nowrap;

  &:hover:not(:disabled) { background: var(--grey-3); }
  &:disabled { opacity: 0.5; cursor: default; }

  &--quiet {
    border-color: rgba(66, 66, 66, 0.25);
    background: transparent;
    color: rgba(66, 66, 66, 0.72);
    &:hover:not(:disabled) { background: rgba(66, 66, 66, 0.06); color: var(--grey-9); }
  }

  &--tiny {
    padding: 1px 7px;
    font-size: 0.64em;
  }
}

// ── Acting-as band ───────────────────────────────────────────
.identity-dock__acting {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  background: var(--grey-3);
  border: 1px solid var(--dock-rule-strong);
  border-radius: var(--radius-md);
  color: var(--dock-ink);

  .q-icon { color: var(--dock-ink); }
}

.identity-dock__acting-text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  min-width: 0;
  flex: 1 1 auto;
}

.identity-dock__acting-line { font-size: 0.76em; }
.identity-dock__acting-title { font-size: 0.68em; font-style: italic; opacity: 0.85; }

// ── Wells: organizations + badges ────────────────────────────
// ⭐ 2026-09-11 — THE DASHBOARD WINDOW'S WELL, not a tinted box. The board's
// `.flyout-window__well` recipe stated at this window's scale: `--dock-well`
// sunk one step under the coat so it is a floor CUT INTO the box rather than
// a region drawn on it, and the two-tone BEVEL that draws the cut —
// `--grey-5` on the top and left (the two walls a top-left light cannot
// reach), `--brown-1` on the bottom and right (lighter, where the floor
// climbs back to the plaque). The lit pair is warm on purpose: brown-1 is the
// side widgets' plaque coat at this plaque's own lightness, so the lip
// changes HUE and nothing else. Not the class itself — that one is `flex: 1`
// and margin-bounded for a single full-height well; these two are stacked
// blocks in a scrolling body.
.identity-dock__well {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  background: var(--dock-well);
  border: 1px solid var(--brown-1);
  border-top-color: var(--dock-rule-strong);
  border-left-color: var(--dock-rule-strong);
  border-radius: var(--radius-md);
}

.identity-dock__well-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.62em;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--dock-ink);
  .q-icon { color: var(--grey-7); }
}

.identity-dock__count {
  font-size: 0.9em;
  padding: 0 6px;
  border: 1px solid var(--dock-rule-strong);
  border-radius: 8px;
}

.identity-dock__refresh {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  border: none;
  background: none;
  color: var(--grey-7);
  cursor: pointer;
  padding: 2px;
  &:hover { color: var(--dock-ink); }
}

.identity-dock__empty {
  font-size: 0.72em;
  font-style: italic;
  color: rgba(66, 66, 66, 0.55);
  padding: 2px 2px 4px;
}

// One org row: head line (mark · name · admin · title), mask line below.
.identity-dock__org {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 7px 8px;
  background: var(--paper-card, #fff);
  border: 1px solid var(--dock-rule);
  border-radius: var(--radius-sm, 6px);
}

.identity-dock__org-head {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.identity-dock__org-name {
  font-size: 0.8em;
  font-weight: 700;
  color: var(--ink-1);
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  &:hover { color: var(--grey-7); }
}

.identity-dock__admin {
  font-size: 0.56em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 1px 6px;
  border-radius: 7px;
  border: 1px solid var(--grey-7);
  color: var(--grey-7);
  flex: 0 0 auto;
}

.identity-dock__role {
  margin-left: auto;
  font-size: 0.66em;
  font-style: italic;
  color: var(--dock-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 0 1 auto;
}

.identity-dock__org-mask {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-top: 4px;
  border-top: 1px dashed var(--dock-rule);
  font-size: 0.72em;
  color: rgba(66, 66, 66, 0.8);
  .q-icon { color: var(--grey-7); }
}

.identity-dock__mask-name {
  min-width: 0;
  flex: 1 1 auto;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.identity-dock__acting-chip {
  font-size: 0.62em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 1px 7px;
  border-radius: 8px;
  background: var(--grey-7);
  color: #fff;
}

.identity-dock__all {
  align-self: flex-end;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  border: none;
  background: none;
  padding: 2px 2px 0;
  font-size: 0.7em;
  font-weight: 700;
  color: var(--grey-7);
  cursor: pointer;
  &:hover { color: var(--dock-ink); }
}

// ── The Storage block (S4, 2026-11-01) ───────────────────────
// The well's top: one card in the org row's register (backend glyph ·
// the line · the meta), the mono usage line, a 4px quota bar when Drive
// answers, the org lock pill, the acts. Then the delegations' own sub-head.
.identity-dock__storage {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.identity-dock__storage-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 6px 8px;
  background: var(--paper-card, #fff);
  border: 1px solid var(--dock-rule);
  border-radius: var(--radius-sm, 6px);
}

.identity-dock__storage-glyph { color: var(--grey-7); flex: 0 0 auto; }

.identity-dock__storage-text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  min-width: 0;
  flex: 1 1 auto;
}

.identity-dock__storage-line {
  font-size: 0.76em;
  color: var(--ink-1);
  b { font-weight: 700; }
  .mono { font-size: 0.9em; }
}

.identity-dock__storage-meta {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.62em;
  color: rgba(66, 66, 66, 0.62);
  line-height: 1.4;
  min-width: 0;
  b { font-weight: 700; }
}

.identity-dock__storage-usage {
  font-size: 0.6em;
  color: rgba(66, 66, 66, 0.7);
  padding: 0 2px;
  line-height: 1.4;
}

.identity-dock__bar {
  height: 4px;
  margin: 0 2px;
  border-radius: 2px;
  background: var(--grey-3);
  overflow: hidden;
}
.identity-dock__bar-fill {
  height: 100%;
  background: var(--dock-rule-strong);
  border-radius: 2px;
}
/* the pass in flight: stripes that march while the fill grows (bytes landed) */
.identity-dock__sync {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin: 2px 0 4px;
}
.identity-dock__bar--sync {
  position: relative;
  height: 5px;
  /* the TRACK marches too, faintly, so a pass reads as alive while a big
     file is still in flight and the fill has not moved */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image: linear-gradient(135deg, rgba(66, 66, 66, 0.14) 25%, transparent 25%, transparent 50%, rgba(66, 66, 66, 0.14) 50%, rgba(66, 66, 66, 0.14) 75%, transparent 75%, transparent);
    background-size: 14px 14px;
    animation: identity-sync-stripes 0.8s linear infinite;
  }
}
.identity-dock__bar-fill--sync { position: relative; z-index: 1; }
.identity-dock__bar-fill--sync {
  min-width: 6px;
  background-color: var(--dock-rule-strong);
  background-image: linear-gradient(135deg, rgba(255, 255, 255, 0.4) 25%, transparent 25%, transparent 50%, rgba(255, 255, 255, 0.4) 50%, rgba(255, 255, 255, 0.4) 75%, transparent 75%, transparent);
  background-size: 14px 14px;
  animation: identity-sync-stripes 0.8s linear infinite;
  transition: width 0.6s ease;
}
.identity-dock__bar-fill--sync.is-indeterminate {
  width: 30%;
  animation: identity-sync-stripes 0.8s linear infinite, identity-sync-slide 1.4s ease-in-out infinite alternate;
}
.identity-dock__sync-text {
  font-size: 0.62em;
  color: rgba(66, 66, 66, 0.62);
  padding: 0 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.identity-dock__storage-folder {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: inherit;
  text-decoration: none;
  border-bottom: 1px dotted currentColor;
  &:hover { border-bottom-style: solid; color: var(--dock-ink); }
}
@keyframes identity-sync-stripes { from { background-position: 0 0; } to { background-position: 14px 0; } }
@keyframes identity-sync-slide { from { margin-left: 0; } to { margin-left: 70%; } }
@media (prefers-reduced-motion: reduce) {
  .identity-dock__bar-fill--sync, .identity-dock__bar-fill--sync.is-indeterminate, .identity-dock__bar--sync::after { animation: none; }
}

.identity-dock__storage-lock {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  align-self: flex-start;
  padding: 1px 8px;
  border: 1px solid var(--grey-7);
  border-radius: 8px;
  font-size: 0.6em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--grey-7);
}

.identity-dock__storage-acts {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
}

.identity-dock__deleg-head {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  padding-top: 6px;
  border-top: 1px dashed var(--dock-rule);
  font-size: 0.6em;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--dock-ink);
  .q-icon { color: var(--grey-7); }
}

// ── Delegation rows (S3, 2026-10-31) ─────────────────────────
// The org row's card at a smaller scale: face · name + meta · the act at
// the end (revoke / drop), or the LOCK pill naming the org whose policy
// mandates the record. Received rows sit on the well floor with a dashed
// top rule, the org-mask line's register: held, not given.
.identity-dock__deleg-sub {
  font-size: 0.62em;
  font-style: italic;
  color: rgba(66, 66, 66, 0.62);
  padding: 2px 2px 0;
}

.identity-dock__deleg {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 5px 8px;
  background: var(--paper-card, #fff);
  border: 1px solid var(--dock-rule);
  border-radius: var(--radius-sm, 6px);

  &.is-mandated { border-style: dashed; }
  &--received { background: transparent; border-color: transparent; border-top: 1px dashed var(--dock-rule); border-radius: 0; }
}

// THE KEYS WELL (2026-11-02): a key row wears the delegation row's card; a
// revoked key fades to history. The fresh token sits in a dashed box that
// says it is shown once; the label input shares the acts row with the button.
.identity-dock__key {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 5px 8px;
  background: var(--paper-card, #fff);
  border: 1px solid var(--dock-rule);
  border-radius: var(--radius-sm, 6px);

  & + & { margin-top: 4px; }
  &.is-revoked { opacity: 0.55; background: transparent; border-style: dashed; }
  // a dead key's brand mark loses its colour with it
  &.is-revoked .identity-dock__storage-glyph { filter: grayscale(1); }
}
// the Pins toggle reads ON in the key row's own teal, OFF as a plain tiny button
.identity-dock__key-pins.is-on {
  color: var(--teal-8);
  border-color: var(--teal-8);
}

.identity-dock__key-fresh {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  margin-bottom: 6px;
  border: 1px dashed var(--dock-rule-strong);
  border-radius: var(--radius-sm, 6px);
  background: var(--paper-card, #fff);
}

.identity-dock__key-fresh-head {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 600;
  color: var(--dock-ink);
}

.identity-dock__key-token {
  font-size: 11px;
  word-break: break-all;
  user-select: all;
  padding: 4px 6px;
  border-radius: 4px;
  background: var(--grey-2, #eeeeee);
  color: var(--dock-ink);
}

.identity-dock__key-fresh-acts {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.identity-dock__key-done { margin-left: auto; }

.identity-dock__key-label {
  flex: 1 1 auto;
  min-width: 0;
  height: 24px;
  padding: 0 6px;
  font-size: 11px;
  border: 1px solid var(--dock-rule);
  border-radius: 4px;
  background: var(--paper-card, #fff);
  color: var(--dock-ink);
}

.identity-dock__deleg-who {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  min-width: 0;
  flex: 1 1 auto;
}

.identity-dock__deleg-name {
  font-size: 0.78em;
  font-weight: 700;
  color: var(--ink-1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.identity-dock__deleg-meta {
  font-size: 0.6em;
  color: rgba(66, 66, 66, 0.6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.identity-dock__deleg-lock {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
  max-width: 45%;
  padding: 1px 7px;
  border: 1px solid var(--grey-7);
  border-radius: 8px;
  font-size: 0.6em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--grey-7);
  span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
}

// ── Badge rows ───────────────────────────────────────────────
.identity-dock__badge-row {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.identity-dock__badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  flex: 1 1 auto;
  padding: 2px 8px 2px 4px;
  border: 1px solid var(--dock-rule);
  border-radius: 9px;
  background: var(--paper-card, #fff);
  opacity: 0.6;

  &.is-shown {
    border-color: var(--dock-rule-strong);
    opacity: 1;
  }
}

.identity-dock__badge-title {
  font-size: 0.64em;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--dock-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.identity-dock__badge-org {
  font-size: 0.62em;
  color: rgba(66, 66, 66, 0.6);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 0 1 auto;
}

.identity-dock__eye {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border: 1px solid var(--dock-rule);
  border-radius: var(--radius-sm, 6px);
  background: none;
  color: rgba(66, 66, 66, 0.45);
  cursor: pointer;
  flex: 0 0 auto;

  &:hover { border-color: var(--dock-rule-strong); }
  &.is-on {
    background: var(--grey-3);
    color: var(--dock-ink);
    border-color: var(--dock-rule-strong);
  }
}

.identity-dock__hint {
  font-size: 0.62em;
  font-style: italic;
  color: rgba(66, 66, 66, 0.55);
  line-height: 1.4;
}

// The farewell's door on the ghost face: the identity family's filled act.
.identity-dock__keep {
  align-self: flex-start;
  margin: 0 0 8px;
}
</style>
