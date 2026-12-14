# 모두의 팔자 · 아이고내팔자야

Vue 3 + Vite + vue-router + Capacitor 8로 만든 모바일 UI 퍼블리싱 프로젝트입니다. 앱 ID는 `com.moduseries.palja`입니다. 현재 결과는 **계산하지 않는 mock**이며 풀이와 원문도 임시 문구입니다.

## 실행

Capacitor CLI 8의 요구 사항에 맞춰 Node.js 22.12 이상을 사용합니다.

```sh
npm install
npm run dev
npm run build
```

웹 라우터는 참조 프로젝트와 같은 hash history를 사용합니다. `#/`에서 시작하면 입력 → 2.4초 연출 → 결과 홈으로 이동합니다. 결과 홈에서 사주 상세, 토정비결, 공유 카드로 갈 수 있습니다. 모든 화면은 URL로 직접 열어도 mock을 표시합니다.

## 다음 개발자를 위한 연결점

- 사주·토정비결: `src/services/fortune.js`의 두 함수만 실제 구현으로 교체합니다.
- 광고: `src/services/unlock.js`의 `unlockReadings()`를 광고 완료 콜백으로 교체합니다.
- 데이터 계약: `docs/DATA_SHAPE.md`.
- 디자인·화면 구성: `docs/DESIGN.md`.
- 외부 자료·폰트 라이선스: `docs/LICENSES.md`, `licenses/`.
- 아이콘·스플래시 원본: `resources/icon.png`(1024px), `resources/splash.png`(2732px).

설정의 계산 옵션은 현재 토글 상태만 저장합니다. 저장한 사람 데이터는 기기의 `localStorage`에만 저장합니다. 네트워크 주소, CDN, 원격 폰트 및 이미지는 화면에서 사용하지 않습니다.
