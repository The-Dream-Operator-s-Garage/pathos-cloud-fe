// THE SEARCH BARS: every creation window's head wears the side viewer's look
// and carries its kind's search bar; a copied address is offered alone, on
// opening a window and on focusing the side viewer's board. A signed-in page
// comes from the driver (specs/running.md), run from its folder:
//
//   node driver.mjs run ../../../dashboard/test/search-bars.mjs
//   SHOT=<prefix> saves pictures, ONLY=<dock,dock> narrows the windows
const WINDOWS = [
  { key: 'maker', root: '.maker-dock', open: '.create-btn--maker', kind: 'posts', ink: 'rgb(26, 35, 126)' },
  { key: 'schemaBuilder', root: '.schema-dock', open: '.create-btn--schemaBuilder', kind: 'skeletons', ink: 'rgb(62, 39, 35)' },
  { key: 'labelMaker', root: '.label-dock', open: '.create-btn--labelMaker', kind: 'labels', ink: 'rgb(183, 28, 28)' },
  { key: 'bugs', root: '.bug-dock', open: '.create-btn--bugs', kind: 'posts', ink: 'rgb(62, 39, 35)' },
  { key: 'uploader', root: '.uploader-dock', kind: 'nodes', ink: 'rgb(0, 77, 64)' },
  { key: 'capture', root: '.capture-dock', kind: 'nodes', ink: 'rgb(0, 77, 64)' }
]
const CREAM = 'rgb(252, 243, 224)'

export default async ({ page, relevantErrors }) => {
  const shot = process.env.SHOT
  const only = (process.env.ONLY || '').split(',').filter(Boolean)
  const bad = []
  const law = (name, ok, got = '') => { console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : got); if (!ok) bad.push(name) }
  const first = (kind) => page.evaluate(async (k) => {
    const r = await fetch(`/api/refs/search?kind=${k}&limit=8`, { headers: { Authorization: 'Bearer ' + localStorage.getItem('pathos_token') } })
    return (await r.json()).results[0]
  }, kind)
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://localhost:8080' })
  await page.goto('http://localhost:8080/#/feed')
  await page.waitForTimeout(3000)
  const copy = (text) => page.evaluate((x) => navigator.clipboard.writeText(x), text)
  const menu = page.locator('.element-search__menu')
  const sent = []
  page.on('request', (r) => { if (/\/refs\/s(earch|ummary)/.test(r.url())) sent.push(decodeURIComponent(r.url())) })

  for (const w of WINDOWS.filter((x) => !only.length || only.includes(x.key))) {
    const row = await first(w.kind)
    await copy(row.hash)
    if (w.open) await page.locator('.nav-bar ' + w.open).click()
    else {
      await page.evaluate((s) => {
        const pinia = document.querySelector('#q-app').__vue_app__.config.globalProperties.$pinia
        pinia._s.get(s).open()
      }, w.key)
    }
    const dock = page.locator(w.root)
    await menu.waitFor({ timeout: 6000 }).catch(() => {})
    law(`${w.key}: a bare hash on the clipboard is offered alone on opening`,
      await menu.locator('.side-search__row').count() === 1 && (await menu.locator('.side-search__row-hash').innerText()) === row.hash.slice(0, 6), await menu.count())
    const g = await dock.evaluate((el) => {
      const cs = (q) => getComputedStyle(el.querySelector(q))
      const box = (q) => el.querySelector(q).getBoundingClientRect()
      const title = el.querySelector('.dock-bar__title')
      return {
        floor: cs('.dock-head').backgroundColor,
        room: cs('.dock-head__room').backgroundColor,
        title: cs('.dock-bar__title').color,
        frieze: getComputedStyle(el.querySelector('.dock-window__frieze'), '::before').backgroundColor,
        head: box('.dock-head').height,
        field: box('.element-search').height,
        order: box('.traffic').right <= box('.dock-bar__plate').left && box('.dock-bar__plate').right <= box('.element-search').left,
        inside: box('.element-search').right <= box('.dock-head__room').right,
        cut: title.scrollWidth > title.clientWidth + 1,
        kind: el.querySelector('.element-search').dataset.kind
      }
    })
    const got = JSON.stringify(g)
    law(`${w.key}: the head, its frieze and its title wear the side viewer's ink`, [g.floor, g.title, g.frieze].every((c) => c === w.ink), got)
    law(`${w.key}: one cream bar holds lights, name and search, 38 over 24`, g.room === CREAM && g.head === 38 && g.field === 24 && g.order && g.inside && !g.cut, got)
    law(`${w.key}: it searches ${w.kind}`, g.kind === w.kind)
    if (shot) await page.screenshot({ path: `${shot}-${w.key}.png` })
    if (w.key === 'labelMaker') {
      await menu.locator('.side-search__row').click()
      await page.waitForTimeout(900)
      law('labelMaker: the picked label is selected in the workshop', (await dock.locator('.dock-bar__meta').textContent()).trim() === row.primary)
    }
    if (w.key === 'maker') {
      const field = dock.locator('.element-search__input')
      const again = async (text) => {
        await page.keyboard.press('Escape')
        await copy(text)
        sent.length = 0
        await field.click()
        await page.waitForTimeout(1000)
      }
      sent.length = 0
      await field.fill('zzqx-nothing')
      await page.waitForTimeout(900)
      law('maker: typing asks for posts only', sent.some((u) => /q=zzqx/.test(u)) && sent.filter((u) => /search/.test(u)).every((u) => /kind=posts/.test(u)), sent.join())
      await field.fill('')
      await again(`nodes/${(await first('nodes')).hash}`)
      law('maker: a copied node is not offered among posts', await menu.count() === 0)
      const key = 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90'
      await again(key)
      law('maker: only the start of an unknown hex string is sent', sent.length > 0 && sent.every((u) => !u.includes(key.slice(0, 13))), sent.join())
      await again('my shopping list')
      law('maker: ordinary text sends nothing', sent.length === 0, sent.join())
      await again(`post/${row.hash}`)
      await page.keyboard.press('Enter')
      await page.waitForTimeout(1500)
      law('maker: Enter opens the copied post in the side viewer', /1a237e/i.test(await page.locator('.side-viewer').getAttribute('style')))
    }
    await page.keyboard.press('Escape')
    await dock.locator('.traffic__dot--red').click()
    await page.waitForTimeout(400)
  }

  const board = page.locator('.side-search__input')
  const drop = page.locator('.side-search__drop')
  const SHAPES = [
    ['labels', (r) => r.hash],
    ['entities', (r) => `entity/${r.hash}`],
    ['posts', (r) => `http://localhost:8080/#/posts/${r.id}`],
    ['nodes', (r) => `[[pathos:nodes/${r.hash}|a node]]`]
  ]
  for (const [kind, text] of SHAPES) {
    const row = await first(kind)
    await copy(text(row))
    await board.click()
    await page.waitForTimeout(1200)
    law(`side viewer: a copied ${kind} address is the single option`,
      await drop.locator('.side-search__row').count() === 1 && await drop.locator('[data-group=clipboard]').count() === 1 &&
      (await drop.locator('.side-search__row-hash').innerText()) === row.hash.slice(0, 6), await drop.innerText().catch(() => 'no drop'))
    if (shot && kind === 'labels') await page.screenshot({ path: `${shot}-side.png` })
    await drop.locator('.side-search__row').first().click()
    await page.waitForTimeout(1200)
  }
  await copy('hello')
  await board.click()
  await page.waitForTimeout(700)
  law('side viewer: with nothing copied the recent list is back', await drop.locator('[data-group=recent]').count() === 1)
  await board.fill('post')
  await page.waitForTimeout(1800)
  law('side viewer: typing still finds several kinds', await drop.locator('.side-search__group').count() > 1)
  await page.keyboard.press('Escape')

  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(700)
  await page.locator('.nav-bar .create-btn--maker').click()
  await page.waitForTimeout(700)
  if (shot) await page.screenshot({ path: shot + '-phone.png' })
  law('phone: the head fits and the title is whole', await page.locator('.maker-dock .dock-head__room').evaluate((e) => {
    const t = e.querySelector('.dock-bar__title')
    return e.scrollWidth <= e.clientWidth + 1 && t.scrollWidth <= t.clientWidth + 1
  }))
  law('no errors', !relevantErrors().length, relevantErrors().join())
  console.log(bad.length ? bad.length + ' FAILED' : 'ALL GREEN')
  if (bad.length) process.exitCode = 1
}
