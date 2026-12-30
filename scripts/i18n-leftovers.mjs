// THE TEXT STILL WRITTEN INTO THE CODE (doc/ui/i18n.md).
//
//   node scripts/i18n-leftovers.mjs                    the count per folder
//   node scripts/i18n-leftovers.mjs components/feed    each text of a folder or
//                                                      a file, with its line
//   … --maybe    also script strings that read like prose but stand in none of
//                the known places: error maps, returned sentences, constants
//   … --max <n>  exit 1 when the count is over n
//
// Counted: template text and the English inside `{{ }}`; the text attributes
// (ATTRS), plain or bound; in scripts, the text fields of any object (FIELDS:
// what Notify, Dialog and the menu lists take), a sole string given to
// notify()/alert()/confirm(), and the same fields assigned.
//
// A text that must stay goes in i18n-leftovers.allow.json: `texts` (whole,
// trimmed), `patterns` (regular expressions), `files` (skipped whole). For one
// string that only looks like a text, end its line with `// i18n-ok`.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { parse as parseSfc } from '@vue/compiler-sfc'

const require = createRequire(import.meta.url)
const { parse: parseJs, parseExpression } = require('@babel/parser')
const traverse = require('@babel/traverse').default

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SRC = path.resolve(HERE, '../src')
const allow = JSON.parse(fs.readFileSync(path.join(HERE, 'i18n-leftovers.allow.json'), 'utf8'))
const allowed = new Set(allow.texts)
const patterns = allow.patterns.map((p) => new RegExp(p))

const args = process.argv.slice(2)
const maybe = args.includes('--maybe')
const max = args.includes('--max') ? Number(args[args.indexOf('--max') + 1]) : null
const only = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--max')?.replace(/^src\//, '').replace(/\/$/, '')

const ATTRS = new Set(['title', 'label', 'placeholder', 'aria-label', 'aria-description', 'aria-valuetext', 'aria-roledescription', 'alt', 'hint', 'caption', 'message', 'tooltip', 'text', 'note', 'heading', 'subtitle', 'description', 'empty', 'prefix', 'suffix', 'error-message', 'no-data-label', 'loading-label'])
const FIELDS = new Set(['title', 'label', 'placeholder', 'ariaLabel', 'alt', 'hint', 'caption', 'message', 'tooltip', 'note', 'heading', 'subtitle', 'description', 'word', 'blurb', 'help', 'cancelLabel', 'okLabel'])
const SPEAKS = /^(notify|alert|confirm|prompt)$/
const QUIET = /^(console|Error|TypeError|t|\$t|has|\$te|require|import|emit|\$emit|querySelector|querySelectorAll|closest|matches|matchMedia|setProperty|getPropertyValue|setAttribute|getAttribute|addEventListener|RegExp|startsWith|endsWith|includes|split|join|replace|test|indexOf)$/

const words = (s) => s.replace(/&[a-z]+;|&#\d+;/g, ' ').trim().replace(/\s+/g, ' ')
const isText = (s) => {
  const w = words(s)
  return /\p{L}{2}/u.test(w) && !allowed.has(w) && !patterns.some((p) => p.test(w))
}
const isProse = (s) => isText(s) && /\p{L}{2,}[,.:;!?’']*\s+\p{L}/u.test(s) && !/[{};=<>]|--|^\s*[.#[]|\b\d+(px|ms|s|em|%)\b/.test(s)

const found = [] // { file, line, kind, text }
let lines = [] // the open file's
const take = (file, line, kind, text) => {
  if (!lines[line - 1]?.includes('i18n-ok')) found.push({ file, line, kind, text: words(text) })
}

// The strings an expression can come out as: both arms of a ternary, the
// sides of || && ??, the pieces of a sum or a template literal.
function stringsOf (node, out = []) {
  if (!node) return out
  switch (node.type) {
    case 'StringLiteral': out.push([node.value, node]); break
    case 'TemplateLiteral':
      out.push([node.quasis.map((q) => q.value.cooked).join(' … '), node])
      break
    case 'ConditionalExpression': stringsOf(node.consequent, out); stringsOf(node.alternate, out); break
    case 'LogicalExpression': stringsOf(node.left, out); stringsOf(node.right, out); break
    case 'BinaryExpression': if (node.operator === '+') { stringsOf(node.left, out); stringsOf(node.right, out) } break
    case 'ArrayExpression': node.elements.forEach((e) => stringsOf(e, out)); break
    case 'ArrowFunctionExpression': if (node.body.type !== 'BlockStatement') stringsOf(node.body, out); break
  }
  return out
}

function readExpression (file, line, kind, code) {
  let ast
  try { ast = parseExpression(code, { plugins: ['optionalChaining'] }) } catch (_) { return }
  for (const [s, n] of stringsOf(ast)) if (isText(s)) take(file, line + n.loc.start.line - 1, kind, s)
}

function readTemplate (file, node) {
  // 1 element, 2 text, 5 interpolation, 6 attribute, 7 directive
  if (node.type === 2 && isText(node.content)) take(file, node.loc.start.line, 'text', node.content)
  if (node.type === 5) readExpression(file, node.content.loc.start.line, 'text', node.content.content)
  if (node.type === 1) {
    if (node.tag === 'script' || node.tag === 'style') return
    for (const p of node.props) {
      if (p.type === 6 && ATTRS.has(p.name) && p.value && isText(p.value.content)) take(file, p.loc.start.line, p.name, p.value.content)
      if (p.type === 7 && p.name === 'bind' && ATTRS.has(p.arg?.content) && p.exp) readExpression(file, p.exp.loc.start.line, p.arg.content, p.exp.content)
      if (p.type === 7 && p.name === 'text' && p.exp) readExpression(file, p.exp.loc.start.line, 'text', p.exp.content)
    }
  }
  for (const c of node.children || []) readTemplate(file, c)
}

const nameOf = (n) => n?.name || n?.value || n?.property?.name || null

function readScript (file, code, offset) {
  const ast = parseJs(code, { sourceType: 'module', errorRecovery: true })
  const seen = new Set()
  const add = (kind, value) => {
    for (const [s, n] of stringsOf(value)) {
      seen.add(n)
      if (isText(s)) take(file, n.loc.start.line + offset, kind, s)
    }
  }
  traverse(ast, {
    ObjectProperty (p) {
      const key = nameOf(p.node.key)
      if (!p.node.computed && FIELDS.has(key)) add(key, p.node.value)
    },
    AssignmentExpression (p) {
      const key = nameOf(p.node.left)
      if (p.node.left.type === 'MemberExpression' && FIELDS.has(key)) add(key, p.node.right)
    },
    CallExpression (p) {
      if (SPEAKS.test(nameOf(p.node.callee) || '')) add('notify', p.node.arguments[0])
    }
  })
  if (!maybe) return
  traverse(ast, {
    'StringLiteral|TemplateLiteral' (p) {
      if (seen.has(p.node)) return
      if (p.findParent((a) => a.isImportDeclaration() || a.isThrowStatement() || seen.has(a.node) ||
        ((a.isCallExpression() || a.isNewExpression()) && (QUIET.test(nameOf(a.node.callee) || '') || a.node.callee?.object?.name === 'console')))) return
      for (const [s, n] of stringsOf(p.node)) if (isProse(s)) take(file, n.loc.start.line + offset, 'maybe', s)
    }
  })
}

const files = []
const collect = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    const rel = path.relative(SRC, p)
    if (rel === 'i18n' || allow.files.includes(rel)) continue
    if (e.isDirectory()) collect(p)
    else if (/\.(vue|js)$/.test(e.name)) files.push(rel)
  }
}
collect(SRC)

for (const rel of files.sort()) {
  if (only && rel !== only && !rel.startsWith(only + '/')) continue
  const source = fs.readFileSync(path.join(SRC, rel), 'utf8')
  lines = source.split('\n')
  if (rel.endsWith('.js')) { readScript(rel, source, 0); continue }
  const { descriptor, errors } = parseSfc(source, { filename: rel })
  if (errors.length) console.error(`${rel}: ${errors[0].message}`)
  if (descriptor.template?.ast) readTemplate(rel, descriptor.template.ast)
  for (const s of [descriptor.script, descriptor.scriptSetup]) if (s) readScript(rel, s.content, s.loc.start.line - 1)
}

if (only) {
  let last = ''
  for (const f of found) {
    if (f.file !== last) console.log(`\n${f.file}`)
    last = f.file
    console.log(`  ${String(f.line).padStart(5)}  ${f.kind.padEnd(12)} ${f.text.length > 140 ? f.text.slice(0, 139) + '…' : f.text}`)
  }
} else {
  const per = new Map()
  for (const f of found) {
    const bits = f.file.split('/')
    const folder = bits.length === 1 ? '(src)' : bits[0] === 'components' ? bits.slice(0, 2).join('/') : bits[0]
    const row = per.get(folder) || { sure: 0, maybe: 0 }
    row[f.kind === 'maybe' ? 'maybe' : 'sure']++
    per.set(folder, row)
  }
  for (const [folder, n] of [...per].sort((a, b) => b[1].sure - a[1].sure)) {
    console.log(`${String(n.sure).padStart(6)}  ${folder}${maybe ? `  (+${n.maybe} maybe)` : ''}`)
  }
}
const sure = found.filter((f) => f.kind !== 'maybe').length
console.log(`\n${sure} text(s) still written into the code${maybe ? `, ${found.length - sure} more that may be` : ''}`)
if (max !== null && sure > max) process.exit(1)
