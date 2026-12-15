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
| 『土亭秘訣』 필사본 (국립중앙도서관 CNTS-00076808100) | https://commons.wikimedia.org/wiki/File:CNTS-00076808100_-%E5%9C%9F%E4%BA%AD%E7%A7%98%E8%A8%A3-.pdf | 공유 저작물 (PD-South Korea, PD-scan) | 27괘 첫머리 원문(`src/tojeong/data/quotes.json`, 쪽 번호 표시), 25쪽 태세수·월건수·일진수 수표 대조 |
| 한국민족문화대백과사전 '토정비결' (E0059207) | https://encykorea.aks.ac.kr/Article/E0059207 | 사실 정보만 참고, 문장은 옮기지 않음 | 작괘 규칙(상괘 8, 중괘 6, 하괘 3) |
| 선천수·중천수 | 전통 역술의 수 배당 (사실·규칙) | 규칙 | 태세수·월건수·일진수 계산 (`src/tojeong/gwae.js`) |
| 『滴天髓』(滴天髓輯要) 天干論·歲運論·衰旺論·中和論·眾寡論 | https://zh.wikisource.org/wiki/%E6%BB%B4%E5%A4%A9%E9%AB%93 (판 번호: /02 rev 11117658, /09 rev 844369, /12 rev 844360, /13 rev 844361, /24 rev 844375) | 퍼블릭 도메인 | 사주 풀이 원문 14구절(`src/saju/data/sources.json`), 대조 자료 `tests/fixtures/wikisource/ditiansui.json` |
| @capacitor-community/admob 8.5.1 | https://github.com/capacitor-community/admob | MIT | 보상형 광고 (AdMob 앱 ID를 받은 뒤 네이티브에 넣음) |
| @capacitor/app 8.1.2 | https://github.com/ionic-team/capacitor-plugins | MIT | 안드로이드 뒤로 가기 처리 |
| @capacitor/share 8.0.3, @capacitor/filesystem 8.1.6 | https://github.com/ionic-team/capacitor-plugins | MIT | 앱에서 공유 시트, 공유 이미지 임시 저장 |
| @capacitor/local-notifications 8.3.1 | https://github.com/ionic-team/capacitor-plugins | MIT | 아침 알림(기기 안에서 예약, 서버 없음) |
| @capgo/capacitor-updater 8.54.3 | https://github.com/Cap-go/capacitor-updater | MPL-2.0 (파일을 고치지 않고 씀) | 앱의 웹 번들 OTA 업데이트 |
| fonttools 4.69 (빌드 도구) | https://github.com/fonttools/fonttools | MIT | 글꼴 줄이기 `scripts/subset-fonts.py`. 앱에는 들어가지 않음 |

폰트 라이선스 원문은 설치 후 `licenses/`에 복사합니다. 앱 아이콘, 스플래시, 오행·십이지 아이콘, 장식, 공유 카드 배경은 이 프로젝트에서 직접 그린 원본입니다. 외부 이미지와 아이콘 세트는 사용하지 않았습니다. 풀이 문장은 모두 이 앱에서 새로 썼습니다. 고전 원문은 위 표의 저작권 만료 자료에서만 옮겼고, 무엇이 책이고 무엇이 앱 규칙인지는 `docs/READINGS.md`에 적었습니다.
