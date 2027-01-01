// THE TAB ROW of the post maker and the uploader (components/maker/DockTabs.vue)
// and THE CHAIN OVER A WINDOW THAT TOUCHES THE HEADER (stores/windows.js
// `chainZ`). Run from the driver's folder:
//
//   node driver.mjs run ../../../dashboard/test/dock-tabs.mjs
//   SHOT=<prefix> saves pictures
const S = (name) => `document.querySelector('#q-app').__vue_app__.config.globalProperties.$pinia._s.get('${name}')`
const CREAM = 'rgb(252, 243, 224)'
const WINDOWS = [
  { key: 'maker', root: '.maker-dock', add: 'addDraft', list: 'drafts', drop: 'removeDraft', ink: 'rgb(26, 35, 126)' },
  { key: 'uploader', root: '.uploader-dock', add: 'addUpload', list: 'uploads', drop: 'removeUpload', ink: 'rgb(0, 77, 64)' }
]
let bad = 0
const law = (name, ok, note = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ' :: ' + JSON.stringify(note)}`) }

export default async ({ page, relevantErrors }) => {
  const shot = process.env.SHOT
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('http://localhost:8080/#/feed')
  await page.waitForTimeout(3500)
  // what this profile had open, put back at the end
  const saved = await page.evaluate(() => localStorage.getItem('pathos.winSize'))
  await page.evaluate(`${S('flyoutViewers')}.viewers.slice().forEach(v => ${S('flyoutViewers')}.close(v.id))`)

  const read = (root) => page.evaluate((r) => {
    const w = document.querySelector(r)
    const box = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom, h: b.height, w: b.width } }
    const cs = (e) => getComputedStyle(e)
    const run = w.querySelector('.dock-tabs__run')
    const on = w.querySelector('.dock-tab.is-active')
    const plus = w.querySelector('.dock-tabs__new')
    const p = box(plus)
    return {
      win: box(w),
      row: box(w.querySelector('.dock-tabs')),
      on: box(on),
      plus: p,
      sl: run.scrollLeft,
      sw: run.scrollWidth,
      cw: run.clientWidth,
      font: cs(on).fontFamily,
      padTop: cs(run).paddingTop,
      ring: ['Top', 'Left', 'Right'].map((s) => cs(on)[`border${s}Width`] + ' ' + cs(on)[`border${s}Color`]),
      plusBg: cs(plus).backgroundColor,
      plusRim: [cs(plus).borderRadius, cs(plus).boxShadow],
      plusInk: cs(plus.querySelector('.q-icon')).color,
      bold: cs(plus.querySelector('.q-icon')).fontVariationSettings,
      hit: plus.contains(document.elementFromPoint((p.l + p.r) / 2, (p.t + p.b) / 2))
    }
  }, root)

  for (const w of WINDOWS) {
    const st = S(w.key)
    await page.evaluate(`${st}.open()`); await page.waitForTimeout(700)
    const before = await page.evaluate(`${st}.${w.list}.map(x => x.id)`)
    for (let i = 0; i < 12; i++) await page.evaluate(`${st}.${w.add}()`)
    await page.waitForTimeout(700)
    let g = await read(w.root)
    law(`${w.key}: the tabs are 21px, 3px under the band, in the display face`, g.on.h === 21 && g.padTop === '3px' && /nasalization/i.test(g.font), [g.on.h, g.padTop, g.font])
    law(`${w.key}: the selected tab is ringed on three sides in the window's ink`, g.ring.every((r) => r === `2px ${w.ink}`), g.ring)
    law(`${w.key}: the row overflows and the "+" stands on the window's right edge`, g.sw > g.cw && g.win.r - g.plus.r <= 3 && g.hit, g)
    law(`${w.key}: a bold cream "+" on the ink`, g.plusBg === w.ink && g.plusInk === CREAM && /700/.test(g.bold), [g.plusBg, g.plusInk, g.bold])
    law(`${w.key}: the "+" is square, with a fine line inside its edge`, g.plusRim[0] === '0px' && /0px 0px 0px 3px inset/.test(g.plusRim[1]), g.plusRim)
    law(`${w.key}: a new tab is brought out from behind the "+"`, g.on.r <= g.plus.l && g.on.l >= g.win.l, [g.on, g.plus])
    if (shot) await page.screenshot({ path: `${shot}-${w.key}.png`, clip: { x: Math.max(0, g.win.l - 10), y: Math.max(0, g.win.t - 40), width: Math.min(g.win.w + 20, 1440), height: 150 } })
    const at = g.plus
    await page.mouse.move(g.row.l + 200, g.row.b - 8); await page.mouse.wheel(0, -4000); await page.waitForTimeout(400)
    g = await read(w.root)
    law(`${w.key}: the wheel runs the tabs back, the "+" stays`, g.sl === 0 && g.plus.l === at.l && g.hit, [g.sl, g.plus.l, at.l])
    const n = await page.evaluate(`${st}.${w.list}.length`)
    await page.locator(`${w.root} .dock-tabs__new`).click(); await page.waitForTimeout(700)
    g = await read(w.root)
    law(`${w.key}: a press on it adds a tab and shows it`, (await page.evaluate(`${st}.${w.list}.length`)) === n + 1 && g.sl > 0 && g.on.r <= g.plus.l, [n, g.sl])
    const kept = JSON.stringify(before)
    await page.evaluate(`${st}.${w.list}.map(x => x.id).filter(id => !${kept}.includes(id)).forEach(id => ${st}.${w.drop}(id))`)
    await page.evaluate(`${st}.close()`); await page.waitForTimeout(400)
  }

  // ── the chain over a window that touches the header, lifted or not ──
  const FV = S('flyoutViewers')
  for (const e of [1, 2, 3, 4]) {
    const v = await page.evaluate(`${FV}.spawnEntity({ id: ${e} })`); await page.waitForTimeout(400)
    await page.evaluate(`${FV}.minimize('${v}')`); await page.waitForTimeout(150)
  }
  const top = () => page.evaluate(() => {
    const c = [...document.querySelectorAll('.media-tabs__tab')].map((t) => { const b = t.getBoundingClientRect(); return !!document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2)?.closest('.media-tabs__tab') })
    return { tabs: c, chain: +getComputedStyle(document.querySelector('.media-tabs__chain')).zIndex }
  })
  for (const w of WINDOWS) {
    const st = S(w.key)
    await page.evaluate(`${S('windows')}.setWinSize('${w.key}', { w: 1000, h: 700, meld: true })`)
    await page.evaluate(`${st}.open()`); await page.waitForTimeout(700)
    let t = await top()
    law(`${w.key}: touching the header, it is behind the chain`, t.tabs.length === 4 && t.tabs.every(Boolean), t)
    const f = await page.evaluate(`${FV}.spawnEntity({ id: 5 })`); await page.waitForTimeout(500)
    await page.evaluate(`${S('windows')}.focus('${w.key}')`); await page.waitForTimeout(400)
    t = await top()
    const z = await page.evaluate((r) => +getComputedStyle(document.querySelector(r)).zIndex, w.root)
    law(`${w.key}: lifted over an open window, still behind the chain`, z > 3140 && t.tabs.every(Boolean), [z, t])
    const d = await page.evaluate((r) => { const dot = document.querySelector(r + ' .traffic__dot--red'); const b = dot.getBoundingClientRect(); return dot.contains(document.elementFromPoint((b.left + b.right) / 2, (b.top + b.bottom) / 2)) }, w.root)
    law(`${w.key}: its lights are clear of the chain`, d)
    if (shot) await page.screenshot({ path: `${shot}-${w.key}-chain.png`, clip: { x: 0, y: 0, width: 1440, height: 150 } })
    await page.evaluate(`${S('windows')}.focus('flyout:${f}')`); await page.waitForTimeout(300)
    const zs = await page.evaluate(`[${S('windows')}.zOf('flyout:${f}'), ${S('windows')}.chainZ]`)
    law(`${w.key}: a window focused after it stands over the chain`, zs[0] > zs[1], zs)
    await page.evaluate(`${FV}.close('${f}')`)
    await page.evaluate(`${st}.close()`); await page.waitForTimeout(400)
  }
  law('nothing touches the header: the chain is back at the rail', (await top()).chain === 3125)

  // ── a phone ──
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(700)
  for (const w of WINDOWS) {
    await page.evaluate(`${S(w.key)}.open()`); await page.waitForTimeout(700)
    const g = await read(w.root)
    law(`${w.key}: a phone gets 26px tabs and the "+" on the edge`, g.on.h === 26 && g.win.r - g.plus.r <= 3 && g.hit, g)
    if (shot) await page.screenshot({ path: `${shot}-${w.key}-phone.png` })
    await page.evaluate(`${S(w.key)}.close()`); await page.waitForTimeout(300)
  }

  await page.evaluate(`${FV}.viewers.slice().forEach(v => ${FV}.close(v.id))`)
  await page.evaluate((v) => { if (v === null) localStorage.removeItem('pathos.winSize'); else localStorage.setItem('pathos.winSize', v) }, saved)
  // a link in the feed whose page cannot be previewed answers 422
  const errors = relevantErrors().filter((e) => !/\/page\]?$/.test(e))
  law('no errors', errors.length === 0, errors)
  console.log(bad ? `${bad} FAILED` : 'ALL GREEN')
}
