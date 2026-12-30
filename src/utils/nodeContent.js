// Helpers for file-backed node content.
//
// FILE nodes (type_id 2) carry only an `uploads/...` address in `content`;
// the API enriches every node it returns with a descriptor:
//
//   node.file = { address, url, ext, kind, exists, size, text? }
//
// where `kind` ∈ text|image|video|audio|binary and `text` is the resolved
// body for md/txt. These helpers are the one place the dashboard decides
// "what do I render for this node" — use them instead of reading
// node.content directly, which for file nodes is just the address string.

import { stripPathosRefs } from './pathosRefs'
import { sizeText } from 'src/i18n'

export const isFileNode = (node) => !!node?.file

// The human-readable body: resolved file text for file-backed nodes,
// the content column for everything else (notes, links, legacy rows).
export const bodyOf = (node) => {
  if (!node) return ''
  if (node.file) return node.file.text ?? ''
  return node.content || ''
}

// HELD ELSEWHERE (free trial T13, 2026-12-27): a file-backed node whose bytes
// live on its author's own storage carries `file.held = { backend, cached,
// reachable?, reason? }`. A list read never fetches them, so a text body may
// simply not be here yet; a single-node read tries, and says `reachable:
// false` with a reason when it could not. This answers the one question a
// face asks: "draw the held-elsewhere state instead of the body?"
//   · a text file with no body here → yes (the plaque stands for the body)
//   · media the last read could not reach → yes
//   · media not yet tried → no: its URL goes through the server, which
//     fetches it; the face falls back to the plaque if that request fails
export const heldOf = (node) => {
  const held = node?.file?.held
  if (!held || held.cached) return null
  if (node.file.kind === 'text') return node.file.text == null ? held : null
  return held.reachable === false ? held : null
}

// URL of the raw bytes (served by the API's /api/uploads route) — usable
// directly in <img>/<video>/<audio> src. Root-relative in dev (the proxy
// serves it); absolute when the API has PUBLIC_API_URL set (prod).
export const fileUrl = (node) => node?.file?.url || null

export const fileKind = (node) => node?.file?.kind || null

// One-line excerpt that never leaks a raw uploads/ address.
export const excerptOf = (node, max = 140) => {
  if (!node) return ''
  if (node.file && node.file.kind !== 'text') {
    return `${node.file.kind} · .${node.file.ext}`
  }
  return bodyOf(node).slice(0, max)
}

// A markdown body as ONE PLAIN RUN, for a Mini's excerpt (2026-09-30 — the
// family pass; NodeMini and PostMini both read it). The old excerpt only
// deleted the characters `#*`_~[]`, which turned `[[pathos:nodes/…|My
// label]]` into `pathos:nodes/…|My label` and `[text](url)` into
// `text(url)`. Here refs become their labels (`stripPathosRefs` — an
// unlabeled one its `kind/short-hash…`), links their text, code fences drop
// out, block markers (headings, quotes, list bullets) and emphasis go, and
// the line structure survives for `pre-wrap`. Cut at `max` with a stated `…`.
export const plainExcerpt = (markdown, max = 400) => {
  const s = stripPathosRefs(String(markdown || ''))
    .replace(/(```|~~~)[\s\S]*?\1/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^[ \t]{0,3}(?:#{1,6}|>|[-*+]|\d+[.)])[ \t]+/gm, '')
    .replace(/[*_~`]+/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  return s.length > max ? s.slice(0, max).trimEnd() + '…' : s
}

export const formatBytes = (n) => {
  if (n == null) return ''
  if (n < 1024) return sizeText(n, 0, 'B')
  if (n < 1024 * 1024) return sizeText(n / 1024, 1, 'KB')
  return sizeText(n / (1024 * 1024), 1, 'MB')
}
