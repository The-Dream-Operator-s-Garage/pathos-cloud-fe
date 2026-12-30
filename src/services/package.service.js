import api from './api'
import { errorText, formatNumber, t } from 'src/i18n'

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
  if (code === 40060) return t('common.packageService.notABag')
  if (code === 40061 || code === 40062) {
    return error.member
      ? t('common.packageService.damagedAt', { member: error.member })
      : t('common.packageService.damaged')
  }
  if (code === 40961) {
    if (error.reason === 'alive') return t('common.packageService.alive')
    if (error.reason === 'held') return t('common.packageService.held')
    return t('common.packageService.importing')
  }
  if (code === 40960) return t('common.packageService.conflict')
  if (code === 41330) return t('common.packageService.tooLarge')
  if (code === 42260) return missingText(error)
  if (code === 50710 && error.kind === 'import') {
    return t('common.packageService.noRoom', {
      count: formatNumber(error.would_add),
      left: formatNumber(Math.max(0, Number(error.limit || 0) - Number(error.used || 0)))
    }, Number(error.would_add) || 0)
  }
  if (code === 50710) return t('common.packageService.budget')
  if (code === 50324) return t('common.packageService.storageSilent')
  if (code === 40963) return t('common.packageService.secret')
  if (code === 50712) return t('common.packageService.serverFull')
  if (code === 40962) return t('common.packageService.packing')
  if (error.status === 403) return t('common.packageService.ownLogin')
  if (error.reason === 'broken') return t('common.packageService.cutShort')
  if (!error.status) return t('common.packageService.silent')
  return errorText(error, { fallback: t('common.packageService.other', { status: error.status }) })
}

// 42260: what a package cites and this install does not have. What a whole
// root from another install lacks here goes by the name it had there.
function missingText (error) {
  const names = (error.missing_named || [])
    .map((m) => m.name || (m.role ? t('common.packageService.roleThere', { role: String(m.role).replace(/_/g, ' ') }) : null))
    .filter(Boolean).slice(0, 4)
  const from = error.foreign ? 'foreign' : 'here'
  const listed = names.join(', ')
  const total = error.missing_total
  if (names.length && total > names.length) return t(`common.packageService.${from}.namedMore`, { names: listed, count: total - names.length }, total - names.length)
  if (names.length) return t(`common.packageService.${from}.named`, { names: listed })
  if (total) return t(`common.packageService.${from}.counted`, { count: total }, total)
  return t(`common.packageService.${from}.plain`)
}
