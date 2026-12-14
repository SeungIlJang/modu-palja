import { App } from '@capacitor/app'
import router from '../router/index.js'

// 안드로이드 뒤로 가기: 첫 화면에서는 앱을 닫고, 그 밖에서는 앞 화면으로 돌아간다.
// 이 처리가 없으면 어느 화면에서든 뒤로 가기가 앱을 닫아 버린다. 앱 안에서만 불러온다.
export function startBackButton() {
  App.addListener('backButton', ({ canGoBack }) => {
    if (router.currentRoute.value.path === '/') App.exitApp()
    else if (canGoBack) router.back()
    else router.replace('/')
  })
}
