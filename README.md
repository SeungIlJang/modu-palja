# 모두의 팔자 · 아이고내팔자야

생년월일과 태어난 시각을 넣으면 사주팔자를 보여 주는 Vue 3 + Capacitor 모바일 앱입니다. 앱 ID는 `com.moduseries.palja`이고, "모두의 인성측정"(`../ai-human-scanner`)과 같은 시리즈입니다. 재미로 보는 운세이며 과학적 근거가 있는 예측이 아닙니다.

## 실행

```bash
npm install
npm run dev
npm test
npm run build
```

Vite 8은 Node.js 20.19 이상 또는 22.12 이상을 요구합니다.

## 지금 되는 것 (4단계까지)

- **입력**: 양력/음력, 윤달(그해 윤달이 있는 달에서만 고를 수 있음), 시·분 또는 "몰라요", 태어난 곳(시각 보정용), 성별(대운 방향용), 별명(선택).
  - 이전에 본 사람은 첫 화면의 "다시 보기" 한 번으로 결과가 열립니다.
- **결과 홈**: 8글자를 한자, 한글 읽기, 쉬운 뜻, 오행 색, 십성과 함께 보여 줍니다. 아래에 올해 세운 한 줄과 계산 정보가 있습니다.
- **사주 자세히**: 오행 분포, 십성 다섯 갈래, 기둥별 십성·십이운성·지장간, 대운 10개(지금 지나는 대운 강조), 올해 세운.
- **저장한 사람**: 기기의 localStorage에만 저장합니다. 전환할 수 있고, 삭제는 한 번 더 눌러 확인합니다.
- **오늘의 운세**: 그날의 일진이 내 일간에게 어떤 십성인지, 내 일지와 합·충인지로 봐요. 첫 화면에 오늘 카드(무료), 자세히(흐름·관심사별 한마디·하면 좋은 일과 삼갈 일·색과 방향)는 하루 한 번 광고로 열어요. 내일 미리 보기와, 앱에서는 아침 알림(기기 안 예약, 서버 없음)도 있어요.
- **궁합**: 저장한 두 사람을 연인·부부, 사업·동업, 친구, 가족 사이로 맞대 봐요. 천간합, 일지·띠의 합·충·원진, 일간 오행의 상생·상극, 오행 보완, 태어난 철, 관계별로 눈여겨보는 별로 5단계를 정하고(`docs/CALCULATION.md`), 단계와 총평은 무료, 서로에게 어떤 사람인지·부딪히는 지점과 푸는 법·올해(신년) 두 사람의 흐름 등 자세한 풀이는 보상형 광고로 열어요. 두 사람 조합마다 한 번만 열면 돼요. 궁합도 이미지와 링크로 공유할 수 있고, 링크에는 관계·단계·두 일간만 담겨요.
- **설정**: 글자 크기 3단계, 밝게/어둡게/기기 설정, 움직임 줄이기, 계산 옵션(서머타임, 태양시, 균시차, 자시 처리).

- **토정비결**: 음력 생일과 보려는 해(작년·올해·내년)로 144괘 중 하나를 짓고 총운, 열두 달 풀이, 사람마다 다른 문장 두 개를 보여 줘요. 27괘는 국립중앙도서관 필사본 원문(쪽 번호 표시)을 함께 보여 주고, 나머지는 "괘의 원리로 새로 씀"이라고 적어요. 작괘 과정도 펼쳐 볼 수 있어요. 규칙은 `docs/CALCULATION.md`, 글 방침은 `docs/READINGS.md`.

- **사주 풀이**: 칭호와 일간 풀이는 결과 홈에 늘 열려 있고(『滴天髓』 원문 포함), 오행·십성·대운·세운 풀이는 사주 자세히 화면에서 보상형 광고로 열어요. 토정비결 총운과 열두 달도 같은 잠금을 써요. 한 번 연 사람은 다시 광고 없이 열려요.
- **공유**: 이미지 카드와 링크. 칭호·일간·오행 개수·올해 한 줄만 담고 생년월일과 여덟 글자는 담지 않아요. 링크는 `?d=코드`로 열려 친구 화면(`#/shared/코드`)을 보여 줘요.
- **OTA 업데이트**: 앱이 켜질 때 사이트의 `ota/latest.json`을 읽어 새 웹 번들을 받아요(@capgo/capacitor-updater, 자동 업데이트 끔). 배포는 `.github/workflows/deploy.yml`.
- **글꼴**: Noto Sans/Serif KR을 앱이 쓰는 글자(2,805자)로 잘라 33MB → 1.1MB. 글이 바뀌면 `npm run fonts`(fonttools 필요)를 다시 돌려요. 원본은 `fonts-src/`.

- **네이티브 프로젝트**: `android/`, `ios/`(Swift Package Manager라 CocoaPods 불필요). 세로 화면 고정, 아이콘·스플래시는 `resources/`에서 생성. 광고 플러그인은 AdMob ID를 받기 전까지 빼 둠.

- **개인정보**: 안드로이드 클라우드 백업을 껐어요(`allowBackup=false`). 입력한 생년월일이 기기 밖으로 복사되지 않게 하려는 것이라, 기기를 바꾸면 저장한 사람은 옮겨지지 않아요.

아직 확인 못 한 것: 실제 기기·에뮬레이터 실행(이 PC에 Android SDK가 없음), iOS 빌드(맥 필요).

## 모두의 인성측정에서 가져온 코드

| 이 앱 파일 | 가져온 곳 | 바꾼 점 |
|---|---|---|
| `src/utils/reward.js`, `src/utils/platform.js`, `src/utils/shareMethod.js`, `src/utils/liveUpdate.js`, `src/stores/update.js`, `src/services/rewardedAd.js` | 같은 이름 파일 | 그대로 |
| `src/services/rewardGate.js` | `services/rewardGate.js` | 주석만 |
| `src/services/nativeShare.js` | `services/nativeShare.js` | 공유 창 제목 |
| `src/services/liveUpdate.js` | `services/liveUpdate.js` | "바로 적용해도 되는 때"를 입력 화면으로 |
| `src/utils/readingTeaser.js` | `utils/wealthTeaser.js` | 잠긴 풀이 목록과 버튼 문구만 남김 |
| `src/services/shareCode.js` | `services/shareCode.js` | base64url 방식만 쓰고 담는 내용은 새로 정함 |
| `src/utils/shareCard.js`, `src/components/ShareButton.vue` | `utils/shareCard.js`, `views/ResultView.vue`의 공유 부분 | 그림은 새로, 공유 흐름은 그대로 |
| `src/components/VersionLine.vue`, `UpdateBanner.vue` | 같은 이름 컴포넌트 | 색을 이 앱 토큰으로 |
| `scripts/ota-publish.mjs`, `.github/workflows/deploy.yml`, `vite.config.js`의 사이트 주소·OTA 버전 부분 | 같은 파일 | 링크 미리보기 페이지 생성은 뺌 |
| `tests/reward.test.js`, `tests/shareMethod.test.js`, `tests/liveUpdate.test.js` | 같은 이름 테스트 | 그대로 |

## 직접 해야 하는 일

1. **네이티브 명령은 Node 22로**: Capacitor CLI가 Node 22를 요구해요. nvm의 22.18로 `npm run build && npx cap sync`를 돌려요. 앱 빌드에는 Android Studio(SDK)가, iOS 빌드에는 맥의 Xcode가 필요해요.
2. **AdMob**: 앱 ID와 보상형 광고 단위 ID(Android, iOS)를 발급받아 알려 주세요. 받으면 `package.json`의 `ads`에 넣고, `capacitor.config.ts`의 `includePlugins`에 `@capacitor-community/admob`을 더하고, AndroidManifest.xml·Info.plist에 앱 ID를 넣어요. 그 전에는 광고 없이 풀이가 바로 열려요.
3. **GitHub 저장소와 Pages**: `package.json`의 `homepage`를 `https://seungiljang.github.io/modu-palja/`로 두었어요. 다른 주소면 알려 주세요. 공유 링크와 OTA가 이 주소를 써요.
4. **스토어 등록**: 플레이 콘솔·앱스토어 커넥트 등록, 개인정보처리방침 URL(입력 정보는 기기에만 저장, 광고 SDK는 광고 식별자를 쓸 수 있음).
5. **(선택) KASI API 키**: `KASI_SERVICE_KEY=... npm run fetch:kasi` 후 `npm test`로 만세력을 공식 자료와 대조.

## 계산

만세력은 기기 안에서 계산합니다. 표를 만드는 방법, 기본 옵션과 근거, 검증 결과는 [docs/CALCULATION.md](docs/CALCULATION.md)에 있습니다.

```bash
npm run build:calendar                                  # 절기·음력 표 다시 만들기
KASI_SERVICE_KEY=<인증키> npm run fetch:kasi            # 한국천문연구원 자료를 받아 테스트로 대조
```

## 개인정보

생년월일, 시각, 별명은 이 기기의 localStorage에만 저장하고 어디로도 보내지 않습니다. 서버와 로그인이 없습니다.

## 문서

- [docs/CALCULATION.md](docs/CALCULATION.md): 계산 방식과 옵션
- [docs/DESIGN.md](docs/DESIGN.md): 디자인 방향과 토큰
- [docs/LICENSES.md](docs/LICENSES.md): 사용한 자료와 라이선스
