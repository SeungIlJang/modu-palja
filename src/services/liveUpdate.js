import { CapacitorUpdater as updater } from '@capgo/capacitor-updater'
import router from '../router/index.js'
import { update } from '../stores/update.js'
import { updateDecision } from '../utils/liveUpdate.js'

const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
// 입력 화면에 있을 때만 바로 새 버전으로 다시 연다(보던 결과가 사라지지 않게).
const onIdleHome = () => router.currentRoute.value.path === '/'
const readLatest = () => fetch(`${__SITE_URL__}ota/latest.json`, { cache: 'no-store' })
  .then(response => response.ok ? response.json() : null).catch(() => null)

// Runs only inside the store app. The native side is @capgo/capacitor-updater with autoUpdate off.
// `own` is the running bundle's version file. Every outcome is recorded in the update store so that the
// home screen can say what happened; a failure never stops the app, and the current bundle keeps working.
export async function startLiveUpdate(own) {
  try {
    // Must come first on every launch: without it the plugin rolls a new bundle back as broken.
    await updater.notifyAppReady()
    update.status = 'checking'
    updater.current().then(info => { update.native = info?.native ?? null }).catch(() => {})
    const latest = await readLatest()
    const decision = updateDecision(own, latest)
    if (!decision.update) {
      update.status = decision.reason === 'same' ? 'current' : 'blocked'
      update.error = decision.reason === 'same' ? '' : decision.reason
      return
    }
    update.status = 'downloading'
    const progress = await updater.addListener('download', event => { update.percent = event?.percent ?? null })
    // The plugin verifies the zip against this SHA-256 before extracting it, and fails without one.
    const bundle = await updater.download({ url: latest.url, version: latest.version, checksum: latest.checksum })
    progress?.remove?.()
    if (onIdleHome()) {
      update.status = 'applying'
      // Leave the message on screen long enough to read, then check again that nothing was started.
      await wait(1200)
      // set() swaps the bundle and reloads the app. Nothing after it runs.
      if (onIdleHome()) return await updater.set({ id: bundle.id })
    }
    // 결과를 보는 중이면 다음 실행 때 적용한다.
    await updater.next({ id: bundle.id })
    update.status = 'ready'
  } catch (error) {
    update.status = 'failed'
    update.error = String(error?.message ?? error).slice(0, 140)
  }
}
