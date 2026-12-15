// Captures App Store screenshots (SHOT_W x SHOT_H points at 3x; default 440x956 = 6.9-inch 1320x2868, 402x874 = 6.3-inch 1206x2622) from the running dev server with headless Edge.
// The person on screen is a made-up example, so no real person's birth details are needed.
// Usage: node scripts/store-screenshots.mjs <dev server url> <output dir>
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [site, out] = process.argv.slice(2)
const browser = process.env.BROWSER_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const port = 9334
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const example = {
  input: { calendar: 'solar', leap: false, year: '1965', month: '3', day: '15', hour: 7, minute: 30, gender: 'female', region: 'seoul', nickname: '내팔자', topics: ['money', 'love'] },
  savedId: null
}

const profile = mkdtempSync(join(tmpdir(), 'palja-shots-'))
const child = spawn(browser, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: 'ignore' })
try {
  let target
  for (let attempt = 0; attempt < 40 && !target; attempt++) {
    await sleep(250)
    target = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }).then(r => r.json()).catch(() => null)
  }
  if (!target) throw new Error('The browser did not start.')
  const socket = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
  let id = 0
  const pending = new Map()
  socket.onmessage = event => {
    const message = JSON.parse(event.data)
    if (message.method === 'Runtime.exceptionThrown') console.error('page error:', message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text)
    if (!pending.has(message.id)) return
    const { resolve, reject } = pending.get(message.id)
    pending.delete(message.id)
    message.error ? reject(new Error(message.error.message)) : resolve(message.result)
  }
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    pending.set(++id, { resolve, reject })
    socket.send(JSON.stringify({ id, method, params }))
  })
  const run = async expression => {
    const result = await send('Runtime.evaluate', { expression: `(async () => { ${expression} })()`, awaitPromise: true, returnByValue: true })
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? 'page script failed')
    return result.result.value
  }
  const shot = async name => {
    await sleep(500)
    const { data } = await send('Page.captureScreenshot', { format: 'png' })
    writeFileSync(join(out, name), Buffer.from(data, 'base64'))
    console.log('saved', name)
  }
  const go = async (hash, selector, offset = 12) => {
    await run(`location.hash = '${hash}'`)
    await sleep(900)
    await run(selector
      ? `const el = ${selector}; if (!el) throw new Error('missing: ' + ${JSON.stringify(selector)}); window.scrollTo(0, el.getBoundingClientRect().top + scrollY - ${offset})`
      : 'window.scrollTo(0, 0)')
  }

  await send('Runtime.enable')
  await send('Network.enable')
  await send('Network.setCacheDisabled', { cacheDisabled: true })
  await send('Emulation.setDeviceMetricsOverride', { width: Number(process.env.SHOT_W || 440), height: Number(process.env.SHOT_H || 956), deviceScaleFactor: 3, mobile: true })
  await send('Page.navigate', { url: site })
  await sleep(2000)
  // Start from the example person with the detailed readings already open, as after watching the ad once.
  await run(`localStorage.clear(); localStorage.setItem('palja.v1.current', ${JSON.stringify(JSON.stringify(example))})`)
  await send('Page.reload')
  await sleep(2500)
  await run(`const [{ markUnlocked }, { store }] = await Promise.all([import('/src/stores/unlock.js'), import('/src/stores/people.js')]); markUnlocked(store.current.input)`)

  await go('#/')
  await shot('phone-1-home.png')
  await go('#/result', `document.querySelector('.result-main')`)
  await shot('phone-2-result.png')
  await go('#/result', `document.querySelector('.topic-card')`)
  await shot('phone-7-topic.png')
  await go('#/result', `document.querySelector('.year-summary')`)
  await shot('phone-3-new-year.png')
  await go('#/saju', `[...document.querySelectorAll('h2')].find(h => h.textContent.includes('오행 분포')).closest('section')`)
  await shot('phone-4-elements.png')
  await go('#/tojeong')
  await shot('phone-5-tojeong.png')
  await go('#/tojeong', `document.querySelector('.month-list').closest('section')`)
  await shot('phone-6-tojeong-months.png')
  socket.close()
} finally {
  child.kill()
  await sleep(500)
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5 }) } catch {}
}
