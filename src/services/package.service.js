import api from './api'

// ── PACKAGES (docs/concepts/packages.md, free trial T9) ─────────────────────
// One entity's whole tree as one zip, `pathos-package-v1`.
//   exportBag   POST /packages/export { session? } → the zip, as a Blob
//   importBag   POST /packages/import[?dryRun=1], the file as the raw body
// Both can take a while (a full ghost bundle is about 20 MB), so they run
// past the client's usual 10 s.
//
// A WHOLE ROOT (free trial T15), `pathos-root-package-v1`: a person and
// every identity under them, in parts.
//   rootPlan     GET  /packages/root/plan[?withhold=1] → who is in it, how
//                much, whether each tree's storage answers. Writes nothing
//   exportRoot   POST /packages/root/export { session?, withhold? } → the zip
// The import is the same call as a bag's: the server tells the two apart.
const LONG = 180000
const LONGER = 900000

// A refusal of a blob request arrives as a Blob too: read its JSON.
async function errorOf (e) {
  const data = e?.response?.data
  if (data instanceof Blob) {
    try { return { status: e.response.status, ...(JSON.parse(await data.text()).error || {}) } } catch (_) { /* not JSON */ }
  }
  return { status: e?.response?.status || 0, ...(data?.error || {}) }
}

const isZip = async (blob) => {
  const head = new Uint8Array(await blob.slice(0, 4).arrayBuffer())
  return head[0] === 0x50 && head[1] === 0x4b && head[2] === 0x03 && head[3] === 0x04
}

export const packageService = {
  // → { ok: true, blob, filename, bytes } | { ok: false, error: { status, code, … } }
  async exportBag (session = null, { hash = '' } = {}) {
    try {
      const res = await api.post('/packages/export', session ? { session } : {}, { responseType: 'blob', timeout: LONG })
      const blob = res.data
      // A stream cut midway still answers 200: a bag that is not a zip is a failure.
      if (!(blob instanceof Blob) || !(await isZip(blob))) return { ok: false, error: { status: 200, code: 0, reason: 'broken' } }
      const cd = String(res.headers?.['content-disposition'] || '')
      const m = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(cd)
      // Across origins the browser hides Content-Disposition unless the API
      // exposes it, so the name is rebuilt the way the API writes it:
      // `pathos-<first 8 of the entity's hash>-<UTC day>.zip`.
      const day = new Date().toISOString().slice(0, 10)
      const filename = m ? decodeURIComponent(m[1]) : `pathos-${/^[0-9a-f]{8}/.test(hash) ? hash.slice(0, 8) : 'bag'}-${day}.zip`
      return { ok: true, blob, filename, bytes: blob.size }
    } catch (e) {
      return { ok: false, error: await errorOf(e) }
    }
  },

  // → { ok: true, ...the plan } | { ok: false, error }
  async rootPlan ({ withhold = false } = {}) {
    try {
      const { data } = await api.get('/packages/root/plan', { params: withhold ? { withhold: 1 } : {}, timeout: LONG })
      return { ok: true, ...data }
    } catch (e) {
      return { ok: false, error: await errorOf(e) }
    }
  },

  // → { ok: true, blob, filename, bytes, withheld } | { ok: false, error }
  async exportRoot ({ session = null, withhold = false, hash = '' } = {}) {
    try {
      const res = await api.post('/packages/root/export', { ...(session ? { session } : {}), ...(withhold ? { withhold: true } : {}) }, { responseType: 'blob', timeout: LONGER })
      const blob = res.data
      if (!(blob instanceof Blob) || !(await isZip(blob))) return { ok: false, error: { status: 200, code: 0, reason: 'broken' } }
      const day = new Date().toISOString().slice(0, 10)
      return { ok: true, blob, filename: `pathos-root-${/^[0-9a-f]{8}/.test(hash) ? hash.slice(0, 8) : 'all'}-${day}.zip`, bytes: blob.size, withheld: Number(res.headers?.['x-pathos-package-withheld'] || 0) }
    } catch (e) {
      return { ok: false, error: await errorOf(e) }
    }
  },

  // Hand a Blob to the browser as a download.
  save (blob, filename) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 60000)
  },

  // → { ok: true, ...the API's answer } | { ok: false, error }
  async importBag (file, { dryRun = false } = {}) {
    try {
      const { data } = await api.post('/packages/import', file, {
        params: dryRun ? { dryRun: 1 } : {},
        // past a bag's own ceiling (96 MB) only a whole root is received, and it says so first
        headers: { 'Content-Type': 'application/zip', ...(Number(file?.size) > 96 * 1024 * 1024 ? { 'X-Pathos-Package': 'pathos-root-package-v1' } : {}) },
        timeout: Number(file?.size) > 96 * 1024 * 1024 ? LONGER : LONG,
        maxBodyLength: Infinity,
        transformRequest: [(d) => d] // the file itself, never JSON
      })
      return { ok: true, ...data }
    } catch (e) {
      return { ok: false, error: await errorOf(e) }
    }
  },

  async imports () {
    const { data } = await api.get('/packages/imports')
    return data
  }
}

// What an import or an export refusal means, in words for a person.
export function packageErrorText (error = {}) {
  const code = Number(error.code)
  if (code === 40060) return 'This file is not a pathos bag.'
  if (code === 40061 || code === 40062) return 'This bag is damaged or was changed after it was packed' + (error.member ? ` (${error.member}).` : '.')
  if (code === 40961) {
    if (error.reason === 'alive') return 'This bag belongs to an identity that still exists here. A bag restores one that is gone.'
    if (error.reason === 'held') return 'Someone has already imported this bag.'
    return 'This bag is being imported right now. Try again in a moment.'
  }
  if (code === 40960) return 'This bag conflicts with content that is already here.'
  if (code === 41330) return 'This bag is too large to import here.'
  if (code === 42260) {
    // a whole root from another install: what has no equivalent here, by the name it had there
    const names = (error.missing_named || []).map((m) => m.name || (m.role ? `the ${String(m.role).replace(/_/g, ' ')} of that install` : null)).filter(Boolean)
    const what = names.length ? `: ${names.slice(0, 4).join(', ')}${error.missing_total > names.slice(0, 4).length ? `, and ${error.missing_total - Math.min(4, names.length)} more` : ''}` : (error.missing_total ? ` (${error.missing_total} missing)` : '')
    return (error.foreign ? 'This was packed on another pathos install and cites things this one does not have' : 'This bag cites things this install does not have') + what + '. Nothing was imported.'
  }
  if (code === 50710 && error.kind === 'import') return `Your storage tier has no room for this: it would add ${Number(error.would_add || 0).toLocaleString()} elements and you have ${Math.max(0, Number(error.limit || 0) - Number(error.used || 0)).toLocaleString()} left. Nothing was imported.`
  if (code === 50710) return 'Your own storage budget is too small for this bag.'
  if (code === 50324) return 'Part of this tree is kept on its own storage, which did not answer. Nothing is lost: try again when it does.'
  if (code === 40963) return 'Something in this tree names a secret, and a package never carries one. Nothing was packed.'
  if (code === 50712) return 'This server has no room to receive a file of this size right now.'
  if (code === 40962) return 'A bag is already being packed for you. Try again in a moment.'
  if (error.status === 403) return 'Only a person signed in with their own login can import a bag.'
  if (error.reason === 'broken') return 'The download was cut short. Try again.'
  if (!error.status) return 'The server did not answer. Try again.'
  return error.message || `It could not be done (${error.status}).`
}
