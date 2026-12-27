import api from './api'

// ── PACKAGES (docs/concepts/packages.md, free trial T9) ─────────────────────
// One entity's whole tree as one zip, `pathos-package-v1`.
//   exportBag   POST /packages/export { session? } → the zip, as a Blob
//   importBag   POST /packages/import[?dryRun=1], the file as the raw body
// Both can take a while (a full ghost bundle is about 20 MB), so they run
// past the client's usual 10 s.
const LONG = 180000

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
        headers: { 'Content-Type': 'application/zip' },
        timeout: LONG,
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
  if (code === 42260) return 'This bag was made on another pathos install and cites labels this one does not have' + (error.missing_total ? ` (${error.missing_total} missing).` : '.')
  if (code === 50710) return 'Your own storage budget is too small for this bag.'
  if (code === 40962) return 'A bag is already being packed for you. Try again in a moment.'
  if (error.status === 403) return 'Only a person signed in with their own login can import a bag.'
  if (error.reason === 'broken') return 'The download was cut short. Try again.'
  if (!error.status) return 'The server did not answer. Try again.'
  return error.message || `It could not be done (${error.status}).`
}
