// THE CATALOGS' CHECK (doc/ui/i18n.md).
//
//   node scripts/i18n-check.mjs            every language against English
//   node scripts/i18n-check.mjs --source   English and its uses only: for a
//                                          branch where text is being moved out
//                                          and the translations come later
//
// Fails (exit 1) on:
//   · a file missing or left over in a language folder, or absent from its index
//   · a key English lacks, a key a language lacks, an empty text
//   · a message that does not compile ({ } @ | are syntax)
//   · named values, linked messages or plural forms that differ from English
//   · a key written in src/ (`$t('…')`, `t('…')`, `keypath="…"`) that English lacks
// Reports without failing: keys no code names literally.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { createParser } from '@intlify/message-compiler'

process.removeAllListeners('warning') // node's note that .js files here are ES modules

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const I18N = path.join(ROOT, 'src/i18n')
const load = async (file) => (await import(pathToFileURL(file).href)).default
const { AREAS } = await import(pathToFileURL(path.join(I18N, 'areas.js')).href)
const { LANGUAGES, SOURCE } = await import(pathToFileURL(path.join(I18N, 'languages.js')).href)
const sourceOnly = process.argv.includes('--source')

const problems = []
const bad = (where, what) => problems.push(`${where}: ${what}`)

const flatten = (node, prefix, out, where) => {
  for (const [k, v] of Object.entries(node)) {
    const key = `${prefix}.${k}`
    if (typeof v === 'string') out.set(key, v)
    else if (v && typeof v === 'object' && !Array.isArray(v)) flatten(v, key, out, where)
    else bad(where, `${key} is neither a text nor a group`)
  }
  return out
}

// What a message is made of: named values, linked keys, plural forms.
const parts = (message, where) => {
  let failed = null
  const ast = createParser({ onError: (e) => { failed = failed || e.message } }).parse(message)
  if (failed) { bad(where, `does not compile: ${failed}`); return null }
  const names = new Set()
  const walk = (n) => {
    if (!n || typeof n !== 'object') return
    if (n.type === 4) names.add(`{${n.key}}`) // Named
    if (n.type === 5) names.add(`{${n.index}}`) // List
    if (n.type === 6) names.add(`@:${n.key?.value ?? n.key?.key ?? ''}`) // Linked
    for (const v of Object.values(n)) Array.isArray(v) ? v.forEach(walk) : (v && typeof v === 'object' && walk(v))
  }
  walk(ast.body)
  return { names: [...names].sort().join(' '), forms: ast.body.type === 1 ? ast.body.cases.length : 1 }
}

const readLanguage = async (code) => {
  const dir = path.join(I18N, code)
  const all = new Map()
  if (!fs.existsSync(dir)) { bad(code, 'no folder'); return all }
  const files = fs.readdirSync(dir).filter((f) => f !== 'index.js')
  for (const f of files) if (!AREAS.includes(f.replace(/\.js$/, ''))) bad(`${code}/${f}`, 'is not an area (src/i18n/areas.js)')
  const index = fs.existsSync(path.join(dir, 'index.js')) ? fs.readFileSync(path.join(dir, 'index.js'), 'utf8') : ''
  for (const area of AREAS) {
    const file = path.join(dir, `${area}.js`)
    if (!fs.existsSync(file)) { bad(code, `${area}.js is missing`); continue }
    if (!index.includes(`from './${area}.js'`)) bad(`${code}/index.js`, `does not import ${area}`)
    try { flatten(await load(file), area, all, `${code}/${area}`) } catch (e) { bad(`${code}/${area}.js`, `does not load: ${e.message}`) }
  }
  return all
}

const english = await readLanguage(SOURCE)
const shape = new Map()
for (const [key, text] of english) {
  if (!text.trim()) bad(`${SOURCE} ${key}`, 'is empty')
  shape.set(key, parts(text, `${SOURCE} ${key}`))
}

const counts = [`${SOURCE} ${english.size}`]
if (!sourceOnly) {
  for (const { code } of LANGUAGES.filter((l) => l.code !== SOURCE)) {
    const mine = await readLanguage(code)
    counts.push(`${code} ${mine.size}`)
    for (const key of english.keys()) if (!mine.has(key)) bad(code, `${key} is missing`)
    for (const [key, text] of mine) {
      if (!english.has(key)) { bad(code, `${key} is not in English`); continue }
      if (!text.trim()) { bad(`${code} ${key}`, 'is empty'); continue }
      const got = parts(text, `${code} ${key}`)
      const want = shape.get(key)
      if (!got || !want) continue
      if (got.names !== want.names) bad(`${code} ${key}`, `holds ${got.names || 'no named value'}, English holds ${want.names || 'none'}`)
      if (got.forms !== want.forms) bad(`${code} ${key}`, `has ${got.forms} plural form(s), English has ${want.forms}`)
    }
  }
}

// ── the uses in src/ ──
const sources = []
const collect = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) { if (p !== I18N) collect(p) } else if (/\.(vue|js)$/.test(e.name)) sources.push(p)
  }
}
collect(path.join(ROOT, 'src'))
sources.push(path.join(I18N, 'index.js'))
const named = new Set() // keys written whole
const stems = new Set() // `auth.counter.${…}` → auth.counter.
const KEY = new RegExp(`(?<![\\w.])((?:${AREAS.join('|')})(?:\\.[A-Za-z0-9_]+)+)(?![\\w.(])`, 'g')
for (const file of sources) {
  const text = fs.readFileSync(file, 'utf8')
  const where = path.relative(ROOT, file)
  for (const m of text.matchAll(/(?<![\w.])(?:\$t|t|\$tc|has|\$te)\(\s*'(\w+(?:\.\w+)+)'/g)) {
    named.add(m[1])
    if (!english.has(m[1])) bad(where, `uses ${m[1]}, which English lacks`)
  }
  for (const m of text.matchAll(/(?<!:)\bkeypath="([^"]+)"/g)) {
    named.add(m[1])
    if (!english.has(m[1])) bad(where, `uses ${m[1]}, which English lacks`)
  }
  for (const m of text.matchAll(/`([a-z]+\.(?:[\w]+\.)*)\$\{/g)) if (AREAS.includes(m[1].split('.')[0])) stems.add(m[1])
  // kindText('a.b', kind): one sentence per kind, `element` for the rest
  for (const m of text.matchAll(/kindText\(([^,\n]*)/g)) {
    for (const k of m[1].matchAll(/'(\w+(?:\.\w+)+)'/g)) {
      stems.add(`${k[1]}.`)
      if (!english.has(`${k[1]}.element`)) bad(where, `uses ${k[1]} with kindText, which needs ${k[1]}.element in English`)
    }
  }
  for (const m of text.matchAll(/'(\w+(?:\.\w+)+)'/g)) if (english.has(`${m[1]}.element`)) stems.add(`${m[1]}.`)
  for (const m of text.matchAll(KEY)) if (english.has(m[1])) named.add(m[1])
}
// `errors.<code>` and `<area>.errors.<code>` are read by number (errorText).
const byNumber = /(^|\.)errors\.\d+$/
// `common` and `vocab` are written ahead of their uses.
const unused = [...english.keys()].filter((k) => !named.has(k) && !byNumber.test(k) &&
  !/^(common|vocab)\./.test(k) && ![...stems].some((s) => k.startsWith(s)))

console.log(`keys: ${counts.join(' · ')}`)
if (unused.length) console.log(`\n${unused.length} key(s) no code names (not a failure):\n  ${unused.join('\n  ')}`)
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n  ${problems.join('\n  ')}`)
  process.exit(1)
}
console.log('the catalogs hold')
