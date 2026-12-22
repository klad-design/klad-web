import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import process from 'node:process'

import { chromium, firefox, webkit } from 'playwright'

import { assertInversion } from './assert-inversion.mjs'
import { isCanceledRoutePrefetch, replaceDocument } from './document-test-navigation.mjs'

const type = { chromium, firefox, webkit }[process.env.STAGING_BROWSER || 'chromium']
const baseURL = process.env.STAGING_URL || 'http://127.0.0.1:3100'
const browser = await type.launch()
const artifacts = `artifacts/case-motion/${type.name()}`
await mkdir(artifacts, { recursive: true })
const errors = []
const datalaneMedia = 'https://klad.b-cdn.net/datalane/case'
const datalaneVideos = [
  ['01', '5'],
  ['02', '11'],
  ['03', '12-top-left'],
  ['04', '21'],
  ['05', '17-left'],
  ['06', '29-left'],
  ['07', '31'],
  ['08', '27-right'],
  ['09', '6'],
  ['10', '38'],
  ['11', '12-bottom-right'],
  ['12', '23'],
]

async function scrollReveal(page, section, fraction) {
  await section.evaluate((element, fraction) => {
    scrollTo({ top: element.getBoundingClientRect().top + scrollY - innerHeight * fraction, behavior: 'instant' })
  }, fraction)
  await page.waitForTimeout(200)
}

try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ baseURL, viewport: { width, height: 900 }, hasTouch: width < 768 })
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/work')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(600)
    const cover = page.getByRole('link', { name: 'View Datalane case study', exact: true })
    assert.equal(await cover.locator('img').getAttribute('src'), `${datalaneMedia}/preview.avif`)
    const recording = page.evaluate(() => new Promise((resolve) => {
      const transitions = new Set()
      const samples = []
      let invalidMediaLayer = false
      const deadline = performance.now() + 10000
      let end
      function capture() {
        const title = document.querySelector('.case-study > header > div:nth-child(2)')
        if (!title)
          return
        end ??= performance.now() + 2100
        const section = document.querySelector('[data-case-reveal]:has(img, video)')
        if (section) {
          const layer = getComputedStyle(section.firstElementChild)
          const noise = getComputedStyle(document.querySelector('[data-page-noise]'))
          if (!(Number(layer.zIndex) > Number(noise.zIndex)) || layer.overflow !== 'clip' || layer.opacity !== '1' || layer.backgroundColor !== 'rgba(0, 0, 0, 0)')
            invalidMediaLayer = true
        }
        const style = getComputedStyle(title)
        samples.push({ opacity: Number(style.opacity), blur: style.filter === 'none' ? 0 : Number.parseFloat(style.filter.slice(5)), y: new DOMMatrix(style.transform).f })
      }
      const observer = new MutationObserver(capture)
      observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] })
      function sample() {
        for (const animation of document.getAnimations()) {
          if (animation.effect?.pseudoElement?.includes('view-transition'))
            transitions.add(animation.effect.pseudoElement)
        }
        capture()
        if (performance.now() < (end ?? deadline)) {
          requestAnimationFrame(sample)
        }
        else {
          observer.disconnect()
          resolve({ transitions: [...transitions], samples, invalidMediaLayer })
        }
      }
      sample()
    }))
    await cover.click()
    await page.waitForURL('**/work/datalane')
    const opening = await recording
    assert.equal(opening.invalidMediaLayer, false, 'The media wrapper must stay transparent and above the grain throughout the reveal')
    assert.deepEqual(opening.transitions, [], 'Case opening must use normal navigation without a fullscreen transition')
    assert.ok(opening.samples.some(frame => frame.opacity < 0.25 && frame.blur > 5 && frame.y > 15), 'Case content must start softly blurred, faded and slightly lowered')
    assert.ok(opening.samples.some(frame => frame.opacity > 0.1 && frame.opacity < 0.95 && frame.blur > 0 && frame.y > 0), 'Case opening must reveal content through intermediate fade, blur and position states')
    assert.ok(opening.samples.at(-1).opacity === 1 && opening.samples.at(-1).blur === 0 && opening.samples.at(-1).y === 0, 'The opening reveal must settle fully')
    assert.equal(await page.locator('.page-imprints').isVisible(), false)
    assert.equal(await page.locator('main video').count(), datalaneVideos.length)
    const images = await page.locator('[data-case-media] img').evaluateAll(images => images.map(img => [img.src, img.srcset]))
    assert.equal(images.length, 39)
    assert.ok(images.every(([src, srcset]) => src.startsWith(`${datalaneMedia}/`) && src.endsWith('.avif') && srcset.includes('-960.avif 960w') && srcset.split(', ').every(candidate => candidate.startsWith(`${datalaneMedia}/`))), 'All Datalane candidates must use Bunny')
    const first = page.locator('[data-case-media] img').first()
    await first.evaluate(image => image.decode())
    assert.equal(await first.evaluate(image => image.currentSrc), `${datalaneMedia}/1-${width === 390 ? 960 : 1600}.avif`)
    assert.ok(await page.locator('main video[src]').count() < 2, 'Datalane videos must load lazily')

    const close = page.locator('.case-close')
    await assertInversion(page, close, 'cursor')
    const closeStyle = await close.evaluate(el => ({ padding: getComputedStyle(el).padding, background: getComputedStyle(el).backgroundColor, position: getComputedStyle(el).position }))
    assert.deepEqual(closeStyle, { padding: '0px', background: 'rgba(0, 0, 0, 0)', position: width < 768 ? 'absolute' : 'fixed' })
    const controlTops = await page.locator('.case-close a > span, main > header > div:first-child a > span').evaluateAll(elements => elements.map(el => el.getBoundingClientRect().top))
    assert.ok(Math.max(...controlTops) - Math.min(...controlTops) < 1, `Close, Previous and Next must align at the top: ${controlTops}`)
    const before = await close.boundingBox()
    const section = page.locator('[data-case-reveal]').nth(3)
    const image = section.locator('img')
    assert.equal(await image.evaluate(el => getComputedStyle(el).filter), 'blur(6px)', 'Upcoming content starts softly blurred')
    await scrollReveal(page, section, 0.8)
    const middle = await image.evaluate(el => ({ blur: Number.parseFloat(getComputedStyle(el).filter.slice(5)), opacity: Number(getComputedStyle(el).opacity) }))
    assert.ok(middle.blur > 0 && middle.blur < 6 && middle.opacity > 0.4 && middle.opacity < 1, 'Scrolling must progressively sharpen content through intermediate states')
    await page.screenshot({ path: `${artifacts}/reveal-mid-${width}.png` })
    await scrollReveal(page, section, 0.6)
    assert.equal(await image.evaluate(el => getComputedStyle(el).filter), 'blur(0px)')
    const after = await close.boundingBox()
    if (width < 768)
      assert.ok(after.y + after.height < 0, 'Mobile Close must scroll away with the case header')
    else
      assert.ok(Math.abs(before.y - after.y) < 1 && Math.abs(before.x - after.x) < 1, 'Desktop Close must remain fixed while the case scrolls')
    await page.screenshot({ path: `${artifacts}/reveal-clear-${width}.png` })
    const textSection = page.locator('[data-case-reveal]:not(:has(img, video))').nth(1)
    await scrollReveal(page, textSection, 0.8)
    const textBlur = await textSection.locator(':scope > div').evaluate(el => Number.parseFloat(getComputedStyle(el).filter.slice(5)))
    assert.ok(textBlur > 0 && textBlur < 6, 'Upcoming text must sharpen progressively too')
    await scrollReveal(page, textSection, 0.6)
    assert.equal(await textSection.locator(':scope > div').evaluate(el => getComputedStyle(el).filter), 'blur(0px)')

    for (const [clip, poster] of datalaneVideos) {
      const posterURL = `${datalaneMedia}/${poster}-${poster.includes('-') ? 960 : 1600}.avif`
      const video = page.locator(`video[poster="${posterURL}"]`)
      await video.scrollIntoViewIfNeeded()
      await page.waitForFunction((poster) => {
        const video = document.querySelector(`video[poster="${poster}"]`)
        return video.currentTime > 0 && !video.paused && video.videoWidth > 0
      }, posterURL)
      assert.equal(await video.getAttribute('src'), `${datalaneMedia}/F%20${clip}.mp4`)
      assert.ok(await video.evaluate(el => el.muted && el.loop && el.playsInline && !el.controls && el.preload === 'none'))
    }
    assert.equal(await page.getByRole('link', { name: 'Open video', exact: true }).count(), 0)
    const collage = page.locator('[data-case-reveal]').filter({ has: page.locator(`video[poster="${datalaneMedia}/12-top-left-960.avif"]`) })
    const tiles = await collage.locator('img, video').evaluateAll(elements => elements.map(el => el.getBoundingClientRect().toJSON()))
    assert.equal(tiles.length, 4)
    assert.ok(Math.abs(tiles[0].y - tiles[1].y) < 1 && Math.abs(tiles[1].x - tiles[0].x - tiles[0].width) < 1, 'Collage top row must retain two adjacent panels')
    assert.ok(Math.abs(tiles[2].y - tiles[0].y - tiles[0].height) < 1 && Math.abs(tiles[2].x - tiles[0].x) < 1 && Math.abs(tiles[3].y - tiles[2].y) < 1, 'Collage bottom row must remain directly below the top row on desktop and mobile')
    assert.equal(await page.locator('main [data-case-reveal] img, main [data-case-reveal] video').count(), 51)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Datalane must not overflow at ${width}px`)

    await close.getByRole('link', { name: 'Close', exact: true }).focus()
    const footer = page.locator('main > footer')
    await footer.scrollIntoViewIfNeeded()
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
    await page.waitForTimeout(200)
    assert.equal(await page.locator('[data-case-reveal] img').last().evaluate(el => getComputedStyle(el).filter), 'blur(0px)', 'The final image must become fully clear at the scroll limit')
    await page.waitForFunction(() => document.querySelector('.case-close').hidden)
    const footerClose = footer.getByRole('link', { name: 'Close', exact: true })
    assert.equal(await footerClose.evaluate(el => el === document.activeElement), true, 'Focus must transfer to the footer Close when the fixed control disappears')
    assert.deepEqual(await footer.getByRole('link').allTextContents(), ['Previous', 'Close', 'Next'])
    await page.screenshot({ path: `${artifacts}/footer-${width}.png` })
    await footerClose.click()
    await page.waitForURL('**/work?case=datalane')
    await page.waitForFunction(() => document.querySelector('[data-case-option][aria-current="true"]')?.getAttribute('aria-label') === 'Datalane')
    await page.goBack()
    await page.waitForURL('**/work/datalane')
    await page.waitForTimeout(300)
    await page.evaluate(() => scrollTo(0, 0))
    await page.waitForFunction(() => !document.querySelector('.case-close').hidden)
    await page.locator('main > footer').scrollIntoViewIfNeeded()
    await page.locator('main > footer').getByRole('link', { name: 'Next', exact: true }).click()
    await page.waitForURL('**/work/chainviz')
    await page.waitForFunction(() => !document.querySelector('.case-close').hidden)
    await page.waitForFunction(() => getComputedStyle([...document.querySelectorAll('[data-case-reveal] img')].at(-1)).filter === 'blur(6px)')
    await context.close()
  }

  const reduced = await browser.newContext({ baseURL, reducedMotion: 'reduce' })
  const page = await reduced.newPage()
  page.on('pageerror', (error) => {
    if (!isCanceledRoutePrefetch(page, error))
      errors.push(error.message)
  })
  for (const slug of ['datalane', 'circus', 'stars-honey', 'linux-mint', 'shareio', 'chainviz']) {
    const response = await replaceDocument(page, () => page.goto(`/work/${slug}`))
    assert.equal(response.status(), 200, `${slug}: published case must remain available`)
    assert.equal(await page.getByRole('main').count(), 1)
    const labels = await page.locator('main video').evaluateAll(videos => videos.map(video => video.getAttribute('aria-label')))
    assert.ok(labels.every(Boolean) && new Set(labels).size === labels.length, `${slug} videos need distinct accessible names`)
    assert.equal(await page.locator('.case-close a').count(), 1)
    assert.equal(await page.locator('main > footer a[aria-label="Close"]').count(), 1)
    assert.ok(await page.locator('[data-case-reveal] img, [data-case-reveal] video').evaluateAll(elements => elements.every(el => getComputedStyle(el).filter === 'none' && getComputedStyle(el).opacity === '1')), 'Reduced motion must keep case media clear and visible')
    assert.ok(await page.locator('main > header > div').evaluateAll(elements => elements.every(el => el.style.opacity === '' && el.style.transform === '')), 'Reduced motion must skip opening motion')
    if (slug === 'datalane') {
      const video = page.locator('main video').first()
      await video.scrollIntoViewIfNeeded()
      await page.waitForFunction(() => !!document.querySelector('main video').getAttribute('src') && [...document.querySelectorAll('main video')].every(video => video.paused && video.controls))
      await video.evaluate(el => el.play())
      await page.waitForFunction(() => document.querySelector('main video').currentTime > 0 && !document.querySelector('main video').paused)
      await video.evaluate(el => el.pause())
    }
  }
  for (const slug of ['case', 'another-case'])
    assert.equal((await page.request.get(`/work/${slug}`)).status(), 404, `${slug}: deleted template must stay unavailable`)
  await reduced.close()

  const withoutJavaScript = await browser.newContext({ baseURL, javaScriptEnabled: false })
  const staticPage = await withoutJavaScript.newPage()
  await staticPage.goto('/work/datalane')
  assert.equal(await staticPage.getByRole('main').count(), 1)
  assert.equal(await staticPage.locator('main video[poster]').count(), datalaneVideos.length, 'Datalane videos must retain posters without JavaScript')
  const colors = await staticPage.evaluate(() => ({
    body: getComputedStyle(document.body).backgroundColor,
    text: getComputedStyle(document.querySelector('main')).color,
  }))
  assert.notEqual(colors.text, colors.body, 'Case text must stay readable without JavaScript')
  await withoutJavaScript.close()
  assert.deepEqual(errors, [])
  console.log(`${type.name()}: case entrance, inverted desktop/mobile Close and footer focus handoff, progressive sharpening, routes, history, reduced motion and no-JavaScript rendering passed`)
}
finally {
  await browser.close()
}
