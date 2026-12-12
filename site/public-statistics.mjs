export const summaryUrl = 'https://statics.aimarking.five-plus-one.com/v1/portal/statics'
const refreshMs = 5000

export function readSummary(data) {
  const { totalGraded, estimatedSavedSeconds, online, updatedAt } = data ?? {}
  if (![totalGraded, estimatedSavedSeconds, online].every(n => Number.isSafeInteger(n) && n >= 0) ||
      typeof updatedAt !== 'string' || !Number.isFinite(Date.parse(updatedAt))) {
    throw new Error('Invalid public statistics')
  }
  return { graded: totalGraded, hours: Math.floor(estimatedSavedSeconds / 3600), online, updatedAt }
}

export function createSummaryFeed(receive, reportFailure, request = fetch, timers = globalThis) {
  let interval
  let pending

  async function update() {
    if (pending) return
    const task = new AbortController()
    pending = task
    const timeout = timers.setTimeout(() => task.abort(), refreshMs - 250)
    try {
      const response = await request(summaryUrl, {
        method: 'GET', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
        redirect: 'error', signal: task.signal,
      })
      if (!response.ok) throw new Error('Summary unavailable')
      const summary = readSummary(await response.json())
      if (pending === task) receive(summary)
    } catch {
      if (pending === task) reportFailure()
    } finally {
      timers.clearTimeout(timeout)
      if (pending === task) pending = undefined
    }
  }

  function pause() {
    timers.clearInterval(interval)
    interval = undefined
    pending?.abort()
    pending = undefined
  }

  function resume() {
    if (interval !== undefined) return
    interval = timers.setInterval(update, refreshMs)
    void update()
  }

  return { pause, resume }
}
