import api from './api'

export const nodeService = {
  async create (payload) {
    const { data } = await api.post('/nodes', payload)
    return data
  },
  // Batch file upload — formData: files[] + authorEntityId? + labelIds
  // (JSON string, applied to every file). Returns { success, nodes, errors }.
  async upload (formData) {
    const { data } = await api.post('/nodes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return data
  },
  async get (id) {
    const { data } = await api.get(`/nodes/${id}`)
    return data
  },
  async list (params = {}) {
    const { data } = await api.get('/nodes', { params })
    return data
  },
  // Uploader dock's file explorer — paginated upload-backed FILE nodes.
  // params: { q?, page?, limit?, ownerId?, mine?, capture?, heads? } → { success, nodes, total, page, limit, hasMore }
  // (each node: file descriptor + name (original filename) + user labels).
  async listUploads (params = {}) {
    const { data } = await api.get('/nodes/uploads', { params })
    return data
  },
  async update (id, payload) {
    const { data } = await api.put(`/nodes/${id}`, payload)
    return data
  },
  // `latest`: the newest version this reader may open answers (`version_of` = the one named)
  async getByPath (path, { latest = false } = {}) {
    const { data } = await api.get(`/nodes/by-path/${encodeURIComponent(path)}`, latest ? { params: { latest: 1 } } : undefined)
    return data
  },
  // The in-built HTML page displayer (2026-11-23): the LINK node's own page,
  // sanitized → { success, page: { url, host, title, truncated, bytes, html } }.
  // A link that is not a page answers 422 (axios throws).
  async getPage (path) {
    const { data } = await api.get(`/nodes/by-path/${encodeURIComponent(path)}/page`)
    return data
  },
  // The SURFABLE viewer's step (2026-11-23): the reader clicked `url` inside
  // the page of LINK node `path` → { success, node (the reader's, enriched),
  // visit, reference }.
  async visitFromPage (path, url, title = null) {
    const { data } = await api.post(`/nodes/by-path/${encodeURIComponent(path)}/visit`, { url, title })
    return data
  },
  async addLabel (nodeId, labelId, authorEntityId = null) {
    const { data } = await api.post(`/nodes/${nodeId}/labels`, { labelId, ...(authorEntityId ? { authorEntityId } : {}) })
    return data
  },

  // ── Talavero's label suggestions (2026-10-14) ──────────────
  // { success, seat, suggestions: [{ id, status, reason, label, chain }] }
  async labelSuggestions (nodeId) {
    const { data } = await api.get(`/nodes/${nodeId}/label-suggestions`)
    return data
  },
  async acceptLabelSuggestion (nodeId, sid) {
    const { data } = await api.post(`/nodes/${nodeId}/label-suggestions/${sid}/accept`)
    return data
  },
  async discardLabelSuggestion (nodeId, sid) {
    const { data } = await api.post(`/nodes/${nodeId}/label-suggestions/${sid}/discard`)
    return data
  },
  // "Already in your pathchain?" (2026-10-31) — the authoring catch's
  // duplicate check, asked AS the authoring entity (omit = the acting one;
  // 403 code 40300 for an identity the caller may not author as). Only that
  // entity's own nodes are compared. → { success, entityId, key,
  // existing: { id, path, type_id, content, created_at, provider, icon } | null }
  async lookupLink (url, entityId = null) {
    const { data } = await api.post('/nodes/links/lookup', { url, ...(entityId ? { entityId } : {}) })
    return data
  },
  // Same question for bytes: the hex sha256 (+ size) of a pasted file.
  // → { success, entityId, existing: { id, path, type_id, content, created_at, name } | null }
  async lookupFile ({ sha256, size }, entityId = null) {
    const { data } = await api.post('/nodes/files/lookup', { sha256, size, ...(entityId ? { entityId } : {}) })
    return data
  },

  // Ask Talavero (again) — uploads ask by themselves; links + retries use this.
  async requestLabelSuggestions (nodeId) {
    const { data } = await api.post(`/nodes/${nodeId}/label-suggestions/request`)
    return data
  },

  // ── Transcription (2026-12-06) — an audio / video node, heard ──────
  // Ask the transcriber seat → 202 { status, transcriber: asked|away, job_id }
  // (409 when no seat is configured: transcriber 'off').
  async requestTranscript (nodeId, app = 'pathos.cloud') {
    const { data } = await api.post(`/nodes/${nodeId}/transcript/request`, { app })
    return data
  },
  // { status: none|queued|running|done|failed, transcriber, error?,
  //   transcription?: { id, path, text, markdown, speakers, duration_ms,
  //   engine, operation: { predicted_gflop, wall_ms, peak_mb, … } } }
  async transcript (nodeId) {
    const { data } = await api.get(`/nodes/${nodeId}/transcript`)
    return data
  },

  // ── Node-side comment / fork / children / versions ─────────
  // A comment or fork on a node creates a POST instance whose PARENT slot
  // points at this specific node version. Listing children walks the
  // action audit (target_type='node'). getVersions walks node.ancestor_id
  // both directions so the UI can flag stale references.
  async commentOnNode (id, payload) {
    // payload: { content, authorEntityId?, labelIds? }
    const { data } = await api.post(`/nodes/${id}/comment`, payload)
    return data
  },
  async forkOfNode (id, payload = {}) {
    // payload: { authorEntityId?, labelIds? }
    // Fork is a snapshot — content is copied from the source automatically.
    // The forker edits content afterward via the draft+promote flow.
    const { data } = await api.post(`/nodes/${id}/fork`, payload)
    return data
  },
  async listChildrenOfNode (id) {
    const { data } = await api.get(`/nodes/${id}/children`)
    return data
  },
  async getVersions (id) {
    const { data } = await api.get(`/nodes/${id}/versions`)
    return data
  },

  // ── Owner-only draft + promote (auto-save + explicit publish) ─
  // `authorEntityId` names the signer when it is not the acting identity.
  async getDraft (id, authorEntityId = null) {
    const { data } = await api.get(`/nodes/${id}/draft`, authorEntityId ? { params: { authorEntityId } } : undefined)
    return data
  },
  async saveDraft (id, payload) {
    // payload: { content?, typeId?, authorEntityId? }
    const { data } = await api.put(`/nodes/${id}/draft`, payload)
    return data
  },
  async discardDraft (id) {
    const { data } = await api.delete(`/nodes/${id}/draft`)
    return data
  },
  // `payload.filename` renames the fresh FILE version (the notepad's
  // retitled note); omitted, the version keeps the prior name.
  async promote (id, payload = {}) {
    const { data } = await api.post(`/nodes/${id}/promote`, payload)
    return data
  }
}
