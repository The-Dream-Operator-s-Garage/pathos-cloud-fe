// THE LANGUAGE SWITCH, in a real browser (doc/ui/i18n.md § Checking).
//
//   DASH=http://localhost:8090 node test/i18n-switch.mjs
//   PATHOS_TOKEN=… adds the signed-in part (the identity window, the account)
//   SHOTS=<folder> saves one picture per language and width
//
// Playwright is not a dependency here: PLAYWRIGHT names a folder that has it
// installed. The API is answered by this script wherever something would be
// written. The made-up language is checked when DASH is a development build.
import path from 'node:path'
import { createRequire } from 'node:module'
import { pathToFileURL, fileURLToPath } from 'node:url'

process.removeAllListeners('warning')
const DASH = process.env.DASH || 'http://localhost:8090'
const { chromium } = createRequire(path.join(process.env.PLAYWRIGHT || process.cwd(), 'x.js'))('playwright')
const I18N = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/i18n')
const area = async (lang, name) => (await import(pathToFileURL(path.join(I18N, lang, `${name}.js`)).href)).default
const LANGS = ['en', 'es', 'pt-BR', 'fr', 'de', 'it']

let failed = 0
const check = (ok, what, detail = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${ok ? '' : `  ${detail}`}`)
}

const browser = await chromium.launch()
const errors = []
const open = async ({ width = 1440, height = 900, locale = 'en-US', user = null } = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, locale })
  const page = await context.newPage()
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(`${m.text()} ${m.location().url}`) })
  page.on('pageerror', (e) => errors.push(String(e)))
  if (user) await context.addInitScript(([t, u]) => { localStorage.setItem('pathos_token', t); localStorage.setItem('pathos_user', JSON.stringify(u)); localStorage.setItem('pathos_geo_choice', 'denied') }, user)
  return page
}
const title = (page) => page.locator('.auth-half__title').first().innerText()
const pick = (page, lang) => page.locator(`[data-testid="language-${lang}"] input`).check()

// Text cut or pushed out of its box, and a page wider than the screen.
const overflow = (page, root) => page.evaluate((sel) => {
  const out = []
  if (document.documentElement.scrollWidth > window.innerWidth) out.push(`page ${document.documentElement.scrollWidth} > ${window.innerWidth}`)
  for (const el of document.querySelector(sel).querySelectorAll('*')) {
    if (!el.childNodes.length || ['LEGEND', 'INPUT'].includes(el.tagName) || el.closest('.material-icons, .q-icon')) continue
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue
    const box = el.getBoundingClientRect()
    if (!box.width) continue
    const range = document.createRange(); range.selectNodeContents(el)
    const text = range.getBoundingClientRect()
    const cut = el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== 'visible'
    const host = (el.closest('button, a, label, .auth-half, .q-field__control') || el).getBoundingClientRect()
    if (cut || text.right > host.right + 1 || text.left < host.left - 1 || text.bottom > host.bottom + 1) out.push(`${el.className || el.tagName}: ${el.textContent.trim().slice(0, 50)}`)
  }
  return out
}, root)

// ── 1. every language in place, at two widths ──
for (const [width, height] of [[1440, 900], [390, 844]]) {
  const page = await open({ width, height })
  await page.goto(`${DASH}/#/auth`)
  await page.waitForSelector('[data-testid="language-switch"]')
  await page.evaluate(() => { window.samePage = true })
  for (const lang of [...LANGS.slice(1), 'en']) {
    const words = await area(lang, 'auth')
    await pick(page, lang)
    await page.waitForFunction((l) => document.documentElement.lang === l, lang)
    await page.waitForTimeout(150)
    const body = (await page.locator('.auth-page').innerText()).toLowerCase()
    const want = [words.enter.title, words.enter.submit, words.enter.lost, words.join.gotSecret, words.join.submit, words.page.sloganRest, words.page.privacy, words.enter.password, words.join.secret]
    const lost = want.filter((w) => !body.includes(w.toLowerCase()))
    check(!lost.length, `${width} ${lang}: the sign-in page speaks it`, lost.join(' | '))
    const over = await overflow(page, '.auth-page')
    check(!over.length, `${width} ${lang}: nothing overflows`, over.join(' | '))
    if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, `signin-${width}-${lang}.png`), fullPage: true })
  }
  check(await page.evaluate(() => window.samePage === true), `${width}: no reload in between`)
  await page.context().close()
}

// ── 2. the choice stays, and the first visit follows the browser ──
{
  const page = await open()
  await page.goto(`${DASH}/#/auth`)
  await pick(page, 'fr')
  await page.waitForFunction(() => document.documentElement.lang === 'fr')
  await page.reload()
  await page.waitForSelector('.auth-half__title')
  check(await title(page) === (await area('fr', 'auth')).enter.title, 'a reload keeps French')
  // the keyboard: the arrows of a radio group
  await page.locator('[data-testid="language-fr"] input').focus()
  await page.keyboard.press('ArrowRight')
  await page.waitForFunction(() => document.documentElement.lang === 'de')
  check(true, 'the arrow keys move to German')
  const names = await page.getByRole('radio').evaluateAll((all) => all.map((r) => r.labels[0].innerText.trim()))
  check(names.length === 6 && names.every(Boolean), 'six named radio buttons', names.join())
  await page.context().close()
  for (const [locale, lang] of [['es-MX', 'es'], ['pt-PT', 'pt-BR'], ['ja-JP', 'en']]) {
    const p = await open({ locale })
    await p.goto(`${DASH}/#/auth`)
    await p.waitForSelector('.auth-half__title')
    check(await p.evaluate(() => document.documentElement.lang) === lang, `a ${locale} browser starts in ${lang}`)
    await p.context().close()
  }
}

// ── 3. messages: a refused password and a field's rule follow the switch ──
{
  const page = await open()
  await page.route('**/api/identity/login', (r) => r.fulfill({ status: 401, json: { success: false, error: { code: 40103, message: 'Invalid credentials' } } }))
  await page.goto(`${DASH}/#/auth`)
  const line = page.locator('.auth-error')
  await page.locator('[data-obs="auth.join.submit"]').click()
  await page.waitForSelector('text=Required')
  await page.locator('[data-obs="auth.enter.username"]').fill('a')
  await page.locator('[data-obs="auth.enter.password"]').fill('b')
  await page.locator('[data-obs="auth.enter.submit"]').click()
  await line.waitFor()
  check(await line.innerText() === 'Invalid credentials', 'English shows the server\'s message')
  await pick(page, 'de')
  const de = await area('de', 'auth')
  await page.waitForFunction((w) => document.querySelector('.auth-error').innerText === w, de.errors[40103], { timeout: 3000 }).catch(() => {})
  check(await line.innerText() === de.errors[40103], 'the refusal is German after the switch', await line.innerText())
  await page.waitForTimeout(400)
  const rules = await page.locator('.auth-half').nth(1).innerText()
  check(rules.includes((await area('de', 'common')).word.required) && !rules.includes('Required'), 'the field rules are German after the switch', rules)
  await page.context().close()
}

// ── 4. the notices ──
for (const reason of ['full', 'address', 'google', 'bound']) {
  const page = await open({ width: 390, height: 844 })
  await page.goto(`${DASH}/#/auth?trial=${reason}`)
  await pick(page, 'de')
  const words = (await area('de', 'auth')).notice[reason]
  await page.waitForFunction(() => document.documentElement.lang === 'de')
  check((await page.locator('.auth-notice').innerText()).includes(words.note), `the "${reason}" notice in German`)
  const over = await overflow(page, '.auth-page')
  check(!over.length, `the "${reason}" notice fits a phone`, over.join(' | '))
  await page.context().close()
}

// ── 5. the made-up language (development builds) ──
for (const [width, height] of [[1440, 900], [390, 844]]) {
  const page = await open({ width, height })
  await page.goto(`${DASH}/?lang=xx#/auth`)
  await page.waitForSelector('.auth-half__title')
  if (!/é/.test(await title(page))) { console.log('--   no made-up language here: a production build'); await page.context().close(); break }
  const over = await overflow(page, '.auth-page')
  check(!over.length, `${width} xx: nothing overflows`, over.join(' | '))
  if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, `signin-${width}-xx.png`), fullPage: true })
  await page.context().close()
}

// ── 6. signed in: the account's choice arrives, a pick is saved to it ──
if (process.env.PATHOS_TOKEN) {
  for (const width of [1440, 390]) {
    const saves = []
    const page = await open({ width, user: [process.env.PATHOS_TOKEN, { id: 2, username: 'claude', display_name: 'claude' }] })
    await page.route('**/api/**', async (r) => {
      const q = r.request()
      if (q.url().endsWith('/nav/state') && q.method() === 'GET') return r.fulfill({ json: { success: true, states: { 'settings:language': { state: { lang: 'es' } } } } })
      if (['GET', 'OPTIONS'].includes(q.method())) return r.continue()
      if (q.url().endsWith('/nav/state')) saves.push(q.postDataJSON())
      return r.fulfill({ json: { success: true } }) // nothing is written
    })
    await page.goto(`${DASH}/#/feed`)
    await page.waitForFunction(() => document.documentElement.lang === 'es', null, { timeout: 15000 }).catch(() => {})
    check(await page.evaluate(() => document.documentElement.lang) === 'es', `${width}: the account's Spanish arrives`)
    await page.locator('.identity-chip__facebox').click()
    const tile = page.locator('.identity-dock [data-testid="language-switch"]')
    await tile.waitFor({ timeout: 8000 }).catch(async (e) => { if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, 'identity-lost.png') }); throw e })
    const over = await overflow(page, '.identity-dock [data-testid="language-switch"]')
    const squashed = await tile.evaluate((el) => el.scrollHeight - el.clientHeight)
    check(!over.length && squashed <= 0, `${width}: the tile fits the identity window`, `${over.join(' | ')} squashed by ${squashed}`)
    await page.waitForTimeout(600) // the window's rise
    if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, `identity-${width}.png`) })
    await page.locator('.identity-dock [data-testid="language-it"] input').check()
    await page.waitForFunction(() => document.documentElement.lang === 'it')
    check(saves.some((s) => s?.elementKey === 'settings:language' && s.state.lang === 'it'), `${width}: the pick is saved to the account`, JSON.stringify(saves))
    await page.context().close()
  }
}

// Not counted: part 3's own refusal, pictures of the local data that a plain
// file server does not hold, the development server's build notes, and what an
// embedded video player and the browser say about that player.
const loud = errors.filter((e) => !/status of 401/.test(e) && !/webpack-dev-server/.test(e) && !/https:\/\/www\.youtube\.com\/embed\/|Allow attribute will take precedence/.test(e) && !/Unrecognized feature: 'web-share'/.test(e) && !/status of 404.*\/(api|uploads)\//.test(e))
check(!loud.length, 'the console is clean', [...new Set(loud)].slice(0, 6).join(' | '))
await browser.close()
console.log(failed ? `\n${failed} failed` : '\nall passed')
process.exit(failed ? 1 : 0)
