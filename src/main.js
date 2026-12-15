import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { isStoreApp } from './utils/platform.js'
import { loadVersion } from './stores/update.js'
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/app.css'

// 공유 링크(?d=코드)는 index.html의 인라인 스크립트가 라우터보다 먼저 #/shared/코드로 바꾼다.
// 설정 화면이 지금 버전을 보여 준다. 앱에서는 OTA로 새 웹 번들을 받는다(모두의 인성측정과 같은 방식).
const version = loadVersion()
if (isStoreApp(window)) {
  import('./services/backButton.js').then(({ startBackButton }) => startBackButton()).catch(() => {})
  // 아침 알림(알림 플러그인이 들어간 앱 빌드에서만 돈다)
  Promise.all([import('./services/dailyNotify.js'), import('vue'), import('./services/sajuResult.js'), import('./stores/people.js')])
    .then(([{ startDailyNotify }, { watch }, { currentResult }, { store }]) => startDailyNotify(router, { watch, currentResult, settings: store.settings })).catch(() => {})
  Promise.all([import('./services/liveUpdate.js'), version]).then(([{ startLiveUpdate }, own]) => startLiveUpdate(own)).catch(() => {})
}
createApp(App).use(router).mount('#app')
