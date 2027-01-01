// THE THREE GREY WINDOWS (identity, dashboard, navigation stack): one head
// (lights left, name in the middle, the rest right), one dark grey contrast,
// the creation windows' double lips, one inner corner. From the driver's folder:
//
//   node driver.mjs run ../../../dashboard/test/grey-windows.mjs
//   SHOT=<prefix> saves pictures
const S = (name) => `document.querySelector('#q-app').__vue_app__.config.globalProperties.$pinia._s.get('${name}')`
const INK = 'rgb(66, 66, 66)'
const CORNER = '6px'
// every brown and orange the windows used to wear as their own ink
const OLD = ['rgb(78, 52, 46)', 'rgb(161, 136, 127)', 'rgb(121, 85, 72)', 'rgb(141, 110, 99)', 'rgb(230, 81, 0)', 'rgb(245, 124, 0)', 'rgb(255, 204, 128)', 'rgb(255, 243, 224)', 'rgb(0, 130, 156)']
const WINDOWS = [
  { key: 'identity', root: '.identity-dock', open: `${S('identity')}.open()`, close: `${S('identity')}.close()`, lights: 3, corners: ['0px', '10px', '0px', '0px'], inner: '.identity-dock__card, .identity-dock__well, .identity-dock__org, .identity-dock__btn, .identity-dock__storage-row, .identity-dock__eye, .trash-panel, .agent-key, .lang' },
  { key: 'dashboard', root: '.dashboard-dock', open: `${S('dashboard')}.open()`, close: `${S('dashboard')}.close()`, lights: 3, corners: ['10px', '0px', '0px', '0px'], inner: '.dashboard-dock__well, .dashboard-dock__edit' },
  { key: 'stack', root: '.stack-panel', open: `${S('windows')}.restorePanel('stack')`, close: `${S('windows')}.minimizePanel('stack')`, lights: 1, corners: ['0px', '0px', '10px', '10px'], inner: '.stack-list, .side-item' }
]
let bad = 0
const law = (name, ok, note = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ' :: ' + JSON.stringify(note)}`) }

const READ = ({ root, inner, old }) => {
  const w = document.querySelector(root)
  if (!w) return null
  const box = (e) => e.getBoundingClientRect()
  const cs = (e, p) => getComputedStyle(e, p)
  const W = box(w); const head = w.querySelector('.window-head')
  const title = box(head.querySelector('.window-head__title')); const name = box(head.querySelector('.window-head__name'))
  const dots = [...head.querySelectorAll('.traffic__dot')].map(box)
  const info = [...head.querySelector('.window-head__info').children].map(box)
  const bands = [...w.querySelectorAll('.dock-window__frieze')]
  const c = cs(w)
  return {
    dots: dots.length,
    dotL: dots[0].left - W.left,
    off: Math.abs((name.left + name.right) / 2 - (W.left + W.right) / 2),
    titleW: title.width,
    infoR: info.length ? W.right - info[info.length - 1].right : null,
    clear: dots[dots.length - 1].right <= name.left && info.every((i) => i.left >= name.right),
    ink: cs(head.querySelector('.window-head__title')).color,
    bands: bands.map((b) => [cs(b, '::before').backgroundColor, cs(b).paddingTop, cs(b, '::after').backgroundSize, cs(b, '::after').backgroundImage.includes('rgb(117, 117, 117)')]),
    corners: [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius],
    inner: [...w.querySelectorAll(inner)].map((e) => [e.className, cs(e).borderTopLeftRadius]).filter((r) => r[1] !== '6px'),
    innerN: w.querySelectorAll(inner).length,
    // the window's own parts; an element shown inside (chip, mini, face) keeps its colours
    stray: [...w.querySelectorAll('*')].filter((e) => !e.closest('.micro-chip, .mini-panel, .entity-avatar, .side-item, .auth-form, svg')).flatMap((e) => {
      const s = cs(e); return [s.color, s.backgroundColor, s.borderTopColor].filter((v) => old.includes(v)).map((v) => e.className + ' ' + v)
    }).slice(0, 5)
  }
}

export default async ({ page, relevantErrors }) => {
  const shot = process.env.SHOT
  for (const [vw, vh] of [[1440, 900], [375, 812]]) {
    const phone = vw < 601
    await page.setViewportSize({ width: vw, height: vh })
    await page.goto('http://localhost:8080/#/feed'); await page.reload(); await page.waitForTimeout(3500)
    await page.evaluate(`${S('flyoutViewers')}.viewers.slice().forEach(v => ${S('flyoutViewers')}.close(v.id))`)
    for (const w of WINDOWS) {
      await page.evaluate(w.open); await page.waitForTimeout(1800)
      const g = await page.evaluate(READ, { root: w.root, inner: w.inner, old: OLD })
      const at = `${w.key} @${vw}`
      if (!g) { law(`${at}: it opens`, false); continue }
      law(`${at}: ${w.lights} light(s) at the left`, g.dots === w.lights && g.dotL >= 4 && g.dotL <= 14, g)
      law(`${at}: the name is in the middle, the rest at the right, nothing overlaps`, g.off <= 1.5 && g.titleW > 30 && g.clear && g.infoR <= 14, g)
      law(`${at}: the name is dark grey`, g.ink === INK, g.ink)
      law(`${at}: each band is dark grey with the double lips`, g.bands.length === (w.key === 'stack' ? 2 : 1) && g.bands.every((b) => b[0] === INK && b[1] === '3px' && b[2].startsWith('100% 3px') && b[3]), g.bands)
      if (!phone) law(`${at}: the window's corners`, JSON.stringify(g.corners) === JSON.stringify(w.corners), g.corners)
      law(`${at}: everything inside turns at ${CORNER}`, g.innerN > 0 && !g.inner.length, g.inner.slice(0, 5))
      law(`${at}: no brown, orange or teal left in its own parts`, !g.stray.length, g.stray)
      if (shot) await page.screenshot({ path: `${shot}-${w.key}-${vw}.png` })
      await page.evaluate(w.close); await page.waitForTimeout(400)
    }
  }
  const errs = relevantErrors().filter((e) => !/403.*\/api\/uploads\/|404.*agent-key/.test(e))
  law('no console errors', !errs.length, errs.slice(0, 3))
  console.log(bad ? `${bad} FAILED` : 'ALL GREEN')
  if (bad) process.exitCode = 1
}
