// useLinkCatch — THE AUTHORING CATCH: what a person pastes or types into an
// editor is recognised, and offered as a reference.
//
//   a LINK or a pasted FILE the author does not have yet
//              → the neon-teal row with Add; adding mints the node and puts
//                its mini viewer where the URL, or the file's mark, stood
//   one the author already has (seat-strict: only their own nodes)
//              → the same row with Use it; nothing is minted
//   an ELEMENT of the platform, in any shape its address is copied in
//   (utils/addressText.js)
//              → pasted alone it becomes its mini viewer at once, and a row in
//                the kind's neon says what it is (switch to a pill, undo);
//                typed, or inside a longer text, the row offers to embed it
//
// A bare run of hex is never looked up: it may be a key. Links and addresses
// already in a document when it is first seen are not new; `reset()` reads that
// baseline again. Catches are per SCOPE (a draft, a note sitting, a
// conversation) and transient: a reload keeps the text and drops the question.
//
// The host hands in its document as functions of the scope key:
//   text(scope) → string · setText(next, scope) · scope() → the current key
//   author(scope) → entity id · labelIds(scope) → []
//   editor() → the MarkdownEditor on that text, when one stands: a change
//     then goes through it and the caret keeps its place
//   unlabeled — references are written without a label (chat: a name would
//     reach members who may not read the element)
//   onLinkMinted(node, catch) / onFileMinted(node, catch) — after-mint duties
//   onRef({ address, primary, display }, catch) — called for every reference
//     written, so a host can stage it

import { reactive, computed, watch, onBeforeUnmount } from 'vue'
import { embedService } from 'src/services/embed.service'
import { nodeService } from 'src/services/node.service'
import { resolveAddressText } from 'src/composables/useClipboardAddress'
import { findAddresses, findBareLinks, indexOfLink, isLinkFinished } from 'src/utils/linkCatch'
import { parseAddressText } from 'src/utils/addressText'
import { errorText, t } from 'src/i18n'

const SCAN_MS = 450
// The upload route's own cap (multer, routes/nodeRoutes.js).
export const CATCH_FILE_CAP = 25 * 1024 * 1024

export const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, '') } catch (_) { return 'link' } }
// A pill label: no `|`, `]` or newline (they would end the ref), ≤ 80 chars.
export const refLabelOf = (name, none = 'file') =>
  String(name || '').replace(/[|[\]\n]/g, ' ').trim().slice(0, 80) || none

let pasteSeq = 0
// Every clipboard image arrives named "image.png" — stamp it so two pastes
// don't read as one file in the explorer (the FILES tab's rule).
const dePasteName = (f) => {
  if (!/^image\.[a-z0-9]+$/i.test(f.name || '')) return f
  const ext = f.name.split('.').pop()
  const ts = new Date().toISOString().replace(/\D/g, '').slice(0, 14)
  return new File([f], `pasted-${ts}-${++pasteSeq}.${ext}`, { type: f.type })
}

// The hex sha256 of a file's bytes — null where SubtleCrypto is not
// available (a non-secure origin), which only skips the duplicate check.
async function sha256Of (file) {
  try {
    const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
    return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('')
  } catch (_) { return null }
}

const errText = (e, fallback) => errorText(e, { fallback: e?.message || fallback })

export function useLinkCatch ({
  text, setText, author = () => null, labelIds = () => [], scope = () => 'one',
  editor = () => null, unlabeled = false, onLinkMinted = null, onFileMinted = null, onRef = null
}) {
  const state = reactive({ list: [] })
  const seen = new Map() // scope → Set of the links that are not new there
  let seq = 0
  let timer = null

  const key = () => String(scope() ?? 'one')
  const isElement = (word) => !!parseAddressText(word)?.kind
  const present = (t) => [...new Set([...findAddresses(t), ...findBareLinks(t)])]
  const seenOf = (k) => {
    if (!seen.has(k)) seen.set(k, new Set(present(text(k))))
    return seen.get(k)
  }
  const drop = (c) => { state.list = state.list.filter(x => x.key !== c.key) }
  // The document as it stands at mount is the first baseline.
  seenOf(key())

  // The two questions. A failed lookup only means "not known to be a
  // duplicate"; a failed resolve only means "no rule matched".
  const lookup = async (c) => {
    c.ready = false
    const who = author(c.scope) || null
    try {
      if (c.kind === 'link') {
        const [res, dup] = await Promise.allSettled([embedService.resolve(c.url), nodeService.lookupLink(c.url, who)])
        if (res.status === 'fulfilled' && res.value?.success) c.embed = res.value.embed || null
        c.existing = dup.status === 'fulfilled' && dup.value?.success ? (dup.value.existing || null) : null
      } else if (c.sha256) {
        const dup = await nodeService.lookupFile({ sha256: c.sha256, size: c.size }, who).catch(() => null)
        c.existing = dup?.success ? (dup.existing || null) : null
      }
    } finally {
      c.checkedAs = who
      c.ready = true
    }
  }

  const catchUrls = (urls) => {
    const k = key()
    const s = seenOf(k)
    for (const url of urls || []) {
      s.add(url)
      if (state.list.some(c => c.scope === k && c.kind === 'link' && c.url === url)) continue
      state.list.push({ key: ++seq, scope: k, kind: 'link', url, embed: null, existing: null, ready: false, busy: false, error: '' })
      lookup(state.list[state.list.length - 1])
    }
  }

  // `before` = the text before the caret, when the host knows it: a mark is
  // a word in the sentence, so it never lands flush against the last one.
  const catchFiles = async (files, before = '') => {
    const k = key()
    const jobs = Array.from(files || []).map(f => {
      const file = dePasteName(f)
      return { key: ++seq, scope: k, kind: 'file', file, name: file.name, size: file.size, mark: `⟪${refLabelOf(file.name)} #${seq}⟫`, sha256: null, existing: null, ready: false, busy: false, error: file.size > CATCH_FILE_CAP ? t('common.useLinkCatch.tooBig') : '' }
    })
    if (!jobs.length) return
    const lead = before && !/\s$/.test(before) ? ' ' : ''
    const ed = editor()
    if (ed) await ed.insertText(lead + jobs.map(j => j.mark).join(' '))
    else setText((text(k) || '') + jobs.map(j => j.mark).join(' '), k)
    for (const j of jobs) {
      state.list.push(j)
      const c = state.list[state.list.length - 1]
      c.sha256 = c.error ? null : await sha256Of(c.file)
      lookup(c)
    }
  }

  // ── THE ELEMENTS ──────────────────────────────────────────────────────
  // A piece of the document exchanged for another, by the editor on it when it
  // shows that document, else in the host's copy.
  const swap = (k, start, end, str) => {
    const ed = k === key() ? editor() : null
    const t = text(k) || ''
    if (ed && ed.replaceAt(start, end, str)) return
    setText(t.slice(0, start) + str + t.slice(end), k)
  }
  const nearest = (t, piece, at) => {
    let best = -1
    for (let i = t.indexOf(piece); i >= 0; i = t.indexOf(piece, i + 1)) {
      if (best < 0 || Math.abs(i - at) < Math.abs(best - at)) best = i
    }
    return best
  }
  const SIGN = { mini: '!', micro: '-' }
  const refText = (address, label, display) => {
    const name = unlabeled ? '' : refLabelOf(label, '')
    return `${SIGN[display]}[[pathos:${address}${name ? '|' + name : ''}]]`
  }
  const tell = (c, address, primary, display) => {
    if (onRef) { try { onRef({ address, primary: refLabelOf(primary), display }, c) } catch (_) { /* the reference stands */ } }
  }
  // `c.token` is always what stands in the text for this catch now; `c.raw`
  // what the author put there.
  const embed = (c, display = 'mini') => {
    const t = text(c.scope) || ''
    const at = nearest(t, c.token, c.at)
    if (at < 0) { drop(c); return false }
    const next = refText(c.address, c.label || c.row.primary, display)
    swap(c.scope, at, at + c.token.length, next)
    Object.assign(c, { at, token: next, display, embedded: true })
    tell(c, c.address, c.label || c.row.primary, display)
    return true
  }
  const undo = (c) => {
    const t = text(c.scope) || ''
    const at = nearest(t, c.token, c.at)
    seenOf(c.scope).add(c.raw)
    if (at >= 0) swap(c.scope, at, at + c.token.length, c.raw)
    drop(c)
  }
  const addressOfRow = (row) => `${row.kind === 'posts' || row.kind === 'dashboards' ? 'skeletons' : row.kind}/${row.hash}`

  const catchElement = async (raw, { at = 0, pasted = false, display = 'mini' } = {}) => {
    const k = key()
    seenOf(k).add(raw)
    const named = raw.replace(/^[!-](?=\[\[)/, '')
    state.list.push({ key: ++seq, scope: k, kind: 'element', raw, token: raw, at, label: (/\|([^\]]*)\]\]$/.exec(named) || [])[1] || '', row: null, address: '', display, embedded: false, ready: false, busy: false, error: '' })
    const c = state.list[state.list.length - 1]
    const row = await resolveAddressText(named.replace(/\|[^\]]*(?=\]\]$)/, '')).catch(() => null)
    if (!state.list.some(x => x.key === c.key)) return // it left the text meanwhile
    if (!row?.hash) {
      drop(c)
      // a page of ours that names nothing is a link like any other
      if (/^https?:/i.test(raw) && k === key()) catchUrls([raw])
      return
    }
    c.row = row
    c.address = addressOfRow(row)
    if (pasted) {
      // one row says what just landed: the one before it has been read
      state.list = state.list.filter(x => !(x.scope === k && x.kind === 'element' && x.embedded))
      if (!embed(c, display)) return
    }
    c.ready = true
  }

  // Typing: every pause, the links that appeared — finished — are caught;
  // links that left the text are forgotten (retyping one asks again), and
  // a catch whose URL or mark left the text goes with it.
  const scan = () => {
    const k = key()
    const t = text(k) || ''
    const s = seenOf(k)
    const now = present(t)
    for (const w of [...s]) if (!now.includes(w) && !t.includes(w)) s.delete(w)
    state.list = state.list.filter(c => c.busy || c.scope !== k || (c.kind === 'link'
      ? indexOfLink(t, c.url) >= 0
      : t.includes(c.kind === 'file' ? c.mark : c.token)))
    for (const w of now) {
      if (s.has(w)) continue
      const at = t.indexOf(w)
      if (isElement(w)) { if (/^[.,;:!?)]*\s/.test(t.slice(at + w.length))) catchElement(w, { at }) } else if (isLinkFinished(t, w)) catchUrls([w])
    }
  }
  watch(() => [key(), text(key())], ([k], [prevK] = []) => {
    clearTimeout(timer)
    if (k !== prevK) seenOf(k)
    timer = setTimeout(scan, SCAN_MS)
  })
  // The author changed under a standing catch (the maker's author picker):
  // ask the duplicate question again, as the new author.
  watch(() => author(key()), () => {
    for (const c of state.list) if (c.kind !== 'element' && c.scope === key() && c.ready && !c.busy && c.checkedAs !== (author(c.scope) || null)) lookup(c)
  })
  onBeforeUnmount(() => clearTimeout(timer))

  // A paste: files become catches at the caret (the host prevents the
  // browser's default); text pastes as typed, and its links are caught at
  // once — a pasted link is finished by definition.
  const onPaste = (e) => {
    const files = Array.from(e.clipboardData?.files || [])
    if (files.length) {
      e.preventDefault()
      const el = e.target
      catchFiles(files, typeof el?.value === 'string' ? el.value.slice(0, el.selectionStart ?? el.value.length) : '')
      return true
    }
    const pasted = e.clipboardData?.getData('text/plain') || ''
    const ed = editor()
    const at = ed ? ed.caretOffset() : (text(key()) || '').length
    const before = (text(key()) || '').slice(0, at)
    const inMarkup = /\]\($/.test(before) || (before.match(/```/g) || []).length % 2 === 1
    if (inMarkup) return false
    // One element and nothing else: it lands as it is, and becomes its mini
    // viewer when the look-up names it. A sign already on it is the author's.
    const whole = /^([!-]?)(\[\[[^[\]]+\]\]|\S+)$/.exec(pasted.trim())
    if (whole && isElement(whole[2]) && !(whole[1] && !whole[2].startsWith('[['))) {
      let raw = whole[0]
      const bare = unlabeled ? raw.replace(/\|[^\]]*(?=\]\]$)/, '') : raw
      if (bare !== raw && ed) { e.preventDefault(); ed.insertText(bare); raw = bare }
      catchElement(raw, { at: at + Math.max(0, pasted.indexOf(raw)), pasted: true, display: whole[1] === '-' ? 'micro' : 'mini' })
      return e.defaultPrevented
    }
    for (const w of findAddresses(pasted)) if (!seenOf(key()).has(w)) catchElement(w, { at })
    const urls = findBareLinks(pasted).filter(u => !isElement(u))
    if (urls.length) catchUrls(urls)
    return false
  }

  const reset = () => {
    const k = key()
    seen.set(k, new Set(present(text(k))))
    state.list = state.list.filter(c => c.scope !== k)
  }

  // The reference takes the URL's place (or the mark's) where it stands; if the
  // text moved under the request it is appended rather than lost.
  const writePill = (c, node, label) => {
    const pill = refText(node.path, label, 'mini')
    const t = text(c.scope) || ''
    const at = c.kind === 'link' ? indexOfLink(t, c.url) : t.indexOf(c.mark)
    const gone = c.kind === 'link' ? c.url.length : c.mark.length
    if (at >= 0) swap(c.scope, at, at + gone, pill)
    else swap(c.scope, t.length, t.length, (!t || /\s$/.test(t) ? '' : ' ') + pill)
    tell(c, node.path, label, 'mini')
  }
  const labelOf = (c, node) => c.kind === 'link'
    ? (c.embed?.provider || node?.provider || node?.embed?.provider || hostOf(c.url))
    : (node?.name || c.name)

  const add = async (c) => {
    if (c.kind === 'element') { embed(c); return }
    if (c.busy || c.error) return
    c.busy = true
    try {
      const who = author(c.scope) || undefined
      if (c.kind === 'link') {
        const r = await nodeService.create({ content: c.url, typeId: 3, labelIds: labelIds(c.scope) || [], authorEntityId: who })
          .catch(e => ({ success: false, error: e?.response?.data?.error || { message: errText(e, t('common.useLinkCatch.linkFailed')) } }))
        if (!r.success || !r.node?.path) {
          // 40901 = this exact address is already the author's (a node's
          // hash is its text + owner): a race with the lookup — use it.
          if (r.error?.code === 40901) { await lookup(c); if (c.existing) { c.busy = false; return use(c) } }
          c.error = errorText(r, { fallback: t('common.useLinkCatch.invalid') })
          return
        }
        writePill(c, r.node, labelOf(c, r.node))
        drop(c)
        if (onLinkMinted) { try { onLinkMinted(r.node, c) } catch (_) { /* the pill stands */ } }
      } else {
        const fd = new FormData()
        fd.append('files', c.file, c.file.name)
        if (who) fd.append('authorEntityId', who)
        fd.append('labelIds', JSON.stringify(labelIds(c.scope) || []))
        const r = await nodeService.upload(fd)
        const node = r.nodes?.[0]
        if (!node?.path) { c.error = errorText(r.errors?.[0]?.message ? { error: r.errors[0] } : r, { fallback: t('common.useLinkCatch.fileFailed') }); return }
        writePill(c, node, c.name)
        drop(c)
        if (onFileMinted) { try { onFileMinted(node, c) } catch (_) { /* the pill stands */ } }
      }
    } catch (e) {
      c.error = errText(e, c.kind === 'link' ? t('common.useLinkCatch.linkFailed') : t('common.useLinkCatch.fileFailed'))
    } finally {
      c.busy = false
    }
  }

  // ALREADY THERE: the existing node's pill, nothing minted.
  const use = (c) => {
    if (c.kind === 'element') { embed(c, c.display === 'mini' ? 'micro' : 'mini'); return }
    if (!c.existing?.path) return
    writePill(c, c.existing, labelOf(c, c.existing))
    drop(c)
  }

  // × — a link stays as typed (and stays seen: it will not ask again while
  // it stands); a file's mark leaves the text with it.
  const dismiss = (c) => {
    if (c.kind === 'file') {
      const t = text(c.scope) || ''
      const at = t.indexOf(c.mark)
      if (at >= 0) {
        const spaced = / $/.test(t.slice(0, at)) && /^( |$)/.test(t.slice(at + c.mark.length))
        swap(c.scope, spaced ? at - 1 : at, at + c.mark.length, '')
      }
    }
    drop(c)
  }

  const catches = computed(() => state.list.filter(c => c.scope === key() && c.ready))
  // a pasted file's mark is still in the text: what holds it is not finished
  const unplaced = computed(() => state.list.some(c => c.scope === key() && c.kind === 'file'))
  const pending = computed(() => state.list.some(c => c.scope === key() && (!c.ready || c.busy)))

  return { catches, pending, catchUrls, catchFiles, onPaste, scan, reset, add, use, undo, dismiss, unplaced }
}
