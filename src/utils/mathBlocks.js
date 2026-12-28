// Mathematics in a markdown body (2026-12-28).
//
//     $$ … $$            display math, on its own lines or inline
//     ```math … ```      display math, as a fenced block
//     $…$                inline math
//
// MarkdownBody lifts each formula out BEFORE marked sees the text (TeX is
// full of `_`, `*` and `\` that markdown would eat), leaves an inert
// placeholder that survives marked + DOMPurify, and typesets it with KaTeX
// once the HTML has landed. KaTeX is loaded only by a body that carries
// math, so no other surface pays for it.
//
// Inline `$…$` follows pandoc's rule, which is what keeps money out: the
// opening `$` must be followed by a non-space, the closing `$` must follow
// a non-space and must not be followed by a digit. "$5 and $10" is prose.
//
// Code is quotation: `$x$` in inline code or in a fenced block of any
// other language stays literal, so a doc can show the syntax itself.

const FENCE_RE = /```([^\n`]*)\n([\s\S]*?)```|~~~[\s\S]*?~~~|`[^`\n]*`/g
const DISPLAY_RE = /\$\$([\s\S]+?)\$\$/g
const INLINE_RE = /(^|[^\\$\w])\$(?!\s)((?:\\.|[^$\\\n])+?)(?<!\s)\$(?![\d$])/g

const slot = (i, display) => display
  ? `\n\n<div class="pathos-math pathos-math--display" data-pathos-math="${i}"></div>\n\n`
  : `<span class="pathos-math" data-pathos-math="${i}"></span>`

/**
 * → { text, math } where math[i] = { tex, display } is the formula behind
 * the placeholder carrying data-pathos-math="i".
 */
export function extractMath (markdown) {
  const math = []
  const src = markdown || ''
  if (src.indexOf('$') === -1 && src.indexOf('```math') === -1) return { text: src, math }

  const masks = []
  const masked = src.replace(FENCE_RE, (m, lang, body) => {
    if (lang !== undefined && lang.trim().toLowerCase() === 'math') {
      math.push({ tex: body.trim(), display: true })
      return slot(math.length - 1, true)
    }
    masks.push(m)
    return ` PATHOS_MCODE_${masks.length - 1} `
  })

  const out = masked
    .replace(DISPLAY_RE, (m, tex) => {
      math.push({ tex: tex.trim(), display: true })
      return slot(math.length - 1, true)
    })
    .replace(INLINE_RE, (m, lead, tex) => {
      math.push({ tex, display: false })
      return lead + slot(math.length - 1, false)
    })

  return { text: out.replace(/ PATHOS_MCODE_(\d+) /g, (_, i) => masks[+i]), math }
}

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
))

const SLOT_RE = /<(div|span) class="pathos-math(?: pathos-math--display)?" data-pathos-math="(\d+)"><\/\1>/g

/**
 * Fill the placeholders of sanitized HTML. `katex` null (still loading, or
 * it failed to load) shows the TeX source as code — readable, and the same
 * slot is typeset the moment the library arrives.
 */
export function renderMath (html, math, katex) {
  if (!math.length) return html
  return html.replace(SLOT_RE, (m, tag, i) => {
    const f = math[+i]
    if (!f) return m
    const cls = `pathos-math${f.display ? ' pathos-math--display' : ''}`
    let inner
    if (katex) {
      try {
        inner = katex.renderToString(f.tex, { displayMode: f.display, throwOnError: false, strict: 'ignore', trust: false })
      } catch (e) {
        inner = `<code>${escapeHtml(f.tex)}</code>`
      }
    } else {
      inner = `<code>${escapeHtml(f.tex)}</code>`
    }
    return `<${tag} class="${cls}">${inner}</${tag}>`
  })
}
