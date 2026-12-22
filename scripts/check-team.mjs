import assert from 'node:assert/strict'
import process from 'node:process'

import { chromium, firefox, webkit } from 'playwright'

import { observeTeam, teamFrameURL } from './team-test-observer.mjs'

const baseURL = process.env.STAGING_URL || 'http://127.0.0.1:3100'
const type = { chromium, firefox, webkit }[process.env.STAGING_BROWSER || 'chromium']
assert.ok(type)
const browser = await type.launch()
const frameURL = teamFrameURL
const seedFrames = [...new Set([...Array.from({ length: 16 }, (_, index) => index * 8), 30, 60, 90, 121])]
const errors = []

async function visit(options, setup) {
  const context = await browser.newContext(options)
  await setup?.(context)
  const requests = new Set()
  const pending = new Set()
  let peakRequests = 0
  context.on('request', (request) => {
    if (!frameURL.test(request.url()))
      return
    requests.add(request.url())
    pending.add(request)
    peakRequests = Math.max(peakRequests, pending.size)
  })
  for (const event of ['requestfinished', 'requestfailed'])
    context.on(event, request => pending.delete(request))
  await observeTeam(context)
  const page = await context.newPage()
  page.on('pageerror', error => errors.push(error.message))
  const response = await page.goto(baseURL)
  assert.equal(response.status(), 200)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => window.__teamPaints.some(paint => paint.draws.length))
  return { context, page, requests, peakRequests: () => peakRequests }
}

async function mobileRange(page) {
  await page.evaluate(() => scrollTo(0, 0))
  await page.waitForTimeout(500)
  return page.locator('.models').evaluate(el => ({
    start: (el.closest('.pin-spacer') || el).getBoundingClientRect().top + scrollY - 30,
    end: document.querySelector('.memberDescriptionEnd').getBoundingClientRect().bottom + scrollY - el.clientHeight - 30,
  }))
}

async function approachTeam(page) {
  await page.locator('.models').evaluate(el => scrollTo(0, el.getBoundingClientRect().top + scrollY - innerHeight - 400))
  await waitForFrames(page, seedFrames)
}

async function paints(page, reset = false) {
  return page.evaluate((reset) => {
    const paints = window.__teamPaints.filter(paint => paint.draws.length).map(paint => ({
      ...paint,
      frame: paint.draws.reduce((sum, draw) => sum + draw.frame * draw.alpha, 0),
    }))
    if (reset)
      window.__teamPaints = []
    return paints
  }, reset)
}

async function waitForFrames(page, frames) {
  await page.waitForFunction(frames => frames.every(frame => window.__teamImages.some(image => image.frame === frame && image.decoded && !image.cleared && !image.failed)), frames)
}

async function verifyResidency(page) {
  const state = await page.evaluate(() => ({ sources: window.__teamSourcePeak, decoded: window.__teamResidentPeak }))
  assert.ok(state.decoded <= 45, `Retain at most 45 decoded portrait sources: ${JSON.stringify(state)}`)
  assert.ok(state.sources <= 49, `Retained portraits plus in-flight sources must stay bounded: ${JSON.stringify(state)}`)
  await waitForFrames(page, seedFrames)
}

async function waitForPose(page, frame, seek = null) {
  try {
    await page.waitForFunction((frame) => {
      const pair = [Math.floor(frame), Math.ceil(frame)]
      const ready = pair.every(index => window.__teamImages.some(image => image.frame === index && image.decoded && !image.cleared && !image.failed))
      // Cold-frame scenarios deliberately hold the neighboring decode.
      if (!ready)
        return window.__teamHoldNonSeeds || (window.__teamHold61 && pair.includes(61))
      const draws = window.__teamPaints.filter(paint => paint.draws.length).at(-1)?.draws || []
      return draws.length > 0 && Math.abs(draws.reduce((sum, draw) => sum + draw.frame * draw.alpha, 0) - frame) < 0.2
    }, frame)
  }
  catch (error) {
    console.error('Team pose failed:', JSON.stringify(await page.evaluate(({ frame, seek }) => {
      const models = document.querySelector('.models')
      const start = (models.closest('.pin-spacer') || models).getBoundingClientRect().top + scrollY - 30
      const end = document.querySelector('.memberDescriptionEnd').getBoundingClientRect().bottom + scrollY - models.clientHeight - 30
      return {
        frame,
        seek,
        y: scrollY,
        viewport: { width: innerWidth, height: innerHeight, dpr: devicePixelRatio },
        fonts: document.fonts.status,
        classes: document.documentElement.className,
        range: { start, end, height: models.clientHeight, mappedFrame: (scrollY - Math.round(start)) / (Math.round(end) - Math.round(start)) * 121 },
        decoded: window.__teamDecoded.size,
        paints: window.__teamPaints.filter(paint => paint.draws.length).slice(-3).map(paint => ({
          ...paint,
          frame: paint.draws.reduce((sum, draw) => sum + draw.frame * draw.alpha, 0),
        })),
      }
    }, { frame, seek }), null, 2))
    throw error
  }
}

async function seek(page, range, frame) {
  const requestedY = range.start + (range.end - range.start) * frame / 121
  await page.evaluate(y => scrollTo(0, y), requestedY)
  await page.waitForTimeout(1000)
  await waitForPose(page, frame, { range, requestedY })
  return paints(page)
}

function verifyPaints(result) {
  assert.ok(result.length)
  for (const paint of result) {
    assert.ok(paint.draws.every(draw => draw.decoded), 'A frame must finish decoding before drawing')
    assert.ok(paint.draws.every(draw => !draw.cleared), 'Canceled image sources must never be drawn')
    assert.ok(paint.draws.every(draw => draw.mappingError < 0.00001 && draw.sourceDimensionsValid), 'Each portrait must preserve its canonical source scale and placement')
    assert.ok(paint.draws.length <= 2, 'Each render needs at most two adjacent source frames')
    assert.ok(Math.abs(paint.draws.reduce((sum, draw) => sum + draw.alpha, 0) - 1) < 0.00001, 'Blend weights must preserve portrait opacity')
    if (paint.draws.length === 2) {
      assert.equal(paint.draws[1].frame, paint.draws[0].frame + 1, 'Only adjacent source frames may blend')
      assert.equal(paint.draws[1].operation, 'lighter', 'Transparent portraits need additive premultiplied blending')
    }
  }
}

async function verifyPortraitSides(page) {
  const bounds = await page.locator('#team canvas').evaluate((canvas) => {
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    let left = canvas.width
    let right = 0
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] > 16) {
        const x = ((i - 3) / 4) % canvas.width
        left = Math.min(left, x)
        right = Math.max(right, x + 1)
      }
    }
    const rect = canvas.getBoundingClientRect()
    let clipLeft = 0
    let clipRight = innerWidth
    for (let ancestor = canvas.parentElement; ancestor; ancestor = ancestor.parentElement) {
      if (/hidden|clip/.test(getComputedStyle(ancestor).overflowX)) {
        const clip = ancestor.getBoundingClientRect()
        clipLeft = Math.max(clipLeft, clip.left)
        clipRight = Math.min(clipRight, clip.right)
      }
    }
    return { left: rect.left + left / canvas.width * rect.width, right: rect.left + right / canvas.width * rect.width, clipLeft, clipRight }
  })
  assert.ok(bounds.left >= bounds.clipLeft - 1 && bounds.right <= bounds.clipRight + 1, `Portrait shoulders must stay inside visible bounds: ${JSON.stringify(bounds)}`)
}

try {
  const cold = await visit(
    { viewport: { width: 390, height: 844 }, hasTouch: true },
    context => context.addInitScript(() => window.__teamHoldNonSeeds = true),
  )
  await cold.page.waitForTimeout(500)
  assert.equal(cold.requests.size, 1, 'A cold homepage must prepare only the initial portrait before approaching Team')
  await approachTeam(cold.page)
  await cold.page.waitForFunction(seeds => seeds.every(frame => [...window.__teamDecoded].some(url => url.endsWith(`/${frame}.avif`))), seedFrames)
  const coldRange = await mobileRange(cold.page)
  await seek(cold.page, coldRange, 96.5)
  try {
    await cold.page.waitForFunction(() => {
      const draws = window.__teamPaints.filter(paint => paint.draws.length).at(-1)?.draws || []
      const frame = draws.reduce((sum, draw) => sum + draw.frame * draw.alpha, 0)
      return frame === 96
    }, null, { timeout: 5000 })
  }
  catch (error) {
    console.error('Cold forward pose failed:', JSON.stringify({
      range: coldRange,
      state: await cold.page.evaluate(() => ({ y: scrollY, decoded: [...window.__teamDecoded], fonts: document.fonts.status })),
      paints: (await paints(cold.page)).slice(-3),
    }, null, 2))
    throw error
  }
  const coldForward = await paints(cold.page)
  const forwardFrame = coldForward.at(-1).frame
  assert.ok(forwardFrame > 88 && forwardFrame <= 96.5, `A cold forward swipe must follow prepared poses instead of freezing on the first portrait (observed ${forwardFrame})`)
  assert.equal(forwardFrame, 96, 'The cold forward target must reach prepared seed 96')
  const beforePixelReverseY = await cold.page.evaluate(() => {
    const y = scrollY
    scrollTo(0, y - 1)
    return y
  })
  await cold.page.waitForTimeout(1000)
  assert.equal(await cold.page.evaluate(() => scrollY), beforePixelReverseY - 1, 'The cold jitter check must scroll exactly one native pixel backward')
  const coldPixelReverse = await paints(cold.page)
  assert.equal(coldPixelReverse.at(-1).frame, 96, 'A one-pixel cold reverse must hold seed 96 instead of jumping forward to seed 104')
  assert.ok(coldPixelReverse.slice(coldForward.length).every(paint => paint.frame === 96), `A one-pixel cold reverse must never paint a forward jump: ${JSON.stringify(coldPixelReverse.slice(coldForward.length))}`)
  await paints(cold.page, true)
  await seek(cold.page, coldRange, 24.5)
  await cold.page.waitForFunction(() => {
    const draws = window.__teamPaints.filter(paint => paint.draws.length).at(-1)?.draws || []
    const frame = draws.reduce((sum, draw) => sum + draw.frame * draw.alpha, 0)
    return frame >= 24.5 && frame < 33
  }, null, { timeout: 5000 })
  const coldReverse = await paints(cold.page)
  assert.ok(coldReverse.at(-1).frame >= 24.5 && coldReverse.at(-1).frame < 33, 'A cold reverse swipe must follow prepared poses')
  assert.ok(coldReverse.every((paint, index) => index === 0 || paint.frame <= coldReverse[index - 1].frame + 0.001), 'Cold reverse poses must remain ordered')
  await cold.page.evaluate(() => window.__teamSetVisibility('hidden'))
  const hiddenRequests = await cold.page.evaluate(() => window.__teamImages.length)
  await cold.page.evaluate(() => {
    window.__teamHoldNonSeeds = false
    window.__teamReleases.forEach(release => release())
  })
  await cold.page.waitForTimeout(300)
  assert.equal(await cold.page.evaluate(() => window.__teamImages.length), hiddenRequests, 'A hidden tab must stop advancing the preparation queue after in-flight work settles')
  const hiddenPaints = (await paints(cold.page)).length
  await cold.page.waitForTimeout(200)
  assert.equal((await paints(cold.page)).length, hiddenPaints, 'A stationary hidden Team must not keep painting')
  await cold.page.evaluate(() => window.__teamSetVisibility('visible'))
  await waitForFrames(cold.page, [24, 25])
  await waitForPose(cold.page, 24.5)
  assert.ok(Math.abs((await paints(cold.page)).at(-1).frame - 24.5) < 0.2, 'Refinement frames must settle at the current target instead of replaying the missed swipe')
  verifyPaints(await paints(cold.page))
  await verifyResidency(cold.page)
  await cold.context.close()

  const phone = await visit(
    { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 3 },
    context => context.addInitScript(() => window.__teamHold61 = true),
  )
  const { page } = phone
  await approachTeam(page)
  await page.waitForFunction(seeds => seeds.every(frame => [...window.__teamDecoded].some(url => url.endsWith(`/${frame}.avif`))), seedFrames)
  assert.ok([...phone.requests][0].includes('/team-mobile/v5/'), 'Phones must use the sharper optimized rendition')
  assert.equal((await paints(page)).at(-1).draws[0].width, 832, 'Phone portraits must retain the higher-resolution source detail')
  assert.equal(await page.evaluate(() => window.__teamBitmapCalls), 0, 'Photographic frames must preserve the native HTML image resampling path')
  const range = await mobileRange(page)
  await page.evaluate(y => scrollTo(0, y), range.start - 500)
  await waitForFrames(page, [0, 1, 2])
  assert.ok(phone.requests.size < 122, 'Approaching Team must prepare a bounded neighborhood rather than the entire sequence')
  assert.ok(phone.peakRequests() <= 6, 'Portrait preparation must bound concurrent requests')
  assert.ok(await page.evaluate(() => window.__teamDecodePeak <= 4), 'Portrait preparation must keep at most four decode operations in flight')
  assert.ok(await page.locator('#team canvas').evaluate(el => el.width === Math.round(el.clientWidth * Math.min(devicePixelRatio, 2))), 'Phone canvas must render at full 2x resolution on high-density screens')

  await paints(page, true)
  await seek(page, range, 60.5)
  await page.waitForFunction(() => window.__teamImages.some(image => image.frame === 61 && image.nativeDecoded && image.decoding && !image.cleared))
  assert.ok((await paints(page)).at(-1).draws.every(draw => draw.frame !== 61), 'An image that is loaded but not decoded must stay off canvas')
  const beforeRelease = await seek(page, range, 70.5)
  assert.ok(Math.abs(beforeRelease.at(-1).frame - 70.5) < 0.2)
  await page.evaluate(() => {
    window.__teamHold61 = false
    window.__teamRelease61()
  })
  await waitForFrames(page, [70, 71])
  await waitForPose(page, 70.5)
  assert.ok(Math.abs((await paints(page)).at(-1).frame - 70.5) < 0.2, 'Late decode completion must preserve the current playhead')
  verifyPaints(await paints(page))

  const prepared70 = await page.evaluate(() => window.__teamImages.filter(image => image.frame === 70).length)
  await seek(page, range, 15)
  await page.waitForFunction(() => window.__teamImages.filter(image => image.frame === 70).every(image => image.cleared))
  const reloaded = await seek(page, range, 70.5)
  assert.ok(Math.abs(reloaded.at(-1).frame - 70.5) < 0.2, 'An evicted pose must reload and blend at the current target')
  assert.ok(await page.evaluate(before => window.__teamImages.filter(image => image.frame === 70).length > before, prepared70), 'Returning to an evicted pose must prepare a new source')
  await verifyResidency(page)
  await seek(page, range, 15)
  await paints(page, true)
  const motion = await page.evaluate(async ({ start, end }) => {
    const initialY = start + (end - start) * 15 / 121
    const started = performance.now()
    let ticks = 0
    await new Promise((resolve) => {
      function step() {
        ticks++
        // Six input samples per portrait keep the gesture slow on loaded runners.
        scrollTo(0, initialY + (end - start) / 121 * ticks / 6)
        if (ticks < 108)
          requestAnimationFrame(step)
        else
          resolve()
      }
      requestAnimationFrame(step)
    })
    return { ticks, milliseconds: performance.now() - started }
  }, range)
  const slow = await paints(page)
  verifyPaints(slow)
  const distinct = new Set(slow.map(paint => paint.frame.toFixed(3))).size
  const integerFrames = new Set(slow.map(paint => Math.floor(paint.frame))).size
  console.log(`${type.name()} slow-scroll observation: ${(distinct * 1000 / motion.milliseconds).toFixed(1)} visual updates/s across ${motion.ticks} browser animation frames.`)
  assert.ok(distinct > integerFrames * 1.5, `Slow scrolling must render intermediate blends between source frames: ${JSON.stringify({ distinct, integerFrames, ...motion })}`)
  assert.ok(slow.every((paint, index) => index === 0 || paint.frame >= slow[index - 1].frame - 0.001), 'Forward motion must remain ordered')

  await seek(page, range, 121)
  assert.ok(Math.abs((await paints(page)).at(-1).frame - 121) < 0.2, 'Forward scrolling must settle at the final portrait')
  for (const frame of [0, 30, 60, 90, 121]) {
    await seek(page, range, frame)
    await verifyPortraitSides(page)
  }
  await paints(page, true)
  const reverse = await seek(page, range, 0)
  assert.ok(reverse.every((paint, index) => index === 0 || paint.frame <= reverse[index - 1].frame + 0.001), 'Reverse motion must remain ordered')
  assert.ok(reverse.at(-1).frame < 0.2, 'Reverse scrolling must settle at the first portrait')
  const pixels = await page.locator('#team canvas').evaluate((canvas) => {
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    let opaque = false
    for (let i = 3; i < data.length; i += 4)
      opaque ||= data[i] > 240
    return { cornerAlpha: data[3], opaque }
  })
  assert.equal(pixels.cornerAlpha, 0, 'Canvas must retain the portrait transparency')
  assert.ok(pixels.opaque, 'Portrait must remain visible at full opacity')

  for (const viewport of [{ width: 320, height: 844 }, { width: 667, height: 375 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport)
    await page.waitForTimeout(800)
    const models = await page.locator('.models').boundingBox()
    assert.ok(viewport.height < 500 ? models.height <= 151 : Math.abs(models.height - 357) < 2, 'Orientation must resize the portrait without consuming the reading area')
    assert.ok(await page.locator('#team canvas').evaluate(el => el.width === Math.round(el.clientWidth * Math.min(devicePixelRatio, 2))))
    await seek(page, await mobileRange(page), 90)
    await verifyPortraitSides(page)
  }

  const refreshRange = await mobileRange(page)
  const biographyState = () => page.locator('.memberDescription').evaluateAll(elements => elements.slice(0, -1).map((element) => {
    const style = getComputedStyle(element)
    return { opacity: Number(style.opacity), trail: Number(style.getPropertyValue('--value') || 0) }
  }))
  await seek(page, refreshRange, 90)
  const normalBiographies = await biographyState()
  const normalY = await page.evaluate(() => scrollY)
  assert.ok(normalBiographies.some(state => state.trail > 0.1 && state.trail < 74.9), 'The refresh target must exercise an intermediate biography trail')
  await seek(page, refreshRange, 60)
  const interrupted = await page.evaluate(range => new Promise((resolve, reject) => {
    const requestedY = range.start + (range.end - range.start) * 90 / 121
    const deadline = performance.now() + 5000
    scrollTo(0, requestedY)
    function sample() {
      const draws = window.__teamPaints.filter(paint => paint.draws.length).at(-1)?.draws || []
      const frame = draws.reduce((sum, draw) => sum + draw.frame * draw.alpha, 0)
      if (frame > 60.5 && frame < 89.5) {
        window.dispatchEvent(new Event('load'))
        resolve({ frame, y: scrollY, requestedY })
      }
      else if (performance.now() >= deadline) {
        reject(new Error(`Mobile refresh must interrupt an intermediate pose: ${JSON.stringify({ frame, y: scrollY, requestedY })}`))
      }
      else {
        requestAnimationFrame(sample)
      }
    }
    requestAnimationFrame(sample)
  }), refreshRange)
  await waitForPose(page, 90, { range: refreshRange, interrupted })
  assert.ok(Math.abs((await paints(page)).at(-1).frame - 90) < 0.2, 'A global refresh during mobile scrubbing must settle at the current portrait target')
  try {
    await page.waitForFunction((expected) => {
      const elements = [...document.querySelectorAll('.memberDescription')].slice(0, -1)
      return elements.length === expected.length && elements.every((element, index) => {
        const style = getComputedStyle(element)
        return Math.abs(Number(style.opacity) - expected[index].opacity) < 0.01
          && Math.abs(Number(style.getPropertyValue('--value') || 0) - expected[index].trail) < 0.1
      })
    }, normalBiographies)
  }
  catch (error) {
    console.error('Team biography refresh failed:', JSON.stringify({ normalBiographies, actual: await biographyState(), interrupted }, null, 2))
    throw error
  }
  assert.equal(await page.evaluate(() => scrollY), normalY, 'Refreshing Team must preserve the normal target scroll position')
  await verifyResidency(page)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(500)
  assert.equal(await page.locator('.team-track').evaluate(el => getComputedStyle(el).flexDirection), 'column')
  await phone.context.close()

  const reduced = await visit({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce' })
  await reduced.page.locator('#team').scrollIntoViewIfNeeded()
  await reduced.page.waitForTimeout(600)
  assert.equal(reduced.requests.size, 1, 'Reduced motion must only load the static portrait')
  await reduced.context.close()

  const offline = await browser.newPage({ reducedMotion: 'reduce' })
  let attempts = 0
  await offline.route(/\/images\/(?:team-mobile\/v5|team\/v1)\/0\.avif$/, route => ++attempts <= 2 ? route.abort() : route.continue())
  await observeTeam(offline.context())
  await offline.goto(baseURL)
  await offline.waitForFunction(() => window.__teamImages.filter(image => image.failed).length >= 2)
  await offline.evaluate(() => window.dispatchEvent(new Event('online')))
  await offline.waitForFunction(() => window.__teamPaints.some(paint => paint.draws.length))
  assert.equal(attempts, 3, 'A failed static portrait must recover after reconnection')
  await offline.close()

  const fallback = await visit(
    { viewport: { width: 390, height: 844 }, hasTouch: true },
    context => context.route(/\/team-mobile\/v5\/(?:0|61)\.avif$/, route => route.abort()),
  )
  assert.ok(fallback.requests.has(`${baseURL}/images/team/v1/0.avif`), 'A failed initial mobile portrait must fall back to the original')
  await fallback.page.waitForFunction(() => window.__teamPaints.some(paint => paint.draws.some(draw => draw.frame === 0 && draw.width === 1080)))
  assert.equal((await paints(fallback.page)).at(-1).draws[0].width, 1080, 'The fallback portrait must decode and paint successfully')
  const fallbackRange = await mobileRange(fallback.page)
  await fallback.page.evaluate(y => scrollTo(0, y), fallbackRange.start)
  const recovered = await seek(fallback.page, fallbackRange, 60.5)
  assert.ok(fallback.requests.has(`${baseURL}/images/team/v1/61.avif`), 'A persistently failed later mobile frame must also fall back')
  assert.ok(Math.abs(recovered.at(-1).frame - 60.5) < 0.2, 'Playback must recover through the failed frame')
  verifyPaints(recovered)
  await verifyResidency(fallback.page)
  await fallback.context.close()

  for (const hasTouch of [true, false]) {
    const wide = await visit({ viewport: { width: 1024, height: 900 }, hasTouch, deviceScaleFactor: 3 })
    await wide.page.locator('#team canvas').scrollIntoViewIfNeeded()
    await waitForFrames(wide.page, seedFrames)
    assert.ok(wide.requests.size < 122, 'Large layouts must not eagerly prepare the entire sequence')
    assert.ok([...wide.requests].every(url => url.includes('/images/team/v1/')), 'Tablets and desktops must use original-resolution portraits')
    assert.equal((await paints(wide.page)).at(-1).draws[0].width, 1080, 'Large portrait layouts must preserve original source detail')
    assert.equal(await wide.page.evaluate(() => window.__teamBitmapCalls), 0, 'Desktop portraits must preserve native HTML image resampling')
    assert.ok(await wide.page.locator('#team canvas').evaluate(el => el.width === Math.round(el.clientWidth * Math.min(devicePixelRatio, 2))))
    verifyPaints(await paints(wide.page))
    await verifyResidency(wide.page)
    if (!hasTouch) {
      await wide.page.locator('.memberLink').last().focus()
      const tab = type.name() === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'
      for (const link of await wide.page.locator('.memberDescription button[data-member]').all()) {
        await wide.page.keyboard.press(tab)
        await wide.page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)))
        assert.ok(await link.evaluate((element) => {
          const rect = element.getBoundingClientRect()
          return document.activeElement === element && rect.left >= 0 && rect.right <= innerWidth
            && rect.top >= 0 && rect.bottom <= innerHeight && document.querySelector('[data-page-content]').scrollLeft === 0
        }), 'Tab must reveal each team link without scrolling the page sideways')
      }
    }
    await wide.context.close()
  }

  let releaseRequest
  const lifecycle = await visit(
    { viewport: { width: 390, height: 844 }, hasTouch: true },
    async (context) => {
      await context.addInitScript(() => window.__teamHold61 = true)
      await context.route(/\/images\/(?:team-mobile\/v5|team\/v1)\/67\.avif$/, async (route) => {
        await new Promise(resolve => releaseRequest = resolve)
        await route.continue().catch(() => {})
      })
    },
  )
  await seek(lifecycle.page, await mobileRange(lifecycle.page), 60.5)
  await lifecycle.page.waitForFunction(() => window.__teamImages.some(image => image.frame === 67 && image.decoding && !image.cleared), null, { timeout: 30000 })
  assert.ok(await lifecycle.page.evaluate(() => window.__teamImages.some(image => image.frame === 61 && image.nativeDecoded && image.decoding)), 'Lifecycle check must hold a native-decoded image before publishing it')
  await lifecycle.page.locator('a[href="/process"]').first().evaluate(link => link.click())
  await lifecycle.page.waitForURL('**/process')
  await lifecycle.page.waitForFunction(() => window.__teamImages.every(image => image.cleared))
  const unmountedPaints = (await paints(lifecycle.page)).length
  const unmountedImages = await lifecycle.page.evaluate(() => window.__teamImages.length)
  await lifecycle.page.evaluate(() => window.__teamRelease61())
  releaseRequest()
  await lifecycle.page.waitForFunction(() => window.__teamImages.filter(image => image.frame === 61).every(image => !image.decoding))
  await lifecycle.page.waitForTimeout(200)
  const canceled = await lifecycle.page.evaluate(() => window.__teamImages.filter(image => image.decoding).map(image => ({ frame: image.frame, cleared: image.cleared })))
  // Chromium can leave a canceled native decode pending when its network request was intercepted.
  assert.ok(canceled.every(image => image.cleared), 'Any remaining native decode must already have its source canceled')
  if (canceled.length)
    console.log(`${type.name()} canceled native decode observation: ${JSON.stringify(canceled)}`)
  assert.equal((await paints(lifecycle.page)).length, unmountedPaints, 'A late image decode must not paint after unmount')
  assert.equal(await lifecycle.page.evaluate(() => window.__teamImages.length), unmountedImages, 'Unmount must clear pending and retained sources without advancing the queue')
  await lifecycle.context.close()
  assert.deepEqual(errors, [], 'Team scenarios must not raise browser errors')
  console.log(`Team checks passed in ${type.name()}: native image identity and geometry, cold swipes, bounded residency, eviction and reload, hidden loading, decoded-only draws, transparent interpolation, ordered playback, late frames, unclipped shoulders, image fallback, rotation, reduced motion, touch tablets, source cancellation and late decode cleanup on unmount.`)
}
finally {
  await browser.close()
}
