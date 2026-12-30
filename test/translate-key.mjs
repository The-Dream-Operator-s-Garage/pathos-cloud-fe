// THE TRANSLATE KEY, in a real browser (doc/ui/shared-b.md § Translation).
//
//   PATHOS_TOKEN=… PATHOS_ENTITY=2 PLAYWRIGHT=<folder with playwright> \
//   DASH=http://localhost:8090 node test/translate-key.mjs
//   SHOTS=<folder> saves the pictures; ONLY=<part,part> runs some parts
//
// The translation and API-key routes are answered HERE, with the shapes of
// api/doc/api/translation.md and agentKey.md: nothing is ordered, charged or
// saved. The one post, schema and instance it reads are made on the local
// API and erased at the end. Navigation and typing writes are swallowed.
import path from 'node:path'
import { createRequire } from 'node:module'

process.removeAllListeners('warning')
const DASH = process.env.DASH || 'http://localhost:8090'
const API = process.env.API || 'http://localhost:3000/api'
const TOKEN = process.env.PATHOS_TOKEN
const ME = Number(process.env.PATHOS_ENTITY || 2)
if (!TOKEN || !/localhost|127\.0\.0\.1/.test(API)) { console.error('PATHOS_TOKEN and a local API are needed'); process.exit(2) }
const { chromium } = createRequire(path.join(process.env.PLAYWRIGHT || process.cwd(), 'x.js'))('playwright')
const only = (process.env.ONLY || '').split(',').filter(Boolean)

let failed = 0
let passed = 0
const check = (ok, what, detail = '') => {
  if (ok) passed++; else failed++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `  ${String(detail).slice(0, 400)}`}`)
}

// ── the local fixtures ─────────────────────────────────────────────────────
const call = async (method, url, body) => {
  const r = await fetch(API + url, { method, headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
  return r.json().catch(() => ({}))
}
const made = []
const stamp = Date.now().toString(36)
const TITLE = `The quiet harbour ${stamp}`
const node = await call('POST', '/nodes', { content: `A quoted note ${stamp}`, type: 'NOTE' })
const noteAt = node.node?.path
if (node.node) made.push({ kind: 'nodes', id: node.node.id, path: noteAt })
const BODY = `The boats come home at dusk, and the town goes out to meet them.\n\n**Nobody speaks.** The ropes do the talking.\n\n- salt\n- tar\n\nSee [[pathos:${noteAt}|the note]].`
const post = await call('POST', '/posts', { title: TITLE, content: BODY })
const postAt = post.skeleton?.path || post.post?.path
if (postAt) made.push({ kind: 'skeletons', path: postAt })
// A schema cannot be thrown away: one is made on the first run and used by all.
const heads = await call('GET', '/skeletons/templates?limit=500')
const head = (heads.templates || heads.heads || heads.skeletons || []).find((h) => /^TR_WITNESS/.test(h.name) && h.owner_id === ME)
const schema = head ? { skeleton: head } : await call('POST', '/skeletons/templates', { name: 'TR_WITNESS', slots: ['TITLE', 'CONTENT'].map((name) => ({ name })) })
const inst = schema.skeleton ? await call('POST', `/skeletons/${schema.skeleton.id}/instantiate`, { initialValues: { TITLE: { text: 'A short name' }, CONTENT: { text: 'One plain sentence to read.' } } }) : {}
if (inst.skeleton) made.push({ kind: 'skeletons', path: inst.skeleton.path })
const skelAt = inst.skeleton?.path
console.log('fixtures', { noteAt, postAt, skelAt })
const cleanUp = async () => {
  for (const m of made) {
    const t = await call('POST', '/trash', { target: m.path })
    const id = t.item?.id
    const e = id ? await call('DELETE', `/trash/items/${id}`) : t
    if (!e.success) console.log('left behind:', m.path, JSON.stringify(e).slice(0, 160))
  }
}

// ── the server this script plays ───────────────────────────────────────────
const TEXT = {
  es: { TITLE: 'El puerto en calma', CONTENT: `Los barcos vuelven a casa al anochecer, y el pueblo sale a su encuentro.\n\n**Nadie habla.** Hablan las cuerdas.\n\n- sal\n- brea\n\nMira [[pathos:${noteAt}|la nota]].` },
  de: { TITLE: 'Der stille Hafen', CONTENT: 'Die Boote kommen in der Dämmerung heim.\n\n**Niemand spricht.**' },
  fr: { TITLE: 'Le port tranquille', CONTENT: 'Les bateaux rentrent au crépuscule.' }
}
const AGENTS = [{ key: 'sonnet', name: 'Sonnet', note: 'reads harder asks', state: 'ready', ms: 9000 }, { key: 'haiku', name: 'Haiku', note: 'answers fastest', state: 'ready', ms: 2100 }]
const fresh = () => ({
  off: false,
  orders: new Map(),
  next: 1,
  polls: 2, // answers `asked` this many times first
  fail: null, // a run's error
  refuse: null, // { status, error } to POST
  summary: {}, // laid over the summary
  readyFor: {}, // 'es' → agent
  source: 'en',
  key: { provider: 'anthropic', state: 'none', last4: null, ceiling_usd: null, spent_usd: 0, saved_at: null },
  takesKeys: true,
  refuseKey: null,
  log: []
})
let S = fresh()
const face = (o) => ({ id: o.id, status: o.status, ref: o.ref, lang: o.lang, agent: o.agent, way: o.way || 'dog', units: 1, price: 0.1, paid: o.status === 'done' && !o.free ? 0.1 : 0, free: !!o.free, source: o.status === 'done' ? S.source : null, fields: o.status === 'done' ? fieldsFor(o) : null, same: [], error: o.error || null, created_at: new Date().toISOString(), done_at: null })
const fieldsFor = (o) => {
  const f = { ...(TEXT[o.lang] || { TITLE: `[${o.lang}] title`, CONTENT: `[${o.lang}] text` }) }
  if (o.agent === 'sonnet') f.TITLE += ' (S)'
  if (/^nodes/.test(o.ref)) delete f.TITLE
  return f
}
const json = (route, status, body) => route.fulfill({ status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) }).catch(() => {}) // the page may be gone
const no = (code, message, extra = {}) => ({ success: false, error: { code, message, ...extra } })

const serve = async (route) => {
  const req = route.request()
  const url = new URL(req.url())
  const method = req.method()
  if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' } })
  const p = url.pathname.replace(/^\/api/, '')
  S.log.push({ method, path: p, query: Object.fromEntries(url.searchParams), body: req.postData() || '' })
  if (p === '/identity/agent-key') {
    if (method === 'GET') return json(route, 200, { success: true, key: S.key })
    if (method === 'DELETE') { S.key = { ...S.key, state: 'none', last4: null, ceiling_usd: null }; return json(route, 200, { success: true, key: S.key }) }
    if (!S.takesKeys) return json(route, 404, no(40400, 'API keys are not accepted here'))
    const b = JSON.parse(req.postData() || '{}')
    if (b.key === undefined && b.ceiling_usd === undefined) return json(route, 400, no(40002, 'send key or ceiling_usd'))
    if (b.key !== undefined && S.refuseKey) return json(route, S.refuseKey.status, no(S.refuseKey.code, 'refused'))
    if (b.key !== undefined) S.key = { ...S.key, state: 'ok', last4: b.key.slice(-4), saved_at: new Date().toISOString() }
    if (b.ceiling_usd !== undefined) S.key = { ...S.key, ceiling_usd: b.ceiling_usd }
    return json(route, 200, { success: true, key: S.key })
  }
  if (S.off) return json(route, 404, no(40400, 'Not found'))
  const q = url.searchParams
  if (p === '/translations' && method === 'GET') {
    if (!q.get('ref')) return json(route, 400, no(40002, 'ref'))
    const lang = q.get('lang')
    const agent = q.get('agent') || 'haiku'
    const done = [...S.orders.values()].filter((o) => o.ref === q.get('ref') && o.lang === lang && o.status === 'done')
    let ready = done.find((o) => o.agent === agent) || done[0]
    if (!ready && S.readyFor[lang]) { ready = { id: S.next++, ref: q.get('ref'), lang, agent: S.readyFor[lang], status: 'done', free: true }; S.orders.set(ready.id, ready) }
    const open = [...S.orders.values()].find((o) => o.ref === q.get('ref') && o.lang === lang && o.agent === agent && o.status === 'asked')
    return json(route, 200, { success: true, ready: ready ? { id: ready.id, agent: ready.agent } : null, open: open ? face(open) : null, chars: 412, units: 1, price: 0.1, too_long: false, empty: false, ways: { dog: true, key: false }, way: 'dog', balance: 9.9, key: { state: 'none', last4: null }, agents: AGENTS, agent, remote: false, ...S.summary })
  }
  if (p === '/translations' && method === 'POST') {
    if (S.refuse) return json(route, S.refuse.status, { success: false, error: S.refuse.error })
    const b = JSON.parse(req.postData())
    const o = { id: S.next++, ref: b.ref, lang: b.lang, agent: b.agent, way: b.pay, status: 'asked', left: S.polls }
    S.orders.set(o.id, o)
    if (S.slow) await new Promise((resolve) => setTimeout(resolve, S.slow))
    return json(route, 202, { success: true, translation: face(o) })
  }
  const m = /^\/translations\/(\d+)(\/text)?$/.exec(p)
  const o = m && S.orders.get(Number(m[1]))
  if (!o || (m[2] && o.status !== 'done')) return json(route, 404, no(40400, 'Not found'))
  if (!m[2] && o.status === 'asked' && o.left-- <= 0) { o.status = S.fail ? 'failed' : 'done'; o.error = S.fail }
  const edited = !m[2] && S.edited && o.status === 'done' ? { fields: null, changed: true } : {}
  return json(route, 200, { success: true, translation: { ...face(o), ...edited } })
}

const browser = await chromium.launch()
const errors = []
const anyRequest = [] // every request's address and body, for the key's search
const open = async ({ width = 1440, height = 900, lang = '', motion = 'no-preference' } = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, locale: 'en-US', reducedMotion: motion })
  await context.addInitScript(([t, id]) => {
    localStorage.setItem('pathos_token', t)
    localStorage.setItem('pathos_user', JSON.stringify({ id, username: 'claude' }))
    localStorage.setItem('pathos_geo_choice', 'denied')
  }, [TOKEN, ME])
  const page = await context.newPage()
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message))
  page.on('request', (r) => anyRequest.push({ method: r.method(), url: r.url(), body: r.postData() || '' }))
  // nothing of this visit is written to the account
  await page.route('**/api/nav/**', (r) => (r.request().method() === 'GET' ? r.continue() : json(r, 200, { success: true })))
  // and the windows another visit left open stay out of this one
  await page.route('**/api/nav/windows', (r) => json(r, 200, { success: true, windows: [] }))
  await page.route('**/api/nav/side-viewer', (r) => json(r, 200, { success: true, stops: [], cursor: -1 }))
  await page.route('**/api/typing/**', (r) => (r.request().method() === 'GET' ? r.continue() : json(r, 200, { success: true })))
  await page.route(/\/api\/translations|\/api\/identity\/agent-key/, serve)
  // the boot check says whether this person can order: it decides the keys
  await page.route('**/api/identity/verify', async (r) => {
    // the API may have just closed the connection this one reuses
    const real = await r.fetch({ maxRetries: 3 })
    return r.fulfill({ response: real, json: { ...(await real.json()), translate: S.offered !== false } })
  })
  await page.route('**/witness-blank', (r) => r.fulfill({ contentType: 'text/html', body: '<p>blank</p>' }))
  page.home = `${DASH}/${lang ? `?lang=${lang}` : ''}#/feed`
  return page
}
const shot = async (page, name, clip) => {
  if (!process.env.SHOTS) return
  await page.screenshot({ path: path.join(process.env.SHOTS, `${name}.png`), ...(clip ? { clip } : {}) })
}
const near = async (page, loc, pad = 12, extra = 0) => {
  const b = await loc.boundingBox()
  const v = page.viewportSize()
  const x = Math.max(0, b.x - pad)
  const y = Math.max(0, b.y - pad)
  return { x, y, width: Math.min(v.width - x, b.width + pad * 2), height: Math.min(v.height - y, b.height + pad * 2 + extra) }
}
const wait = (page, f, arg, timeout = 9000) => page.waitForFunction(f, arg, { timeout, polling: 100 }).then(() => true, () => false)
const T = (at, sel = '') => `.feed-container article[data-element="${at}"]${sel}`
const KEY = '[data-testid="translate-key"]'
const PANEL = '[data-testid="translate-panel"]'
const viewIs = (page, v) => wait(page, (want) => document.querySelector('[data-testid="translate-panel"]')?.dataset.view === want, v)
const lookIs = (page, sel, v) => wait(page, ([s, want]) => document.querySelector(s)?.dataset.look === want, [sel, v])
const home = async (page) => {
  await page.goto(page.home)
  await page.waitForSelector(T(postAt), { timeout: 90000 })
  await page.waitForTimeout(700)
}
// The side viewer's card; a slow API answers "Try again", so that is pressed.
const sideCard = async (page, sel) => {
  for (let i = 0; i < 4; i++) {
    if (await page.waitForSelector(sel, { timeout: 25000 }).catch(() => null)) return
    await page.getByText('Try again').first().click({ timeout: 1000 }).catch(() => {})
  }
  throw new Error('no card: ' + sel)
}
const asked = () => S.log.filter((l) => l.path.startsWith('/translations')).length
const closePanel = async (page) => { await page.keyboard.press('Escape'); await page.waitForSelector(PANEL, { state: 'detached' }).catch(() => {}) }

// A new session: from a page of the same origin where nothing is running.
const clean = async (page) => {
  await page.goto(`${DASH}/witness-blank`)
  await page.evaluate(() => sessionStorage.clear())
}

// Text pushed out of its box, or a panel off the screen.
const overflow = (page, sel) => page.evaluate((s) => {
  const out = []
  if (document.documentElement.scrollWidth > window.innerWidth) out.push('page is wider than the screen')
  for (const root of document.querySelectorAll(s)) {
    const r = root.getBoundingClientRect()
    if (r.left < 0 || r.right > window.innerWidth + 0.5 || r.bottom > window.innerHeight + 0.5) out.push(`off screen: ${s} ${JSON.stringify(r)}`)
    for (const el of root.querySelectorAll('*')) {
      if (!el.childElementCount && el.textContent.trim() && !el.closest('.q-icon') && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).textOverflow !== 'ellipsis' && getComputedStyle(el).display !== 'inline') out.push(`${el.className}: ${el.textContent.trim().slice(0, 40)}`)
      const b = el.getBoundingClientRect()
      if (b.width && (b.right > r.right + 1 || b.left < r.left - 1)) out.push(`outside: ${el.className}`)
    }
  }
  return out
}, sel)

const part = async (name, fn) => {
  if (only.length && !only.includes(name)) return
  console.log(`── ${name}`)
  S = fresh()
  try { await fn() } catch (e) {
    check(false, `${name} ran to its end`, e.stack)
    for (const c of browser.contexts()) { for (const p of c.pages()) await shot(p, `99-fail-${name}`).catch(() => {}); await c.close() }
  }
}

// ── 1. quiet until pressed, order, back and forth ──────────────────────────
await part('order', async () => {
  const page = await open()
  await home(page)
  check(await page.locator(T(postAt, ` ${KEY}`)).count() === 1, 'the post card in the feed has one key')
  check(asked() === 0, 'no request before a press', JSON.stringify(S.log))
  await shot(page, '01-feed-idle')
  await shot(page, '01-card-idle', await near(page, page.locator(T(postAt))))

  const key = page.locator(T(postAt, ` ${KEY}`))
  await key.focus()
  await page.keyboard.press('Enter')
  check(await viewIs(page, 'idle'), 'a press opens the panel with a price')
  check(await key.getAttribute('aria-expanded') === 'true', 'aria-expanded is true')
  const slab = await page.locator('[data-testid="translate-slab"]').innerText()
  check(/0\.1 DOG/.test(slab) && /9\.9 DOG/.test(slab) && !/key/i.test(slab), 'it says 0.1 DOG and the balance, no key', slab)
  await page.locator('[data-testid="translate-lang-es"] input').check()
  await viewIs(page, 'idle')
  await shot(page, '02-panel-idle', await near(page, page.locator(PANEL), 40))
  await page.keyboard.press('Escape')
  await page.waitForSelector(PANEL, { state: 'detached' })
  check(await page.evaluate((s) => document.activeElement === document.querySelector(s), T(postAt, ` ${KEY}`)), 'Escape gives the focus back to the key')
  check(await key.getAttribute('aria-expanded') === 'false', 'aria-expanded is false again')

  await key.click()
  await viewIs(page, 'idle')
  await page.locator('[data-testid="translate-act-go"]').click()
  check(await lookIs(page, T(postAt, ` ${KEY}`), 'working'), 'the key shows it is working')
  check((await page.locator(T(postAt, ' .post-square__pit')).innerText()).includes('The boats come home'), 'the text stays readable meanwhile')
  await shot(page, '03-card-working', await near(page, page.locator(T(postAt))))
  const sent = S.log.find((l) => l.method === 'POST')
  check(JSON.stringify(JSON.parse(sent.body)) === JSON.stringify({ ref: postAt, lang: 'es', agent: 'haiku', pay: 'dog' }), 'the order says what the panel showed', sent.body)
  check(await lookIs(page, T(postAt, ` ${KEY}`), 'shown'), 'the key is filled when it is done')
  const pit = page.locator(T(postAt, ' .post-square__pit'))
  check((await pit.innerText()).includes('Los barcos vuelven'), 'the translation takes the place of the text')
  check(await pit.locator('strong').count() === 1 && await pit.locator('li').count() === 2, 'through the same Markdown')
  check(await pit.locator('.pathos-ref-slot').count() === 1 && (await pit.locator('.pathos-ref-slot').innerText()).length > 0, 'its reference is live')
  check(await pit.locator('.markdown-body').first().evaluate((e) => e.closest('[lang]').lang) === 'es', 'lang=es on the text')
  check(await pit.locator('.pathos-ref-slot').evaluate((e) => e.closest('[lang]').lang) === '', 'a quoted element is not called Spanish')
  check((await page.locator(T(postAt, ' .post-square__cap-title-text')).innerText()).startsWith('El puerto'), 'the title too')
  const line = page.locator(T(postAt, ' [data-testid="translate-line"]'))
  check((await line.innerText()).replace(/\s+/g, ' ').includes('Translated from English by Haiku'), 'the line says from what and by whom', await line.innerText())
  check(await page.locator(T(postAt, ' .translate-key__say')).innerText() === 'Translation into Spanish shown.', 'a screen reader hears it')
  await shot(page, '04-card-translated', await near(page, page.locator(T(postAt))))

  const before = asked()
  await page.locator(T(postAt, ' [data-testid="translate-line-original"]')).click()
  check((await pit.innerText()).includes('The boats come home') && await pit.locator('[lang=es]').count() === 0, 'one press: the original')
  await shot(page, '05-card-original-again', await near(page, page.locator(T(postAt))))
  await page.locator(T(postAt, ' [data-testid="translate-line-show"]')).click()
  check((await pit.innerText()).includes('Los barcos vuelven'), 'one press: the translation')
  check(asked() === before, 'back and forth without a request')

  // the side viewer's card and its grid agree
  await page.goto(`${DASH}/#/posts/${postAt.split('/')[1]}`)
  const side = `.side-element article[data-element="${postAt}"]`
  await sideCard(page, side)
  check((await page.locator(`${side} .post-square__pit`).innerText()).includes('Los barcos'), 'the side viewer shows the same translation at once')
  await page.locator(`${side} .post-square__cap-skeleton`).click()
  await page.waitForSelector('.side-skeleton .skel-table')
  check(await wait(page, () => document.querySelector('.side-skeleton')?.innerText.includes('El puerto en calma')), 'and so does its skeleton face')
  check(await page.locator('.side-skeleton [data-testid="translate-line"]').count() === 1, 'with the line over the grid')
  await page.waitForTimeout(1200)
  const grid = await page.locator('.side-skeleton .skel-table').first().boundingBox()
  check(grid && grid.height > 60 && grid.width > 300 && grid.y < 400, 'the grid is really drawn', JSON.stringify(grid))
  await shot(page, '06-side-skeleton')
  await page.locator('.side-skeleton [data-testid="translate-line-original"]').click()
  check((await page.locator('.side-skeleton').innerText()).includes(TITLE), 'the grid goes back to the original')
  check((await page.locator(T(postAt, ' .post-square__pit')).textContent()).includes('The boats'), 'and the feed card with it')
  await page.locator('.side-skeleton [data-testid="translate-line-show"]').click()

  // edit, copy, share, fork: the original
  await page.evaluate(() => { window.copied = []; navigator.clipboard.writeText = async (s) => { window.copied.push(s) } })
  await page.locator(`${side} .post-square__cap-skeleton`).click()
  await page.waitForSelector(`${side} .post-square__pit`)
  await page.locator(`${side} [data-obs="feed.card.copy"]`).click()
  check((await page.evaluate(() => window.copied[0])) === postAt, 'copy gives the address')
  const row = await page.evaluate((at) => {
    const pinia = document.querySelector('#q-app').__vue_app__.config.globalProperties.$pinia
    return JSON.stringify([...pinia._s.values()].map((s) => s.$state)).includes('Los barcos') ? at : ''
  }, postAt)
  check(row === '', 'no store holds the translated text: windows, pins and saves keep the original')
  await page.locator(`${side} [data-obs="feed.card.edit"]`).click()
  // a slow API leaves the grid as a chip: the window is asked again
  if (!await page.waitForSelector('.element-flyout .skel-table', { timeout: 20000 }).catch(() => null)) {
    await page.locator('.element-flyout .traffic__dot--red').click()
    await page.locator(`${side} [data-obs="feed.card.edit"]`).click()
    await page.waitForSelector('.element-flyout .skel-table', { timeout: 45000 })
  }
  await page.waitForTimeout(400)
  const win = await page.locator('.element-flyout').innerText()
  check(win.includes(TITLE) && !win.includes('El puerto'), 'edit opens on the original')
  check(await page.locator(`.element-flyout__controls ${KEY}`).count() === 1, 'the window has the key beside its layout switch')
  await page.locator('.element-flyout [data-testid="translate-line-show"]').click()
  await page.waitForTimeout(300)
  check((await page.locator('.element-flyout').innerText()).includes('El puerto en calma'), 'and shows the translation when asked')
  await shot(page, '07-window-skeleton')
  await page.context().close()
})

// ── 2. a finished one is one free press ────────────────────────────────────
await part('ready', async () => {
  const page = await open()
  S.readyFor = { en: 'haiku', es: 'sonnet' }
  S.source = 'pt'
  await home(page)
  await page.locator(T(postAt, ` ${KEY}`)).click()
  check(await lookIs(page, T(postAt, ` ${KEY}`), 'shown'), 'one press shows a finished translation')
  check(await page.locator(PANEL).count() === 0 && !S.log.some((l) => l.method === 'POST'), 'no panel, no order')
  await page.locator(T(postAt, ` ${KEY}`)).click()
  check(await viewIs(page, 'have'), 'the next press opens the panel')
  await page.waitForTimeout(250)
  await shot(page, '08-panel-have', await near(page, page.locator(PANEL), 40))
  await page.locator('[data-testid="translate-lang-es"] input').check()
  check(await viewIs(page, 'ready'), 'another language that is finished says free')
  check(/Free/.test(await page.locator('[data-testid="translate-slab"]').innerText()), 'the word is Free')
  check(await page.locator('[data-testid="translate-agent-sonnet"].is-on').count() === 1, 'the agent that made it is the one marked')
  await shot(page, '09-panel-ready', await near(page, page.locator(PANEL), 40))
  await page.locator('[data-testid="translate-act-show"]').click()
  check(await wait(page, (s) => document.querySelector(s)?.innerText.includes('Los barcos'), T(postAt, ' .post-square__pit')), 'and is shown')
  await page.locator(T(postAt, ` ${KEY}`)).click()
  await page.locator('[data-testid="translate-agent-haiku"] input').check()
  check(await viewIs(page, 'idle'), 'the other agent costs what an order costs')
  await closePanel(page)
  await page.context().close()
})

// ── 3. a reload during an order, and after ─────────────────────────────────
await part('reload', async () => {
  const page = await open()
  S.polls = 4
  await home(page)
  await page.locator(T(postAt, ` ${KEY}`)).click()
  await page.locator('[data-testid="translate-lang-es"] input').check()
  await viewIs(page, 'idle')
  await page.locator('[data-testid="translate-act-go"]').click()
  await lookIs(page, T(postAt, ` ${KEY}`), 'working')
  await wait(page, () => /"open":\{/.test(sessionStorage.getItem('pathos_translate') || ''))
  await page.reload()
  await page.waitForSelector(T(postAt), { timeout: 90000 })
  check(await wait(page, (s) => document.querySelector(s)?.dataset.look === 'shown', T(postAt, ` ${KEY}`), 30000), 'the order is waited for again after a reload', JSON.stringify({ kept: await page.evaluate(() => sessionStorage.getItem('pathos_translate')), look: await page.locator(T(postAt, ` ${KEY}`)).getAttribute('data-look'), log: S.log.map((l) => l.method + l.path) }))
  check(S.log.filter((l) => l.method === 'POST').length === 1, 'and not ordered twice')
  const kept = await page.evaluate(() => JSON.stringify(sessionStorage) + JSON.stringify(localStorage))
  check(!kept.includes('barcos'), 'the session remembers ids, not text')
  await page.reload()
  await page.waitForSelector(T(postAt), { timeout: 90000 })
  check(await wait(page, (s) => document.querySelector(s)?.innerText.includes('Los barcos'), T(postAt, ' .post-square__pit')), 'a shown translation is shown again')
  await page.context().close()

  // left before the server had answered the order: it is found again
  const soon = await open()
  S = fresh()
  S.slow = 4000
  await home(soon)
  await soon.locator(T(postAt, ` ${KEY}`)).click()
  await viewIs(soon, 'idle')
  await soon.locator('[data-testid="translate-act-go"]').click()
  await lookIs(soon, T(postAt, ` ${KEY}`), 'working')
  await soon.waitForTimeout(200)
  await soon.reload()
  await soon.waitForSelector(T(postAt), { timeout: 90000 })
  check(await wait(soon, (s) => /shown|idle/.test(document.querySelector(s)?.dataset.look) && !!document.querySelector(s.replace('translate-key', 'translate-line')), T(postAt, ` ${KEY}`), 30000), 'an order the server had not answered yet is found after a reload')
  check(S.log.filter((l) => l.method === 'POST').length === 1, 'and it is still one order')
  await soon.context().close()

  const other = await open()
  S = fresh()
  S.polls = 1000
  await home(other)
  await other.locator(T(postAt, ` ${KEY}`)).click()
  await viewIs(other, 'idle')
  await other.locator('[data-testid="translate-act-go"]').click()
  await lookIs(other, T(postAt, ` ${KEY}`), 'working')
  await other.waitForTimeout(1500)
  await other.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) })
  await other.waitForTimeout(300)
  const n = asked()
  await other.waitForTimeout(3500)
  check(asked() === n, 'a hidden page stops asking', `${n} → ${asked()}`)
  await other.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')) })
  await other.waitForTimeout(900)
  check(asked() > n, 'and asks again when it is seen')
  await other.locator(T(postAt, ` ${KEY}`)).click()
  check(await viewIs(other, 'working'), 'the panel says it is working')
  await other.waitForTimeout(250)
  await shot(other, '10-panel-working', await near(other, other.locator(PANEL), 40))
  await other.locator('[data-testid="translate-act-stop"]').click()
  await other.waitForTimeout(300)
  const m = asked()
  await other.waitForTimeout(2500)
  check(asked() === m, 'Stop waiting stops the asking')
  await other.context().close()
})

// ── 4. everything that can be in the way ───────────────────────────────────
await part('states', async () => {
  const page = await open()
  const see = async (name, set, view, words, act) => {
    S = fresh()
    set(S)
    await clean(page)
    await page.goto(page.home)
    await page.waitForSelector(T(postAt), { timeout: 90000 })
    await page.waitForTimeout(400)
    await page.locator(T(postAt, ` ${KEY}`)).click()
    const ok = await viewIs(page, view)
    await page.waitForTimeout(350)
    const text = await page.locator('[data-testid="translate-slab"]').innerText().catch(() => '')
    check(ok && words.test(text), `${name}: ${text.replace(/\s+/g, ' ')}`, `view ${await page.locator(PANEL).getAttribute('data-view').catch(() => 'none')} «${text}»`)
    if (act !== undefined) check((await page.locator('.translate-panel__act').count() ? await page.locator('.translate-panel__act').innerText() : '') === act, `${name}: the act is «${act}»`)
    await shot(page, `11-state-${name.replace(/ /g, '-')}`, await near(page, page.locator(PANEL), 16))
  }
  await home(page)
  await see('nothing', (s) => { s.summary = { empty: true, chars: 0 } }, 'empty', /no text to translate/, '')
  await see('too long', (s) => { s.summary = { too_long: true, chars: 41200, units: 6 } }, 'too_long', /41,?200.*40,?000/, '')
  await see('no way', (s) => { s.summary = { ways: { dog: false, key: false }, way: null } }, 'no_way', /own Anthropic API key/, 'Add an API key')
  await see('no way closed', (s) => { s.takesKeys = false; s.summary = { ways: { dog: false, key: false }, way: null } }, 'no_way', /with this account yet/, '')
  await see('key refused', (s) => { s.summary = { ways: { dog: false, key: false }, way: null, key: { state: 'refused', last4: 'a1b2' } } }, 'no_way', /refused your API key/)
  await see('offline', (s) => { s.summary = { agents: AGENTS.map((a) => ({ ...a, state: a.key === 'haiku' ? 'offline' : 'ready' })) } }, 'offline', /Haiku is offline/, '')
  await see('both offline', (s) => { s.summary = { agents: AGENTS.map((a) => ({ ...a, state: 'offline' })) } }, 'offline', /Both agents are offline/, '')
  await see('few DOG', (s) => { s.summary = { balance: 0.05 } }, 'funds', /0\.05/, '')
  await see('own key', (s) => { s.summary = { ways: { dog: false, key: true }, way: 'key', key: { state: 'ok', last4: 'a1b2' } } }, 'idle', /Your API key.*a1b2/s, 'Translate')
  check(!/DOG/.test(await page.locator(PANEL).innerText()), 'own key: no DOG anywhere in the panel')
  check(await page.locator('.translate-panel__agent-state').count() === 0, 'own key: the seat\'s health is not shown')
  await see('both ways', (s) => { s.summary = { ways: { dog: true, key: true }, way: 'dog', key: { state: 'ok', last4: 'a1b2' } } }, 'idle', /0\.1 DOG/)
  await page.locator('[data-testid="translate-way"]').click()
  check(/Your API key/.test(await page.locator('[data-testid="translate-slab"]').innerText()), 'both ways: the other one is one press away')
  await page.locator('[data-testid="translate-act-go"]').click()
  await lookIs(page, T(postAt, ` ${KEY}`), 'working')
  check(JSON.parse(S.log.find((l) => l.method === 'POST').body).pay === 'key', 'both ways: the order says key')

  // a refusal at the door
  for (const [name, status, error, words] of [
    ['funds', 409, { code: 40920, message: 'x', balance: 0.02 }, /0\.02/],
    ['offline', 503, { code: 50350, message: 'x', state: 'offline' }, /offline/],
    ['long', 413, { code: 41350, message: 'x', chars: 40001, max: 40000 }, /40,001/],
    ['server', 500, { code: 50000, message: 'x' }, /failed/]
  ]) {
    await see(`refused ${name}`, (s) => { s.refuse = { status, error } }, 'idle', /0\.1/)
    await page.locator('[data-testid="translate-act-go"]').click()
    const ok = await viewIs(page, 'problem')
    const text = await page.locator('[data-testid="translate-slab"]').innerText()
    check(ok && words.test(text), `refused ${name}: ${text}`)
  }

  // a run that failed, and trying again
  await see('failed run', (s) => { s.fail = 'timeout'; s.polls = 0 }, 'idle', /0\.1/)
  await page.locator('[data-testid="translate-act-go"]').click()
  check(await lookIs(page, T(postAt, ` ${KEY}`), 'failed'), 'failed run: the key is marked')
  const line = await page.locator(T(postAt, ' [data-testid="translate-line"]')).innerText()
  check(/did not answer in time.*No DOG was charged/s.test(line), `failed run: ${line.replace(/\s+/g, ' ')}`)
  check((await page.locator(T(postAt, ' .post-square__pit')).innerText()).includes('The boats'), 'failed run: the original stands')
  await page.waitForSelector(PANEL, { state: 'detached' })
  await shot(page, '12-card-failed', await near(page, page.locator(T(postAt))))
  S.fail = null
  await page.locator(T(postAt, ' [data-testid="translate-line-again"]')).click()
  check(await lookIs(page, T(postAt, ` ${KEY}`), 'shown') || (await page.locator(T(postAt, ' [data-testid="translate-line"]')).innerText()).includes('already'), 'failed run: Try again works')

  // the text was edited while the run was on
  await see('edited meanwhile', (s) => { s.edited = true; s.polls = 0 }, 'idle', /0\.1/)
  await page.locator('[data-testid="translate-act-go"]').click()
  check(await lookIs(page, T(postAt, ` ${KEY}`), 'failed'), 'edited meanwhile: the key is marked')
  const meanwhile = await page.locator(T(postAt, ' [data-testid="translate-line"]')).innerText()
  check(/was edited while/.test(meanwhile) && !/No DOG/.test(meanwhile), `edited meanwhile: ${meanwhile.replace(/\s+/g, ' ')}`)
  check((await page.locator(T(postAt, ' .post-square__pit')).innerText()).includes('The boats'), 'edited meanwhile: the original stands')

  // already in that language
  await see('same', (s) => { s.source = 'en'; s.polls = 0 }, 'idle', /0\.1/)
  await page.locator('[data-testid="translate-act-go"]').click()
  check(await wait(page, (s) => /already in English/.test(document.querySelector(s)?.innerText || ''), T(postAt, ' [data-testid="translate-line"]')), 'same: the line says the text is already in English')
  check((await page.locator(T(postAt, ' .post-square__pit')).innerText()).includes('The boats'), 'same: nothing is swapped')
  await page.waitForSelector(PANEL, { state: 'detached' })
  await shot(page, '13-card-same', await near(page, page.locator(T(postAt))))

  // switched off
  S = fresh()
  S.off = true
  await clean(page)
  await page.goto(page.home)
  await page.waitForSelector(T(postAt, ` ${KEY}`), { timeout: 45000 })
  check(asked() === 0, 'off: nothing asked before a press')
  await page.locator(T(postAt, ` ${KEY}`)).click()
  check(await wait(page, (s) => !document.querySelector(s), KEY), 'off: every key leaves')
  S.offered = false
  const told = page.waitForResponse('**/api/identity/verify')
  await page.reload()
  await told
  await page.waitForSelector(T(postAt), { timeout: 90000 })
  await page.waitForTimeout(500)
  check(await page.locator(KEY).count() === 0, 'not offered to this person: no key is drawn')
  await page.context().close()
})

// ── the API itself, when it has the routes: only reads, nothing is ordered ──
await part('real', async () => {
  const has = await fetch(`${API}/translations?lang=es`, { headers: { Authorization: `Bearer ${TOKEN}` } })
  if (has.status !== 400) { console.log('     (this API does not translate: skipped)'); return }
  const page = await open()
  await page.unroute(/\/api\/translations|\/api\/identity\/agent-key/)
  await home(page)
  await page.locator(T(postAt, ` ${KEY}`)).click()
  const real = await wait(page, () => ['idle', 'no_way', 'offline', 'funds'].includes(document.querySelector('[data-testid="translate-panel"]')?.dataset.view), null, 20000)
  await page.waitForTimeout(1500)
  check(real, 'the real summary is understood', await page.locator(PANEL).getAttribute('data-view').catch(() => 'no panel'))
  console.log('     ' + (await page.locator('[data-testid="translate-slab"]').innerText()).replace(/\s+/g, ' '))
  await shot(page, '22-real-api')
  await page.context().close()
})

// ── 5. the node, the skeleton, the window ──────────────────────────────────
await part('faces', async () => {
  const page = await open()
  S.readyFor = { es: 'haiku', en: 'haiku' }
  S.source = 'pt'
  S.polls = 0
  TEXT.en = { TITLE: 'A translated name', CONTENT: 'A **translated** text.' }
  await page.goto(`${DASH}/#/nodes/${noteAt.split('/')[1]}`)
  const nodeCard = `.side-element article[data-element="${noteAt}"]`
  await sideCard(page, `${nodeCard} ${KEY}`)
  await page.locator(`${nodeCard} ${KEY}`).click()
  check(await wait(page, (s) => document.querySelector(s)?.innerText.includes('A translated text.'), `${nodeCard} .element-card__pit`), 'the node face shows its translation')
  await page.waitForTimeout(300)
  await shot(page, '14-node-side')
  await page.locator(`${nodeCard} .element-card__cap-act--open`).click()
  await page.waitForSelector(`.element-flyout ${KEY}`)
  check((await page.locator('.element-flyout .element-card__pit').innerText()).includes('A translated text.'), 'its window agrees')
  await page.waitForTimeout(400)
  await shot(page, '15-node-window')
  await page.locator('.element-flyout .traffic__dot--red').click()

  if (skelAt) {
    await page.goto(`${DASH}/#/skeletons/${skelAt.split('/')[1]}`)
    const card = `.side-element article[data-element="${skelAt}"]`
    await sideCard(page, `${card} ${KEY}`)
    check(await page.locator(`${card} .is-editable`).count() > 0, 'a skeleton of one\'s own is editable')
    await page.locator(`${card} ${KEY}`).click()
    check(await wait(page, (s) => document.querySelector(s)?.innerText.includes('A translated name'), card), 'the skeleton card shows its translation')
    check(await page.locator(`${card} .skel-table__text.is-editable`).count() === 0, 'and cannot be edited while it does')
    await page.waitForTimeout(300)
    await shot(page, '16-skeleton-side')
    await page.locator(`${card} [data-testid="translate-line-original"]`).click()
    await page.locator(`${card} .skel-table__text.is-editable`).first().click()
    check(await page.locator(`${card} .skel-table__input`).inputValue() === 'A short name', 'the edit field holds the original')
    await page.keyboard.press('Escape')
  }
  check(await page.locator(`.mini-panel ${KEY}, .micro-chip ${KEY}`).count() === 0, 'minis and chips have no key')
  await page.context().close()
})

// ── 6. narrow, long words, less motion ─────────────────────────────────────
await part('narrow', async () => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    for (const lang of ['', 'xx', 'de']) {
      const page = await open({ width, height, lang })
      S = fresh()
      S.polls = 0
      await home(page)
      await page.locator(T(postAt, ` ${KEY}`)).click()
      await viewIs(page, 'idle')
      await page.locator('[data-testid="translate-lang-es"] input').check()
      await viewIs(page, 'idle')
      await page.waitForTimeout(300)
      const over = await overflow(page, PANEL)
      check(!over.length, `${width} ${lang || 'en'}: the panel holds its text`, over.join(' | '))
      await shot(page, `17-panel-${width}-${lang || 'en'}`)
      await page.locator('[data-testid="translate-act-go"]').click()
      await lookIs(page, T(postAt, ` ${KEY}`), 'shown')
      await page.waitForSelector(PANEL, { state: 'detached' }).catch(() => {})
      await page.locator(T(postAt, ' [data-testid="translate-line"]')).scrollIntoViewIfNeeded()
      const line = await overflow(page, T(postAt, ' [data-testid="translate-line"]'))
      check(!line.length, `${width} ${lang || 'en'}: the line holds its text`, line.join(' | '))
      await page.waitForTimeout(250)
      await shot(page, `18-card-${width}-${lang || 'en'}`, await near(page, page.locator(T(postAt)), 4))
      await page.context().close()
    }
  }
  const page = await open({ motion: 'reduce' })
  S = fresh()
  S.polls = 1000
  await home(page)
  await page.locator(T(postAt, ` ${KEY}`)).click()
  await viewIs(page, 'idle')
  await page.locator('[data-testid="translate-act-go"]').click()
  await lookIs(page, T(postAt, ` ${KEY}`), 'working')
  check(await page.locator(T(postAt, ` ${KEY} .translate-glyph g`)).first().evaluate((g) => getComputedStyle(g).animationName) === 'none', 'less motion: the letters stand still')
  await page.context().close()
})

// ── 7. the person's own API key ────────────────────────────────────────────
await part('key', async () => {
  const page = await open()
  const SECRET = 'sk-ant-api03-' + 'witness'.repeat(8) + '-Zq9w'
  S.summary = { ways: { dog: false, key: false }, way: null }
  await home(page)
  await page.locator(T(postAt, ` ${KEY}`)).click()
  await viewIs(page, 'no_way')
  await page.locator('[data-testid="translate-act-save-key"]').click()
  const well = page.locator('[data-testid="identity-agent-key"]')
  await well.waitFor({ timeout: 15000 })
  check(await page.evaluate(() => document.activeElement?.dataset.testid === 'agent-key-input'), 'the panel\'s door ends in the key field')
  const field = page.locator('[data-testid="agent-key-input"]')
  check(await field.getAttribute('type') === 'password' && await field.getAttribute('autocomplete') === 'off', 'a password field, autocomplete off')
  await page.waitForTimeout(3000)
  const at = await well.boundingBox()
  check(at.y > 0 && at.y + at.height < 900, 'and the well stays in view while the window fills', JSON.stringify(at))
  await shot(page, '19-key-empty', await near(page, well, 16))
  anyRequest.length = 0
  S.refuseKey = { status: 400, code: 40051 }
  await field.pressSequentially('sk-ant-api03-wrong')
  await page.locator('[data-testid="agent-key-save"]').click()
  check(await wait(page, () => /refused this key/.test(document.querySelector('[data-testid="agent-key-error"]')?.innerText || '')), 'a refused key says so')
  check(await field.inputValue() === '', 'and is not kept in the field')
  S.refuseKey = null
  await field.pressSequentially(SECRET)
  const typed = await page.evaluate((s) => document.documentElement.outerHTML.includes(s), SECRET)
  check(!typed, 'typed, it is not in the page\'s markup')
  await page.locator('[data-testid="agent-key-save"]').click()
  check(await wait(page, () => /Zq9w/.test(document.querySelector('[data-testid="identity-agent-key"]')?.innerText || '')), 'saved: the last four characters')
  await page.waitForTimeout(2500)
  const found = await page.evaluate((s) => {
    const seen = []
    if (document.documentElement.outerHTML.includes(s)) seen.push('markup')
    if (JSON.stringify(localStorage).includes(s) || JSON.stringify(sessionStorage).includes(s)) seen.push('storage')
    if ([...document.querySelectorAll('input, textarea')].some((i) => i.value.includes(s))) seen.push('a field')
    const pinia = document.querySelector('#q-app').__vue_app__.config.globalProperties.$pinia
    if (JSON.stringify([...pinia._s.values()].map((x) => x.$state)).includes(s)) seen.push('a store')
    return seen
  }, SECRET)
  check(!found.length, 'the key is nowhere in the page after saving', found.join(', '))
  const carried = anyRequest.filter((r) => (r.url + r.body).includes(SECRET))
  check(carried.length === 1 && carried[0].method === 'PUT' && carried[0].url.endsWith('/identity/agent-key'), 'one request carried it: the PUT', carried.map((r) => r.method + ' ' + r.url).join(', '))
  const pieces = anyRequest.filter((r) => r.method !== 'PUT' && /witnesswitness|api03/.test(r.body))
  check(!pieces.length, 'the typing recorder and the usage events have no piece of it', pieces.map((r) => r.url).join(', '))
  await page.locator('[data-testid="agent-key-ceiling"]').fill('5')
  await page.locator('[data-testid="agent-key-ceiling-save"]').click()
  check(await wait(page, () => /\$5\.00/.test(document.querySelector('[data-testid="agent-key-spent"]')?.innerText || '')), 'the monthly limit is saved')
  await shot(page, '20-key-saved', await near(page, well, 16))
  await page.locator('[data-testid="agent-key-delete"]').click()
  await page.locator('[data-testid="agent-key-delete-yes"]').click()
  check(await wait(page, () => !document.querySelector('[data-testid="agent-key-state"]') && !!document.querySelector('[data-testid="agent-key-input"]')), 'deleted: the well asks for a key again')
  await page.context().close()

  for (const [name, set, there] of [['closed, no key', (s) => { s.takesKeys = false }, false], ['closed, a key saved', (s) => { s.takesKeys = false; s.key = { ...s.key, state: 'refused', last4: 'a1b2' } }, true]]) {
    S = fresh()
    set(S)
    const p = await open(name.includes('saved') ? { width: 390, height: 844 } : {})
    await home(p)
    await p.evaluate(() => document.querySelector('#q-app').__vue_app__.config.globalProperties.$pinia._s.get('identity').open())
    await p.waitForSelector('.identity-dock__body')
    await p.waitForTimeout(1500)
    check((await p.locator('[data-testid="identity-agent-key"]').count() === 1) === there, `saving ${name}: the well is ${there ? 'there' : 'not there'}`)
    if (there) {
      check(await p.locator('[data-testid="agent-key-input"]').count() === 0 && await p.locator('[data-testid="agent-key-delete"]').count() === 1, 'it can only be deleted')
      await p.locator('[data-testid="identity-agent-key"]').scrollIntoViewIfNeeded()
      await shot(p, '21-key-refused-390')
    }
    await p.context().close()
  }
})

await browser.close()
await cleanUp()
const own = errors.filter((e) => !/reddit|youtube|instagram|twitter|x\.com|spotify/i.test(e))
check(!own.length, 'no errors in the console', [...new Set(own)].slice(0, 5).join('\n'))
console.log(`\n${passed} ok, ${failed} failed`)
process.exit(failed ? 1 : 0)
