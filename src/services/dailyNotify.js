// 아침 알림: 앞으로 14일치 오늘의 운세 한 줄을 기기 안에서 예약한다. 서버를 쓰지 않는다.
// 앱을 열 때마다, 사람이나 시각을 바꿀 때마다 다시 예약한다. 알림에는 이름과 생년월일을 넣지 않는다.
import { addDays, computeDaily, notificationText } from '../daily/daily.js'

const FIRST_ID = 7000
const DAYS = 14
const plugin = async () => (await import('@capacitor/local-notifications')).LocalNotifications

// 앱(알림 플러그인이 들어간 빌드)에서만 쓸 수 있다.
export const canNotify = () => Boolean(window.Capacitor?.isNativePlatform?.() && window.Capacitor?.isPluginAvailable?.('LocalNotifications'))

export async function askPermission() {
  const notifications = await plugin()
  let { display } = await notifications.checkPermissions()
  if (display === 'prompt' || display === 'prompt-with-rationale') ({ display } = await notifications.requestPermissions())
  return display === 'granted'
}

export async function cancelDaily() {
  const notifications = await plugin()
  await notifications.cancel({ notifications: Array.from({ length: DAYS }, (_, i) => ({ id: FIRST_ID + i })) })
}

// 알림 목록을 만든다(테스트하기 쉽게 나눠 둠).
export function dailyNotifications(result, hour, now = new Date()) {
  const list = []
  for (let i = 0; i < DAYS; i++) {
    const day = addDays(now, i)
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, 0, 0)
    if (at <= now) continue
    const { title, body } = notificationText(computeDaily(result, day))
    list.push({ id: FIRST_ID + i, title, body, schedule: { at, allowWhileIdle: false }, extra: { route: '/today' } })
  }
  return list
}

export async function scheduleDaily(result, hour) {
  await cancelDaily()
  const notifications = dailyNotifications(result, hour)
  if (notifications.length) await (await plugin()).schedule({ notifications })
}

// 알림을 누르면 오늘의 운세 화면으로.
export async function listenTaps(router) {
  const notifications = await plugin()
  notifications.addListener('localNotificationActionPerformed', ({ notification }) => {
    router.push(notification.extra?.route ?? '/today')
  })
}

// 앱을 켤 때 한 번 부른다. 설정과 지금 보는 사람이 바뀌면 다시 예약한다.
export async function startDailyNotify(router, { watch, currentResult, settings }) {
  if (!canNotify()) return
  await listenTaps(router)
  watch(() => [settings.notify, settings.notifyHour, currentResult.value], async ([on, hour, result]) => {
    try {
      if (on && result && !result.error) await scheduleDaily(result, hour)
      else await cancelDaily()
    } catch { /* 알림을 못 걸어도 앱은 그대로 쓴다 */ }
  }, { immediate: true })
}
