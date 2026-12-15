# App Store 출시 기록 (iOS)

브랜치 `release/ios-appstore-20261215`, 워크트리 `../modu-palja-ios-store`. main `7cc4d78`(궁합 확장) 기준.

## 빌드

- 앱 ID 6847396828, 번들 `com.moduseries.palja`, 팀 QNURT5NDS4, 자동 서명.
- 1.0 빌드 1은 이전에 이미 올라가 있었다. 2026-12-15 최신 main으로 **빌드 2**를 만들어 올렸다(`xcodebuild -exportArchive`, 업로드 성공).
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

## 남은 일

1. 스크린샷 7장 끌어다 놓기.
2. 빌드 선택을 1 → 2로 바꾸기(처리가 끝난 뒤).
3. 심사 연락처(이름·성·전화·이메일).
4. 앱 정보: 콘텐츠 권한, 연령 등급 설문.
5. 앱 개인정보: 처리방침 URL `https://seungiljang.github.io/modu-palja/privacy.html`, 데이터 수집 "수집 안 함".
6. 가격 및 사용 가능 여부: 무료, 판매 지역.
7. 심사에 추가 → 제출.
