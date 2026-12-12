import test from 'node:test'
import assert from 'node:assert/strict'
import { createSummaryFeed, readSummary, summaryUrl } from './public-statistics.mjs'

const sample = { totalGraded: 12000, online: 0, estimatedSavedSeconds: 7240, updatedAt: '2026-12-13T00:00:00Z' }
const ok = (value = sample) => ({ ok: true, json: () => value })
const settle = () => new Promise(resolve => setImmediate(resolve))

function timers() {
  let timer
  let timeout
  return {
    setInterval(fn, ms) {
      assert.equal(ms, 5000)
      assert.equal(timer, undefined)
      timer = fn
      return 1
    },
    clearInterval() { timer = undefined },
    setTimeout(fn, ms) {
      assert.ok(ms > 0 && ms < 5000)
      timeout = fn
      return fn
    },
    clearTimeout(handle) { if (timeout === handle) timeout = undefined },
    tick() { return timer?.() },
    expire() { timeout?.() },
  }
}

test('home summary extracts three national values and the update time', () => {
  assert.deepEqual(readSummary({ ...sample, provinces: [{ code: 1, graded: 12 }] }), {
    graded: 12000, online: 0, hours: 2, updatedAt: sample.updatedAt,
  })
  for (const invalid of [null, -1, 0.5, NaN, '1', Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    for (const key of ['totalGraded', 'online', 'estimatedSavedSeconds']) {
      assert.throws(() => readSummary({ ...sample, [key]: invalid }))
    }
  }
  assert.throws(() => readSummary({ ...sample, updatedAt: 'bad' }))
})

test('updates omit credentials, recover on the next tick and pause between visits', async () => {
  const clock = timers()
  const events = []
  let requests = 0
  const state = createSummaryFeed(value => events.push(value.online), () => events.push('retry'), async (url, init) => {
    requests++
    assert.equal(url, 'https://statics.aimarking.five-plus-one.com/v1/portal/statics')
    assert.equal(url, summaryUrl)
    assert.equal(init.credentials, 'omit')
    assert.equal(init.redirect, 'error')
    assert.equal(init.cache, 'no-store')
    assert.equal(init.referrerPolicy, 'no-referrer')
    assert.equal(init.method, 'GET')
    if (requests === 2) return { ok: false }
    if (requests === 3) return ok({})
    return ok({ ...sample, online: requests })
  }, clock)
  state.resume()
  state.resume()
  await settle()
  for (let i = 0; i < 3; i++) await clock.tick()
  state.pause()
  await clock.tick()
  assert.deepEqual(events, [1, 'retry', 'retry', 4])
  state.resume()
  await settle()
  assert.equal(events.at(-1), 5)
  state.pause()
})

test('a pending request never overlaps its next tick or replaces newer data', async () => {
  const clock = timers()
  const requests = []
  const values = []
  const feed = createSummaryFeed(s => values.push(s.online), () => values.push('error'), (_, options) =>
    new Promise(resolve => { requests.push({ signal: options.signal, resolve }) }), clock)
  feed.resume()
  await clock.tick()
  assert.equal(requests.length, 1)
  feed.pause()
  assert.ok(requests[0].signal.aborted)
  feed.resume()
  requests[1].resolve(ok({ ...sample, online: 3 }))
  await settle()
  requests[0].resolve(ok())
  await settle()
  assert.deepEqual(values, [3])
  feed.pause()
})

test('a slow response is cancelled before the next refresh', async () => {
  const clock = timers()
  const events = []
  let attempts = 0
  const feed = createSummaryFeed(s => events.push(s.online), () => events.push('timeout'), (_, options) => {
    if (++attempts > 1) return ok()
    return new Promise((_, reject) => options.signal.addEventListener('abort', () => reject(new Error('timeout'))))
  }, clock)
  feed.resume()
  clock.expire()
  await settle()
  await clock.tick()
  assert.deepEqual(events, ['timeout', 0])
  feed.pause()
})
