import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.moduseries.palja',
  appName: '모두의 팔자',
  webDir: 'dist',
  backgroundColor: '#F6F0E4',
  server: { androidScheme: 'https' },
  // 광고 플러그인(@capacitor-community/admob)은 AdMob 앱 ID가 생기기 전까지 넣지 않는다.
  // ID 없이 넣으면 앱이 켜지자마자 꺼진다(모두의 인성측정에서 겪은 일). ID를 받으면 이 목록에 추가하고
  // AndroidManifest.xml / Info.plist에 앱 ID를 넣는다. 그 전에는 광고 없이 풀이가 바로 열린다.
  android: {
    includePlugins: ['@capacitor/app', '@capacitor/filesystem', '@capacitor/local-notifications', '@capacitor/share', '@capgo/capacitor-updater'],
  },
  ios: {
    includePlugins: ['@capacitor/app', '@capacitor/filesystem', '@capacitor/local-notifications', '@capacitor/share', '@capgo/capacitor-updater'],
  },
  plugins: {
    // statsUrl을 비워야 플러그인이 기기 ID·버전을 Capgo 서버(plugin.capgo.app/stats)로 보내지 않는다.
    // 개인정보처리방침과 App Store "데이터 수집 안 함" 신고가 이 설정에 기대고 있다.
    CapacitorUpdater: { autoUpdate: false, statsUrl: '' },
    // 아침 알림 아이콘(android/app/src/main/res/drawable/ic_stat_palja.xml)과 색
    LocalNotifications: { smallIcon: 'ic_stat_palja', iconColor: '#A43D32' },
  },
}

export default config
