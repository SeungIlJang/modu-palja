# App Store 출시 기록 (iOS)

브랜치 `release/ios-appstore-20261215`, 워크트리 `../modu-palja-ios-store`. main `7cc4d78`(궁합 확장) 기준.

## 빌드

- 앱 ID 6847396828, 번들 `com.moduseries.palja`, 팀 QNURT5NDS4, 자동 서명.
- 1.0 빌드 1은 이전에 이미 올라가 있었다. 2026-12-15 최신 main으로 빌드 2를 올렸고, 이어서 **빌드 3**을 올렸다(`xcodebuild -exportArchive`, 업로드 성공).
- 빌드 3에서 바뀐 것: `capacitor.config.ts`의 `CapacitorUpdater.statsUrl: ''`. 이 플러그인은 기본값으로 기기 ID·버전을 `plugin.capgo.app/stats`로 보낸다. 끄지 않으면 개인정보처리방침(운영자 수집 없음)과 App Store "데이터 수집 안 함" 신고가 사실과 어긋난다. **이 수정은 main(안드로이드 포함)에도 합쳐야 한다.**
- 다시 만들 때:
  ```
  npm ci && npm test && npm run build && npx cap sync ios
  # project.pbxproj 의 CURRENT_PROJECT_VERSION 을 올린 뒤
  xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' -archivePath release/ModuPalja-1.0-<빌드>.xcarchive -allowProvisioningUpdates archive
  xcodebuild -exportArchive -archivePath release/ModuPalja-1.0-<빌드>.xcarchive -exportOptionsPlist ios/ExportOptions-AppStore.plist -exportPath release/export-1.0-<빌드> -allowProvisioningUpdates
  ```
- AdMob 없이 올린 빌드라 풀이는 광고 없이 바로 열린다.

## App Store Connect (2026-12-15 입력·저장)

- 버전 1.0: 프로모션 텍스트, 설명(`docs/STORE.md`에서 광고 문장만 뺌), 키워드, 지원 URL(`privacy.html`), 저작권 `2026 모두의 시리즈`, 심사 메모(영문), 로그인 불필요, 승인 후 자동 출시.
- 앱 정보: 부제 "사주팔자·토정비결·궁합, 쉬운 말 운세", 카테고리 엔터테인먼트 / 라이프스타일.
- 스크린샷: `store-assets/ios-6.9/` (1320×2868, 7장, `scripts/store-screenshots-ios.mjs`). 업로드 순서 1, 2, 7, 3, 4, 5, 6. ASC 페이지가 외부 파일 불러오기를 막아 직접 끌어다 놓아야 한다.

- 심사 연락처 입력(이전 앱과 같은 값).
- 앱 정보: 콘텐츠 권한 "타사 콘텐츠 있음(권한 있음)"(적천수·토정비결 필사본 원문 인용), 연령 등급 4+(설문 모두 없음/아니요).
- 앱 개인정보: 처리방침 URL, "데이터가 수집되지 않음" **게시함**.
- 가격 무료, 판매 지역 대한민국만, Apple Silicon Mac·Vision Pro 배포 끔(확인하지 않았으므로).
- 버전에 붙어 있던 빌드 1은 뺐다(빌드 3이 처리되면 붙인다).

## 남은 일

1. 스크린샷 7장 끌어다 놓기.
2. 빌드 3 처리가 끝나면 버전 1.0에 빌드 3 추가.
3. 심사에 추가 → 제출(자동 출시 선택됨).
4. 이 브랜치의 `statsUrl` 수정을 main에 합치기.
