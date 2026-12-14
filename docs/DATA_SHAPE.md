# 화면 데이터 계약

모든 화면 데이터는 `src/services/fortune.js`의 `getSaju(input)` 및 `getTojeong(input, year)`에서 받습니다. 현재 JSON은 **디자인 확인용 임시 데이터**이며 계산 결과가 아닙니다.

## 입력

`{ calendar: 'solar'|'lunar', leap: boolean, year, month, day, timeBranch, hour, minute, gender, nickname }`. `timeBranch`는 `unknown`, `exact` 또는 12시진의 영문 키입니다. 실제 계산 연동 시 날짜와 시각 유효성을 서비스 계층에서도 검사해야 합니다.

## 사주 결과

`{ nickname, title, yearSummary, pillars, elements, strong, weak, featured, decades, yearReading, locked, mock }`

- `pillars`: `[시주, 일주, 월주, 연주]` 순서의 4개 `{label, stem, branch}`. 천간과 지지는 `{hanja, reading, meaning, element}`이고 시를 모르면 시주의 두 값은 `null`입니다.
- `element`: `wood|fire|earth|metal|water`. `elements`는 각 `{key,label,count}`의 배열입니다.
- `featured`, `yearReading`, `locked`: 풀이 항목 `{title,text,original,source}`. 실제 원문과 출처를 별도 검증 후 삽입하세요. 현재 값은 명시적인 자리 표시입니다.
- `decades`: `{age,name,current?}`의 배열. `current`는 화면 강조용입니다.

## 토정비결 결과

`{ year, nickname, name, trigrams, overall, months, mock }`

- `trigrams`: 상·중·하괘 순서의 `{label,number,name}`.
- `overall`: 위 풀이 항목과 같은 형태.
- `months`: 1~12월의 `{month,title,text}`.

## 교체 지점

`src/services/fortune.js`의 두 함수만 실제 계산 서비스로 교체합니다. 광고 연결은 `src/services/unlock.js`의 `unlockReadings()`를 교체합니다. 입력에서 mock 예시를 확인하려면 개발 도구에서 `state.input.mockCase`에 `unknown`, `leap`, `imbalance`, `long`, `error`를 지정할 수 있습니다.
