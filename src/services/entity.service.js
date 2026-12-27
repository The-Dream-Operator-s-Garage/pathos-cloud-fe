import api from './api'
import { isGhostSession, ghostUser } from 'src/utils/session'

export const entityService = {
  async get (id) {
    const { data } = await api.get(`/entities/${id}`)
    return data
  },

  // Identity subtree of :id (nested alter-ego tree) + whether it belongs
  // to the caller's own identity tree.
  async alterEgos (id) {
    // A hosted ghost has no identity tree, and the API refuses the read of
    // its own (free trial T6): answered here as "not yours", unasked.
    if (isGhostSession() && Number(id) === Number(ghostUser()?.id)) return { success: false }
    const { data } = await api.get(`/entities/${id}/alter-egos`)
    return data
  },

  // Mint a new alter-ego under entity :id (must be in the caller's tree).
  // 2026-07-30: `inherit {photo, bio}` copies from the root profile;
  // `discloseOrigin` publishes the ORIGIN node at birth (default private —
  // the operator stands behind the identity only by choice).
  async createAlterEgo (id, { name, bio, inherit, discloseOrigin } = {}) {
    const { data } = await api.post(`/entities/${id}/alter-egos`, { name, bio, inherit, discloseOrigin })
    return data
  },

  // The lineage chain (2026-07-30): alter-ego ancestry up to the root
  // (disclosure-gated per edge for non-owners) then the invite chain to
  // the pioneer. `concealed: true` terminates an undisclosed walk.
  // Backlinks: the nodes and posts related to this entity that the viewer
  // can read — { items: [{ role, cursor, address, kind, primary, … }], next }.
  async references (id, { role = null, limit = 20, before = null } = {}) {
    const { data } = await api.get(`/entities/${id}/references`, { params: { ...(role ? { role } : {}), limit, ...(before ? { before } : {}) } })
    return data
  },

  // The encyclopedia page that backs a platonic person — { reference:
  // { source, title, description, extract, image, url, address } | null }.
  async reference (id) {
    const { data } = await api.get(`/entities/${id}/reference`)
    return data
  },

  // An entity's neighbourhood as plain data (2026-12-14): { entity, nodes:
  // [{ id, name, photo, kind, platonic, works, sounds }], edges: [{ org,
  // member, roles, from, to }] } — a band's members, a person's bands.
  async graph (id, depth = 1) {
    const { data } = await api.get(`/entities/${id}/graph`, { params: { depth } })
    return data
  },

  async origin (id) {
    const { data } = await api.get(`/entities/${id}/origin`)
    return data
  },

  // Owner-only disclosure switch — flips the ORIGIN node's publish state.
  async setOriginDisclosure (id, disclose) {
    const { data } = await api.post(`/entities/${id}/origin-disclosure`, { disclose })
    return data
  },

  // Template instances the entity owns (its "instantiations" section).
  // params: { page, limit, plumbing } — plumbing: '0' hides the system
  // schemas (ELEMENT, PATH, PIN, NAVIGATION).
  async listSkeletons (id, params = {}) {
    const { data } = await api.get(`/entities/${id}/skeletons`, { params })
    return data
  }
}
