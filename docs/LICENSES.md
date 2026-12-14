# 사용 자료와 라이선스

| 이름 | 출처 | 라이선스 | 사용 위치 |
|---|---|---|---|
| Noto Sans KR | https://github.com/google/fonts/tree/main/ofl/notosanskr | SIL Open Font License 1.1 | 본문·입력 |
| Noto Serif KR | https://github.com/google/fonts/tree/main/ofl/notoserifkr | SIL Open Font License 1.1 | 제목·한자 |
| Vue 3 | https://github.com/vuejs/core | MIT | UI |
| vue-router | https://github.com/vuejs/router | MIT | 화면 이동 |
| Vite | https://github.com/vitejs/vite | MIT | 빌드 |
| @vitejs/plugin-vue | https://github.com/vitejs/vite-plugin-vue | MIT | Vue 빌드 연결 |
| TypeScript | https://github.com/microsoft/TypeScript | Apache-2.0 | Capacitor 설정 타입 |
| @capacitor/assets | https://github.com/ionic-team/capacitor-assets | MIT | 앱 에셋 생성 준비 |
| @capacitor/cli | https://github.com/ionic-team/capacitor | MIT | Capacitor 명령 |
| Capacitor | https://github.com/ionic-team/capacitor | MIT | 앱 셸 |
| lunar-javascript 1.7.9 | https://github.com/6tail/lunar-javascript | MIT | 빌드할 때 절기·합삭 천문 계산(寿星天文历), 테스트의 교차 검증. 앱에는 들어가지 않음 |
| korean-lunar-calendar 0.4.0 | https://github.com/usingsky/korean_lunar_calendar_js | MIT | 테스트에서 한국 음력 대조. 앱에는 들어가지 않음 |
| IANA tz 데이터베이스 (Asia/Seoul, ROK 규칙) | https://github.com/eggert/tz | 퍼블릭 도메인 | 표준시·서머타임 표 (`src/calendar/timezone.js`) |
| 한국천문연구원 음양력 정보·특일 정보 API | https://www.data.go.kr/data/15012679/openapi.do, https://www.data.go.kr/data/15012690/openapi.do | 공공데이터, 이용허락범위 제한 없음 | 테스트 기준 자료 (`scripts/fetch-kasi.mjs`). 앱은 API를 호출하지 않음 |
| 2024·2025년 입춘 시각 | 한국천문연구원 월력요항 https://astro.kasi.re.kr/life/post/calendarData | 사실 정보 | 테스트 기준값 |

폰트 라이선스 원문은 설치 후 `licenses/`에 복사합니다. 앱 아이콘, 스플래시, 오행·십이지 아이콘, 장식, 공유 카드 배경은 이 프로젝트에서 직접 그린 원본입니다. 외부 이미지와 아이콘 세트는 사용하지 않았습니다. 풀이 문장은 모두 새로 쓴 임시 문구이며 고전 인용이 아닙니다.
