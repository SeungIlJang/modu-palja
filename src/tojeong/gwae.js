// 토정비결 작괘(作卦). 음력 생년월일과 보려는 해로 상·중·하괘를 정한다.
// 규칙 출처: 한국민족문화대백과사전 '토정비결'(E0059207) — 상괘 8·중괘 6·하괘 3으로 나눈 나머지.
// 수표: 국립중앙도서관 소장 필사본 『土亭秘訣』(Wikimedia Commons, 공유 저작물) 25~26쪽의 60갑자 수표.
//   필사본 수표의 세 수는 아래 선천수·중천수 합과 맞는다(tests/tojeong.test.js에서 읽은 칸을 대조).
import { lunarMonthLength, lunarToSolar, julianDay, LUNAR_RANGE } from '../calendar/lunar.js'

// 선천수(先天數)와 중천수(中天數). 천간 甲乙丙丁戊己庚辛壬癸, 지지 子丑寅卯辰巳午未申酉戌亥 순서.
export const STEM_PRE = [9, 8, 7, 6, 5, 9, 8, 7, 6, 5]
export const STEM_MID = [11, 10, 9, 8, 7, 11, 10, 9, 8, 7]
export const BRANCH_PRE = [9, 8, 7, 6, 5, 4, 9, 8, 7, 6, 5, 4]
export const BRANCH_MID = [9, 11, 8, 8, 11, 7, 7, 11, 10, 10, 11, 9]

// 태세수 = 천간 중천수 + 지지 중천수, 월건수 = 천간 선천수 + 지지 선천수, 일진수 = 천간 선천수 + 지지 중천수.
export const taeseNumber = ({ stem, branch }) => STEM_MID[stem] + BRANCH_MID[branch]
export const wolgeonNumber = ({ stem, branch }) => STEM_PRE[stem] + BRANCH_PRE[branch]
export const iljinNumber = ({ stem, branch }) => STEM_PRE[stem] + BRANCH_MID[branch]

const pillar = index => ({ stem: ((index % 60) + 60) % 60 % 10, branch: ((index % 60) + 60) % 60 % 12 })
// 음력 해의 간지(설날 기준). 1984 = 甲子.
export const yearPillar = year => pillar(year - 4)
// 음력 달의 월건. 정월 = 寅월, 천간은 연간에서 정한다(甲己년 정월 丙寅).
export const monthPillar = (year, month) => {
  const yearStem = yearPillar(year).stem
  return { stem: (2 * (yearStem % 5) + 2 + month - 1) % 10, branch: (month + 1) % 12 }
}
export const dayPillar = (year, month, day) => pillar(julianDay(year, month, day) + 49)

// 나머지가 0이면 나누는 수를 쓴다(8·6·3). 백과사전에 없는 관행이라 docs에 앱 규칙으로 적는다.
const remainder = (value, divisor) => value % divisor || divisor

export const TOJEONG_RANGE = { from: LUNAR_RANGE[0] + 1, to: LUNAR_RANGE[1] - 1 }

// birth: 음력 { year, month, day, leap }. target: 보려는 해(음력 해).
export function computeTojeong(birth, target) {
  const [year, month, day] = [birth.year, birth.month, birth.day].map(Number)
  if (!Number.isInteger(target) || target < TOJEONG_RANGE.from || target > TOJEONG_RANGE.to) {
    throw new RangeError(`${TOJEONG_RANGE.from}~${TOJEONG_RANGE.to}년만 볼 수 있어요.`)
  }
  if (target < year) throw new RangeError('태어난 해보다 앞선 해는 볼 수 없어요.')
  const notes = []
  const age = target - year + 1 // 세는 나이
  const taese = yearPillar(target)
  const upper = remainder(age + taeseNumber(taese), 8)

  // 윤달생은 같은 숫자의 평달로 본다(앱 규칙).
  if (birth.leap) notes.push(`윤${month}월생이라 그해 ${month}월로 계산했어요.`)
  const days = lunarMonthLength(target, month, false)
  const wolgeon = monthPillar(target, month)
  const middle = remainder(days + wolgeonNumber(wolgeon), 6)

  // 올해 생월에 그 날이 없으면(30일생, 작은달) 그달 마지막 날로 본다(앱 규칙).
  const usedDay = Math.min(day, days)
  if (usedDay !== day) notes.push(`그해 음력 ${month}월은 ${days}일까지라 ${usedDay}일의 일진으로 계산했어요.`)
  const solar = lunarToSolar(target, month, usedDay, false)
  const iljin = dayPillar(solar.year, solar.month, solar.day)
  const lower = remainder(day + iljinNumber(iljin), 3)

  return {
    code: `${upper}${middle}${lower}`,
    upper, middle, lower,
    target,
    age,
    steps: {
      upper: { age, pillar: taese, number: taeseNumber(taese) },
      middle: { days, pillar: wolgeon, number: wolgeonNumber(wolgeon) },
      lower: { day, pillar: iljin, number: iljinNumber(iljin), solar },
    },
    notes,
  }
}

// 144괘 번호 목록(111~863).
export const ALL_CODES = Array.from({ length: 144 }, (_, i) => `${Math.floor(i / 18) + 1}${Math.floor(i / 3) % 6 + 1}${i % 3 + 1}`)
