import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import process from 'node:process'

import { chromium, firefox, webkit } from 'playwright'

import { isCanceledRoutePrefetch, replaceDocument } from './document-test-navigation.mjs'

const type = { chromium, firefox, webkit }[process.env.STAGING_BROWSER || 'chromium']
const baseURL = process.env.STAGING_URL || 'http://127.0.0.1:3100'
const browser = await type.launch()
const artifacts = `artifacts/work-fixes/${type.name()}`
await mkdir(artifacts, { recursive: true })
const errors = []

async function selected(page, name) {
  await page.waitForFunction(name => document.querySelector('[data-case-option][aria-current="true"]')?.getAttribute('aria-label') === name && document.querySelector('h1')?.textContent.includes(name), name)
  await page.waitForFunction(() => [...document.querySelectorAll('.case-anim-target')].every(el => Number(getComputedStyle(el).opacity) > 0.99))
}

async function recordVisibleCases(page) {
  await page.evaluate(() => {
    const recording = { frames: [], frame: 0 }
    window.__workQA = recording
    const names = [...document.querySelectorAll('[data-case-option]')].map(button => button.getAttribute('aria-label'))
    function sample() {
      const title = names.find(name => document.querySelector('h1')?.textContent.includes(name))
      const target = document.querySelector('.case-anim-target')
      if (title && target && Number(getComputedStyle(target).opacity) > 0.99 && recording.frames.at(-1)?.title !== title) {
        const link = document.querySelector('main a[aria-label$="case study"]')
        const image = document.querySelector('[data-case-cover]')
        recording.frames.push({ title, selected: document.querySelector('[data-case-option][aria-current="true"]')?.getAttribute('aria-label'), link: link?.getAttribute('aria-label'), slug: link?.getAttribute('href')?.split('/').at(-1), query: new URL(location.href).searchParams.get('case'), poster: image?.getAttribute('alt'), imageReady: image?.complete && image.naturalWidth > 0 })
      }
      recording.frame = requestAnimationFrame(sample)
    }
    sample()
  })
  return async (expected) => {
    const frames = await page.evaluate(() => {
      const recording = window.__workQA
      cancelAnimationFrame(recording.frame)
      delete window.__workQA
      return recording.frames
    })
    assert.deepEqual(frames.map(frame => frame.title), expected, 'Every requested intermediate project must actually become visible in order')
    for (const frame of frames) {
      assert.equal(frame.selected, frame.title, 'The selected menu item must match the visible project')
      assert.equal(frame.link, `View ${frame.title} case study`, 'The cover link must match the visible project')
      assert.equal(frame.query ?? 'datalane', frame.slug, 'The URL must match the visible project')
      assert.equal(frame.poster, `${frame.title} poster`, 'The poster must match the visible project')
      assert.equal(frame.imageReady, true, 'A fully revealed case must have a loaded poster')
    }
  }
}

async function noise(page, overMedia) {
  await page.waitForFunction(overMedia => document.documentElement.dataset.theme === (overMedia ? 'light' : 'dark'), overMedia)
  const overlay = await page.evaluate(() => {
    const style = getComputedStyle(document.querySelector('[data-page-noise]'))
    return { display: style.display, opacity: style.opacity, zIndex: Number(style.zIndex) }
  })
  assert.notEqual(overlay.display, 'none', 'Noise must remain on the page background and text')
  assert.equal(overlay.opacity, '0.15')
  if (!overMedia) {
    const media = await page.locator('main img, main video').evaluateAll(elements => elements.map((el) => {
      const style = getComputedStyle(el)
      return { position: style.position, zIndex: Number(style.zIndex), background: style.backgroundColor }
    }))
    assert.ok(media.length > 0 && media.every(el => el.position === 'relative' && el.zIndex > overlay.zIndex && el.background === 'rgba(0, 0, 0, 0)'), 'Case images and videos must sit above the grain with transparent backgrounds')
  }
}

try {
  const serverRendered = await browser.newContext({ baseURL, javaScriptEnabled: false })
  const initial = await serverRendered.newPage()
  for (const [query, name] of [['chainviz', 'Chainviz'], ['unknown', 'Datalane'], ['chainviz&case=circus', 'Chainviz']]) {
    await initial.goto(`/work?case=${query}`)
    assert.equal(await initial.getByRole('main').count(), 1, 'Work must expose one main landmark')
    assert.equal(await initial.getByRole('heading', { level: 1, name, exact: true }).count(), 1, 'The requested project must be present before JavaScript runs')
    assert.equal(await initial.getByRole('link', { name: `View ${name} case study` }).count(), 1)
  }
  await serverRendered.close()

  const slow = await browser.newPage({ baseURL })
  let release
  const held = new Promise(resolve => release = resolve)
  await slow.route('**/images/circus/circus.avif', async (route) => {
    await held
    await route.continue()
  })
  await slow.route('**/images/linux-mint/linux-mint.avif', route => route.abort())
  await slow.goto('/work', { waitUntil: 'domcontentloaded' })
  await slow.waitForSelector('[data-header-logo]')
  await slow.locator('[data-case-cover]').evaluate(image => image.decode())
  await selected(slow, 'Datalane')
  await slow.locator('[data-case-option][href="/work/circus"]').click()
  await slow.waitForTimeout(300)
  assert.ok(await slow.locator('[data-case-cover]').evaluate(image => image.naturalWidth && image.alt === 'Datalane poster' && Number(getComputedStyle(image.closest('.case-anim-target')).opacity) > 0.99))
  release()
  await selected(slow, 'Circus')
  assert.ok(await slow.locator('[data-case-cover]').evaluate(image => image.naturalWidth > 0))
  await slow.locator('[data-case-option][href="/work/linux-mint"]').click()
  await selected(slow, 'Linux Mint')
  await slow.getByText('View Linux Mint case study', { exact: true }).click()
  await slow.waitForURL('**/work/linux-mint')
  await slow.close()

  const desktop = await browser.newContext({ baseURL, viewport: { width: 1438, height: 820 } })
  await desktop.addInitScript(() => Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 1 }))
  const page = await desktop.newPage()
  page.on('pageerror', (error) => {
    if (!isCanceledRoutePrefetch(page, error))
      errors.push(error.message)
  })
  await page.clock.install()
  await page.goto('/work')
  await page.waitForSelector('[data-header-logo]')
  await selected(page, 'Datalane')
  await noise(page, true)
  const logo = page.locator('[data-logo-mode="autoplay"] svg')
  await logo.waitFor()
  await page.evaluate(() => {
    for (const hidden of [true, false, true, false]) {
      Object.defineProperty(document, 'hidden', { configurable: true, value: hidden })
      document.dispatchEvent(new Event('visibilitychange'))
    }
    delete document.hidden
  })
  await page.waitForTimeout(250)
  assert.equal(await logo.evaluate(svg => svg.getCurrentTime()), 0, 'Returning to Work must not immediately replay the logo')
  assert.equal(await page.evaluate(() => document.documentElement.scrollHeight), 820, 'The menu must not add phantom scroll space at the recorded viewport')
  for (const [key, name] of [['ArrowUp', 'Datalane'], ['ArrowDown', 'Circus'], ['ArrowUp', 'Datalane'], ['Shift+ArrowDown', 'Datalane']]) {
    await page.keyboard.press(key)
    await selected(page, name)
    if (key === 'ArrowDown' && name === 'Circus')
      assert.ok(await page.getByRole('link', { name, exact: true }).evaluate(el => el === document.activeElement), 'Arrow navigation must focus the selected project')
  }
  await page.locator('main').dispatchEvent('keydown', { key: 'ArrowDown', repeat: true })
  await selected(page, 'Datalane')
  const cover = await page.getByRole('link', { name: 'View Datalane case study' }).boundingBox()
  await page.mouse.move(cover.x + cover.width / 2, cover.y + cover.height / 2)
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000))
  const keyQueue = await recordVisibleCases(page)
  await page.keyboard.press('ArrowDown')
  await page.clock.runFor(50)
  await page.keyboard.press('ArrowDown')
  await page.clock.runFor(800)
  await selected(page, 'Stars+Honey')
  assert.ok(await page.getByRole('link', { name: 'Stars+Honey', exact: true }).evaluate(el => el === document.activeElement), 'Queued arrow navigation must focus the final selected project')
  await keyQueue(['Datalane', 'Circus', 'Stars+Honey'])
  await page.getByRole('link', { name: 'Datalane', exact: true }).click()
  await page.clock.runFor(800)
  await selected(page, 'Datalane')
  const smallPixels = await recordVisibleCases(page)
  for (let sample = 0; sample < 3; sample++) {
    await page.locator('main').dispatchEvent('wheel', { deltaY: 40 })
    await page.clock.runFor(20)
  }
  await page.clock.runFor(800)
  assert.equal(await page.locator('[data-case-option][aria-current="true"]').getAttribute('aria-label'), 'Stars+Honey', 'Small pixel movement must retain the remainder for the next distance step')
  await selected(page, 'Stars+Honey')
  await smallPixels(['Datalane', 'Circus', 'Stars+Honey'])
  await page.getByRole('link', { name: 'Datalane', exact: true }).click()
  await page.clock.runFor(800)
  await selected(page, 'Datalane')
  const shortTail = await recordVisibleCases(page)
  for (const deltaY of [120, 100, 90]) {
    await page.locator('main').dispatchEvent('wheel', { deltaY })
    await page.clock.runFor(32)
  }
  await page.clock.runFor(500)
  assert.equal(await page.locator('[data-case-option][aria-current="true"]').getAttribute('aria-label'), 'Circus', 'An ended declining tail must not drain delayed case requests')
  await selected(page, 'Circus')
  await shortTail(['Datalane', 'Circus'])
  await page.getByRole('link', { name: 'Datalane', exact: true }).click()
  await page.clock.runFor(800)
  await selected(page, 'Datalane')
  for (let sample = 0; sample < 3; sample++) {
    await page.locator('main').dispatchEvent('wheel', { deltaY: 40 })
    await page.clock.runFor(20)
  }
  await page.getByRole('link', { name: 'Stars+Honey', exact: true }).click()
  await page.clock.runFor(1200)
  assert.equal(await page.locator('[data-case-option][aria-current="true"]').getAttribute('aria-label'), 'Stars+Honey', 'An explicit menu selection must cancel pending wheel distance')
  await selected(page, 'Stars+Honey')
  await page.getByRole('link', { name: 'Datalane', exact: true }).click()
  await page.clock.runFor(800)
  await selected(page, 'Datalane')
  for (let sample = 0; sample < 3; sample++) {
    await page.locator('main').dispatchEvent('wheel', { deltaY: 40 })
    await page.clock.runFor(20)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.clock.runFor(1200)
  assert.equal(await page.locator('[data-case-option][aria-current="true"]').getAttribute('aria-label'), 'Circus', 'Pending desktop wheel distance must not flush after resizing to mobile')
  await selected(page, 'Circus')
  await page.setViewportSize({ width: 1438, height: 820 })
  await page.getByRole('link', { name: 'Datalane', exact: true }).click()
  await page.clock.runFor(800)
  await selected(page, 'Datalane')
  for (const gap of [100, 50]) {
    const visible = await recordVisibleCases(page)
    await page.mouse.wheel(0, 100)
    await page.clock.runFor(gap)
    await page.mouse.wheel(0, 100)
    await page.clock.runFor(800)
    assert.equal(await page.locator('[data-case-option][aria-current="true"]').getAttribute('aria-label'), 'Stars+Honey', `Two wheel notches ${gap}ms apart must both be preserved`)
    await selected(page, 'Stars+Honey')
    await visible(['Datalane', 'Circus', 'Stars+Honey'])
    await page.getByRole('link', { name: 'Datalane', exact: true }).click()
    await page.clock.runFor(800)
    await selected(page, 'Datalane')
  }
  const rapidBurst = await recordVisibleCases(page)
  for (let notch = 0; notch < 3; notch++) {
    await page.locator('main').dispatchEvent('wheel', { deltaY: 100 })
    await page.clock.runFor(20)
  }
  await page.clock.runFor(1000)
  assert.equal(await page.locator('[data-case-option][aria-current="true"]').getAttribute('aria-label'), 'Linux Mint', 'Three rapid pixel-mode notches must keep all three case requests')
  await selected(page, 'Linux Mint')
  await rapidBurst(['Datalane', 'Circus', 'Stars+Honey', 'Linux Mint'])
  await page.getByRole('link', { name: 'Datalane', exact: true }).click()
  await page.clock.runFor(800)
  await selected(page, 'Datalane')
  const smallNotches = await recordVisibleCases(page)
  for (let notch = 0; notch < 5; notch++) {
    await page.locator('main').dispatchEvent('wheel', { deltaY: 3, deltaMode: 1 })
    await page.clock.runFor(220)
  }
  await page.clock.runFor(400)
  assert.equal(await page.locator('[data-case-option][aria-current="true"]').getAttribute('aria-label'), 'Chainviz', 'Five separated small line-mode notches must produce five case changes')
  await selected(page, 'Chainviz')
  await smallNotches(['Datalane', 'Circus', 'Stars+Honey', 'Linux Mint', 'Shareio', 'Chainviz'])
  await page.getByRole('link', { name: 'Datalane', exact: true }).click()
  await page.clock.runFor(800)
  await selected(page, 'Datalane')
  const momentum = await recordVisibleCases(page)
  for (const deltaY of [120, 100, 90, 80, 70, 60, 55, 50, 45, 40, 35, 30, 27, 24, 21, 18, 16, 14, 12, 10, 8, 6, 4, 2, 1]) {
    await page.locator('main').dispatchEvent('wheel', { deltaY })
    await page.clock.runFor(32)
  }
  assert.equal(await page.locator('[data-case-option][aria-current="true"]').getAttribute('aria-label'), 'Circus', 'A monotonic fading trackpad tail must not invent extra case changes')
  await selected(page, 'Circus')
  await momentum(['Datalane', 'Circus'])
  await page.locator('main').dispatchEvent('wheel', { deltaY: 100 })
  await page.clock.runFor(500)
  await selected(page, 'Stars+Honey')
  await page.clock.resume()
  await page.getByRole('link', { name: 'Datalane', exact: true }).click()
  await selected(page, 'Datalane')
  for (const [delta, name] of [[100, 'Circus'], [-100, 'Datalane'], [100, 'Circus'], [-100, 'Datalane']]) {
    await page.mouse.wheel(0, delta)
    await selected(page, name)
    assert.equal(await page.evaluate(() => scrollY), 0, 'Alternating gestures must change cases without scrolling a layout gap')
  }
  await page.mouse.wheel(0, 40)
  await page.waitForTimeout(250)
  await selected(page, 'Datalane')
  // Keep gesture timing deterministic across browser engines.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000))
  const fade = page.evaluate(async () => {
    let outgoing = false
    let incoming = false
    const deadline = performance.now() + 1500
    while (performance.now() < deadline) {
      const title = document.querySelector('h1').textContent
      const opacity = Number(getComputedStyle(document.querySelector('.case-anim-target')).opacity)
      outgoing ||= title.includes('Datalane') && opacity > 0 && opacity < 0.95
      incoming ||= title.includes('Circus') && opacity > 0 && opacity < 0.95
      if (incoming && title.includes('Circus') && opacity > 0.99)
        break
      await new Promise(resolve => requestAnimationFrame(resolve))
    }
    return { outgoing, incoming }
  })
  await page.mouse.wheel(0, 100)
  await page.clock.runFor(100)
  await page.waitForFunction(() => document.querySelector('[data-case-option][aria-current="true"]')?.getAttribute('aria-label') === 'Circus')
  for (const delta of [80, 60, 45, 30, 20, 12, 6, 3, 1]) {
    await page.locator('main').dispatchEvent('wheel', { deltaY: delta })
    await page.clock.runFor(32)
  }
  await page.clock.resume()
  assert.deepEqual(await fade, { outgoing: true, incoming: true }, 'Wheel selection must fade the outgoing and incoming project')
  await selected(page, 'Circus')
  assert.equal(await page.evaluate(() => scrollY), 0, 'Wheel selection must not move the page when content fits')
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000))
  await page.mouse.wheel(0, -100)
  await page.clock.runFor(400)
  await selected(page, 'Datalane')
  await page.mouse.wheel(0, 100)
  await page.clock.runFor(16)
  await page.mouse.wheel(0, -100)
  await page.clock.runFor(400)
  await selected(page, 'Datalane')
  for (let tick = 0; tick < 9; tick++) {
    await page.locator('main').dispatchEvent('wheel', { deltaY: 100 })
    await page.clock.runFor(100)
  }
  await page.clock.runFor(400)
  await selected(page, 'Chainviz')
  await page.locator('main').dispatchEvent('wheel', { deltaY: -1, deltaMode: 2 })
  await page.clock.runFor(400)
  await selected(page, 'Shareio')
  await page.locator('main').dispatchEvent('wheel', { deltaY: -4, deltaMode: 1 })
  await page.clock.runFor(400)
  await selected(page, 'Linux Mint')
  await page.locator('main').dispatchEvent('wheel', { deltaY: -100 })
  await page.clock.runFor(400)
  await selected(page, 'Stars+Honey')
  for (let tick = 0; tick < 90; tick++) {
    await page.locator('main').dispatchEvent('wheel', { deltaX: -[8, 12, 10, 9, 15][tick % 5] })
    await page.clock.runFor(16)
  }
  await page.clock.runFor(400)
  await selected(page, 'Datalane')
  for (let tick = 0; tick < 90; tick++) {
    await page.locator('main').dispatchEvent('wheel', { deltaY: [8, 12, 10, 9, 15][tick % 5] })
    await page.clock.runFor(16)
  }
  await page.clock.runFor(400)
  await selected(page, 'Chainviz')
  await page.clock.resume()
  await page.getByRole('link', { name: 'Datalane', exact: true }).click()
  await selected(page, 'Datalane')

  for (const delay of [30, 60]) {
    await page.evaluate(async (delay) => {
      document.querySelector('[data-case-option][aria-label="Stars+Honey"]').click()
      await new Promise(resolve => setTimeout(resolve, delay))
      document.querySelector('[data-case-option][aria-label="Datalane"]').click()
    }, delay)
    await selected(page, 'Datalane')
  }

  await page.getByRole('link', { name: 'Chainviz', exact: true }).click()
  await selected(page, 'Chainviz')
  await page.keyboard.press('ArrowDown')
  await selected(page, 'Chainviz')
  await page.getByRole('link', { name: 'View Chainviz case study' }).click()
  await page.waitForURL('**/work/chainviz')
  await noise(page, false)
  await page.locator('main img').first().evaluate(el => el.decode())
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${artifacts}/case-clean-media.png` })
  await page.getByRole('link', { name: 'Close', exact: true }).filter({ visible: true }).first().click()
  await page.waitForURL('**/work?case=chainviz')
  await selected(page, 'Chainviz')
  await noise(page, true)
  await page.goBack()
  await page.waitForURL('**/work/chainviz')
  await page.goBack()
  await selected(page, 'Chainviz')
  await replaceDocument(page, () => page.reload())
  await selected(page, 'Chainviz')
  await page.getByRole('link', { name: 'Work', exact: true }).click()
  await selected(page, 'Datalane')
  await page.getByRole('link', { name: 'Pricing', exact: true }).click()
  await page.waitForURL('**/pricing')
  await page.getByRole('link', { name: 'Work', exact: true }).click()
  await selected(page, 'Datalane')

  for (const name of ['Datalane', 'Circus', 'Stars+Honey', 'Linux Mint', 'Shareio', 'Chainviz']) {
    await page.getByRole('link', { name, exact: true }).click()
    await selected(page, name)
    await page.getByRole('link', { name: `View ${name} case study` }).click()
    await noise(page, false)
    const externalLinks = await page.locator('main a[href^="http"]').evaluateAll(links => links.map(link => ({ target: link.target, rel: link.rel })))
    assert.ok(externalLinks.length > 0 && externalLinks.every(({ target, rel }) => target === '_blank' && /\bnoopener\b/.test(rel) && /\bnoreferrer\b/.test(rel)), `${name} external links must open safely in a new tab`)
    if (name === 'Datalane') {
      for (const file of ['37-v2.avif', '39-right-v2.avif']) {
        const image = page.locator(`main img[src*="${file}"]`)
        assert.equal(await image.count(), 1, `The replacement ${file} must be used once`)
        await image.scrollIntoViewIfNeeded()
        await image.waitFor({ state: 'visible' })
        await page.waitForFunction(file => document.querySelector(`main img[src*="${file}"]`)?.complete && document.querySelector(`main img[src*="${file}"]`)?.naturalWidth > 0, file)
        await image.evaluate(el => el.decode())
      }
      const pairs = await page.locator('[data-case-media] > .grid').evaluateAll(grids => grids.filter(grid => grid.children.length === 2).length)
      assert.equal(pairs, 7, 'The seven Datalane pairs must stay split, including pairs with video frames')
      const left = await page.getByAltText('ABC Oracle and Geist Mono type specimens').boundingBox()
      const right = await page.getByAltText('Datalane data receipt on blue').boundingBox()
      assert.ok(left && right && Math.abs(left.y - right.y) < 1 && Math.abs(right.x - left.x - left.width) < 1, 'Datalane shot 8 must show two images without a gap on desktop')
    }
    if (name === 'Circus')
      assert.equal(await page.getByRole('link', { name: 'Website', exact: true }).getAttribute('href'), 'https://www.circus-group.com/')
    await page.getByRole('link', { name: 'Close', exact: true }).filter({ visible: true }).first().click()
    await selected(page, name)
  }
  await page.screenshot({ path: `${artifacts}/work-desktop.png` })
  for (const viewport of [{ width: 1024, height: 400 }, { width: 1024, height: 600 }, { width: 1440, height: 600 }]) {
    await page.setViewportSize(viewport)
    await page.getByRole('link', { name: 'Stars+Honey', exact: true }).click()
    await selected(page, 'Stars+Honey')
    await page.waitForTimeout(300)
    if (viewport.height === 400) {
      const cover = await page.getByRole('link', { name: 'View Stars+Honey case study' }).boundingBox()
      await page.mouse.move(cover.x + cover.width / 2, Math.min(cover.y + 100, viewport.height - 20))
      await page.mouse.wheel(0, 140)
      await page.waitForFunction(() => scrollY > 0)
      await page.waitForFunction(() => !document.documentElement.classList.contains('lenis-smooth'))
      assert.ok(await page.evaluate(() => scrollY) > 0, 'Wheel must scroll overflowing project content before switching cases')
      await selected(page, 'Stars+Honey')
      assert.equal(await page.getByRole('link', { name: 'Stars+Honey', exact: true }).evaluate(el => el.parentElement.getBoundingClientRect().top), 10, 'CSS sticky must keep the case menu visible in short windows')
    }
    const headerBefore = await page.locator('.site-header').boundingBox()
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight))
    await page.waitForTimeout(400)
    const bounds = await page.evaluate(() => {
      const details = document.querySelectorAll('.case-anim-target')[2].getBoundingClientRect()
      const cover = document.querySelector('.case-anim-target img').getBoundingClientRect()
      const menu = document.querySelector('[data-case-option]').parentElement.getBoundingClientRect()
      return { y: scrollY, details: details.toJSON(), cover: cover.toJSON(), menu: menu.toJSON(), height: innerHeight }
    })
    assert.ok(bounds.details.bottom <= bounds.height + 1 && bounds.cover.bottom <= bounds.height + 1, `Short viewport must expose all project content: ${JSON.stringify(bounds)}`)
    assert.ok(bounds.menu.bottom <= bounds.details.top, `Pinned project titles must not overlap details: ${JSON.stringify(bounds)}`)
    const headerAfter = await page.locator('.site-header').boundingBox()
    assert.ok(Math.abs(headerAfter.y - headerBefore.y) < 1, 'The right navigation must remain fixed while Work scrolls')
    const pricing = await page.getByRole('link', { name: 'Pricing', exact: true }).boundingBox()
    assert.ok(pricing.y >= 0 && pricing.y + pricing.height <= viewport.height, 'Navigation links must remain visible in short windows')
    await page.screenshot({ path: `${artifacts}/short-${viewport.width}-${viewport.height}.png` })
    await page.evaluate(() => scrollTo(0, 0))
  }
  await page.setViewportSize({ width: 1024, height: 300 })
  await page.evaluate(() => scrollTo(0, 0))
  await page.waitForTimeout(400)
  const sidebar = await page.locator('.site-header').boundingBox()
  await page.mouse.move(sidebar.x + sidebar.width / 2, 150)
  await page.mouse.wheel(0, 400)
  await page.waitForTimeout(400)
  assert.ok(await page.locator('.site-header').evaluate(el => el.scrollTop) > 0, 'An extra-short sidebar must allow its own content to scroll')
  assert.equal(await page.evaluate(() => scrollY), 0, 'Scrolling inside the sidebar must not move the page')
  await desktop.close()

  const touchDesktop = await browser.newContext({ baseURL, viewport: { width: 1440, height: 900 }, hasTouch: true })
  const touchPage = await touchDesktop.newPage()
  touchPage.on('pageerror', error => errors.push(error.message))
  await touchPage.goto('/work')
  await touchPage.waitForSelector('[data-header-logo]')
  await selected(touchPage, 'Datalane')
  await touchPage.keyboard.press('ArrowDown')
  await touchPage.locator('main').dispatchEvent('wheel', { deltaY: 300 })
  await touchPage.waitForTimeout(700)
  await selected(touchPage, 'Datalane')
  await touchDesktop.close()

  for (const reducedMotion of ['no-preference', 'reduce']) {
    const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 650 }, hasTouch: true, reducedMotion })
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/work')
    await page.waitForSelector('[data-header-logo]')
    await selected(page, 'Datalane')
    const client = type === chromium ? await context.newCDPSession(page) : null
    async function swipe(x, y = 0, cancel = false, settle = true) {
      if (!client && !settle)
        await page.waitForTimeout(120)
      const cover = page.locator('.case-anim-target a')
      const box = await cover.boundingBox()
      const start = { x: box.x + box.width / 2 - x / 2, y: box.y + 100 }
      if (client) {
        await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] })
        for (let step = 1; step <= 6; step++) {
          await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: start.x + x * step / 6, y: start.y + y * step / 6 }] })
          await page.waitForTimeout(20)
        }
        await client.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] })
      }
      else {
        // Other engines expose taps only; exercise touch-event sequences directly.
        await cover.evaluate((el, { start, x, y, cancel }) => {
          function touch(type, progress) {
            const point = { identifier: 1, clientX: start.x + x * progress, clientY: start.y + y * progress }
            const event = new Event(type, { bubbles: true, cancelable: true })
            Object.assign(event, { touches: type === 'touchend' || type === 'touchcancel' ? [] : [point], changedTouches: [point] })
            el.dispatchEvent(event)
          }
          touch('touchstart', 0)
          for (let step = 1; step <= 6; step++)
            touch('touchmove', step / 6)
          touch(cancel ? 'touchcancel' : 'touchend', 1)
        }, { start, x, y, cancel })
        if (!cancel && Math.abs(x) >= 10 && Math.abs(x) > Math.abs(y) * 1.2)
          await cover.dispatchEvent('click', { detail: 1 })
      }
      if (settle)
        await page.waitForTimeout(650)
      assert.equal(new URL(page.url()).pathname, '/work', 'Swiping must not open the case')
    }
    await swipe(140)
    await selected(page, 'Datalane')
    await swipe(-25)
    await selected(page, 'Datalane')
    await swipe(-65)
    await selected(page, 'Datalane')
    await page.locator('.case-anim-target a').click()
    await page.waitForURL('**/work/datalane')
    const left = await page.getByAltText('ABC Oracle and Geist Mono type specimens').boundingBox()
    const right = await page.getByAltText('Datalane data receipt on blue').boundingBox()
    assert.ok(left && right && Math.abs(right.y - left.y - left.height) < 1, 'Datalane shot 8 must stack its two images without a gap on mobile')
    await page.getByRole('link', { name: 'Close', exact: true }).filter({ visible: true }).first().click()
    await selected(page, 'Datalane')
    await swipe(-140, 0, true)
    await selected(page, 'Datalane')
    const rapidCases = await recordVisibleCases(page)
    for (let index = 0; index < 5; index++)
      await swipe(-140, 0, false, false)
    await selected(page, 'Chainviz')
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)))
    await rapidCases(['Datalane', 'Circus', 'Stars+Honey', 'Linux Mint', 'Shareio', 'Chainviz'])
    for (let index = 0; index < 5; index++)
      await swipe(140, 0, false, false)
    await selected(page, 'Datalane')
    const initialY = await page.evaluate(() => scrollY)
    for (const name of ['Circus', 'Stars+Honey', 'Linux Mint', 'Shareio', 'Chainviz']) {
      await swipe(-140, 45)
      await selected(page, name)
      assert.ok(Math.abs(await page.evaluate(() => scrollY) - initialY) <= 1, 'A slightly diagonal horizontal swipe must not jerk the page vertically')
    }
    const title = await page.getByRole('link', { name: 'Chainviz', exact: true }).boundingBox()
    assert.ok(title.x >= 9 && title.x + title.width <= 381, 'Swiping must reveal the selected project title')
    await swipe(-140)
    await selected(page, 'Chainviz')
    await swipe(140)
    await selected(page, 'Shareio')
    await swipe(20, -100)
    await selected(page, 'Shareio')
    if (client)
      assert.ok(await page.evaluate(() => scrollY) > 0, 'Vertical touch scrolling must remain native')
    await page.screenshot({ path: `${artifacts}/swipe-${reducedMotion}.png` })
    await page.locator('.case-anim-target a').tap()
    await page.waitForURL('**/work/shareio')
    await noise(page, false)
    await page.getByRole('link', { name: 'Close', exact: true }).filter({ visible: true }).first().tap()
    await selected(page, 'Shareio')
    await noise(page, true)
    await context.close()
  }
  assert.deepEqual(errors, [])
  console.log(`Work checks passed in ${type.name()}: server-rendered selection, main landmark, desktop keyboard/wheel, rapid switching, Close/Back/reload, short-window content, touch swipes and case noise.`)
}
finally {
  await browser.close()
}
