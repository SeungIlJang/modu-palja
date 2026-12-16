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

- 빌드 4(2026-12-16): iPhone 전용(`TARGETED_DEVICE_FAMILY = 1`). 1,2 로 두면 13형 iPad 스크린샷을 요구한다. iPad 화면은 확인하지 않았고 한 번 지원하면 뺄 수 없어 뺐다.
- 스크린샷: 6.9형(`store-assets/ios-6.9/`)과 6.3형(`store-assets/ios-6.3/`, 1206×2622) 각 7장을 자산 보관함에 올렸다. 제출에 필수인 것은 **Dynamic Island 중형(6.3형)** 칸이다.
  - 자산 보관함에 올리기만 하면 버전에 연결되지 않는다. 버전 페이지의 "헤더 및 검색 결과 ∨"를 눌러 **"앱 미리보기 및 스크린샷"**으로 바꾸고, 중형 탭에서 "자산 둘러보기"로 1, 2, 7, 3, 4, 5, 6 순서대로 골라 저장해야 한다.
  - 촬영: `SHOT_W=402 SHOT_H=874 node scripts/store-screenshots-ios.mjs http://localhost:5191/ store-assets/ios-6.3` (기본값은 6.9형 440×956).

## 제출 (2026-12-16 08:57)

- 버전 1.0, 빌드 4를 **심사에 제출**했다. 상태 "심사 대기 중", 승인 후 자동 출시.

## 남은 일

1. 심사 결과 기다리기(최대 48시간, 이메일). 거절되면 사유에 맞춰 고친다. 새 빌드를 내려면 심사에서 이 버전을 빼야 한다.
2. 이 브랜치의 `statsUrl` 수정(OTA 통계 전송 끄기)을 main에 합치기. 안드로이드도 같은 문제가 있다.
3. AdMob을 넣는 버전을 낼 때는 개인정보 신고("수집 안 함")와 설명의 광고 문장을 함께 고친다.

## 2026-12-16 심사 회신과 빌드 5 재제출

- 14:34 Guideline 2.1 정보 요청(실기기 화면 녹화 + 앱 설명). 앱 심사 메모 칸에 설명을 넣고, 회신에 1~7번 답변(docs/APP_REVIEW_REPLY.md)과 녹화 영상을 첨부해 보냄(20:12).
- 녹화 중 발견한 버그 2건을 고침(256f0a7):
  - 한자 원문이 카드 오른쪽으로 넘침: iOS WebKit은 붙은 `<ruby>` 사이에서 줄을 바꾸지 않음 → HanjaText 글자 사이에 `<wbr>`.
  - 토정비결 화면에 뒤로 가기 없음 → "← 결과 홈" 링크.
- 빌드 5 업로드 후 버전에 붙이고 "앱 심사에 다시 제출" → 심사 대기 중.
