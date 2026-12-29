import { ELEMENT_KINDS, ELEMENT_KEY } from 'src/utils/elementRoute'

// One loader: the feed and every element link resolve to the same component,
// so moving between them never remounts the feed.
const feedPage = () => import('src/pages/FeedPage.vue')

const routes = [
  {
    path: '/auth',
    component: () => import('src/layouts/AuthLayout.vue'),
    children: [
      { path: '', component: () => import('src/pages/AuthPage.vue') }
    ]
  },
  // CONNECT AN ACCOUNT TO AN APPLICATION (pages/ConnectPage.vue): where an
  // organization's application sends its visitor. `connect`: whoever is
  // signed out signs in first (no guest is made for them), and the address,
  // which holds the request, never enters the trail.
  {
    path: '/connect',
    component: () => import('src/layouts/AuthLayout.vue'),
    children: [
      { path: '', component: () => import('src/pages/ConnectPage.vue'), meta: { requiresAuth: true, connect: true } }
    ]
  },
  {
    path: '/',
    component: () => import('src/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/feed' },
      { path: 'feed', component: feedPage, meta: { feed: true } },

      // Mercury playground — intentionally blank sandbox page, no drawer.
      { path: 'mercury-playground', component: () => import('src/pages/MercuryPlaygroundPage.vue'), meta: { hideDrawer: true } },
      ...(process.env.DEV ? [{ path: 'dev/typing', component: () => import('src/pages/TypingFixturesPage.vue'), meta: { hideDrawer: true } }] : []), // typing trace fixtures, dev builds only

      // Explorers
      { path: 'nodes', component: () => import('src/pages/NodeExplorerPage.vue') },
      { path: 'nodes/:id/edit', component: () => import('src/pages/NodeEditPage.vue') },
      { path: 'labels', component: () => import('src/pages/LabelExplorerPage.vue') },
      { path: 'skeletons', component: () => import('src/pages/SkeletonExplorerPage.vue') },
      // Paths are discovered from a pathchain file tree, so the bare `/paths`
      // route goes there instead of rendering a path index.
      { path: 'paths', redirect: '/files' },
      // THE ELEMENT LINKS: no viewer page of their own (utils/elementRoute.js).
      // The older hash form of a node link lands on the same route.
      { path: 'nodes/path/:path(.*)', redirect: (to) => '/nodes/' + String(to.params.path).split('/').pop() },
      ...ELEMENT_KINDS.map((kind) => ({
        path: `${kind}/:id(${ELEMENT_KEY})`,
        component: feedPage,
        meta: { feed: true, element: kind }
      })),
      // File tree viewer — browses the on-disk pathchain tree rooted at
      // the user's entity hash. /files = self, /files/:ownerHash = peek
      // another entity's tree.
      { path: 'files', component: () => import('src/pages/FileTreePage.vue') },
      { path: 'files/:ownerHash', component: () => import('src/pages/FileTreePage.vue') },

      // `person` (2026-12-27, free trial T6): a hosted ghost has no
      // organizations; the guard sends it to the auth page instead.
      { path: 'organizations', component: () => import('src/pages/OrganizationsPage.vue'), meta: { person: true } },
      // Org detail — `:id` is the organization ROW id (the entity behind
      // it opens at /entities/:entity_id).
      { path: 'organizations/:id', component: () => import('src/pages/OrgDetailPage.vue'), meta: { person: true } }
    ]
  },
  // Squish the tomato — a standalone static toy at public/tomato/ (served as
  // https://pathos.cloud/tomato/ so X's crawler can read its player-card
  // meta; a #fragment never reaches a crawler). This hash door just
  // forwards there, no auth needed.
  {
    path: '/tomato',
    beforeEnter () {
      window.location.replace('/tomato/')
      return false
    },
    component: () => import('src/pages/ErrorNotFound.vue')
  },
  // The legal pages (2026-10-31) — Privacy Policy + Terms of Service, PUBLIC
  // (no requiresAuth) in the landing's chrome. LegalPage reads the text live
  // from allegue's source note (GET /api/legal/:doc?lang=). The clean URLs
  // Google's consent screen links are the static doors public/privacy/ and
  // public/terms/, which forward here keeping ?lang= (a #fragment is no
  // place to point a reviewer or a crawler). 2026-11-02: + /assistance, the
  // help page — same page, its own source note (ASSISTANCE_SOURCE_NODE).
  {
    path: '/privacy',
    component: () => import('src/layouts/AuthLayout.vue'),
    children: [{ path: '', component: () => import('src/pages/LegalPage.vue'), meta: { legal: 'privacy' } }]
  },
  {
    path: '/terms',
    component: () => import('src/layouts/AuthLayout.vue'),
    children: [{ path: '', component: () => import('src/pages/LegalPage.vue'), meta: { legal: 'terms' } }]
  },
  {
    path: '/assistance',
    component: () => import('src/layouts/AuthLayout.vue'),
    children: [{ path: '', component: () => import('src/pages/LegalPage.vue'), meta: { legal: 'assistance' } }]
  },
  { path: '/:catchAll(.*)*', component: () => import('src/pages/ErrorNotFound.vue') }
]

export default routes
