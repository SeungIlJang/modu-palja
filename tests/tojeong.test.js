import test from 'node:test'
import assert from 'node:assert/strict'
import {
  computeTojeong, taeseNumber, wolgeonNumber, iljinNumber, yearPillar, monthPillar, dayPillar, ALL_CODES,
} from '../src/tojeong/gwae.js'
import { lunarToSolar, lunarMonthLength } from '../src/calendar/lunar.js'

const STEMS = '甲乙丙丁戊己庚辛壬癸'
const BRANCHES = '子丑寅卯辰巳午未申酉戌亥'
const parse = name => ({ stem: STEMS.indexOf(name[0]), branch: BRANCHES.indexOf(name[1]) })

// 국립중앙도서관 필사본 『土亭秘訣』 25쪽 수표에서 읽은 칸(오른쪽부터 세 수).
// 乙酉 칸은 판독이 乙未와 똑같이 나와 오독이나 필사 오류로 보고 제외했다.
const MANUSCRIPT = {
  甲子: [20, 18, 18], 甲申: [21, 16, 19], 甲辰: [22, 14, 20], 甲戌: [22, 14, 20], 甲午: [18, 18, 16],
  乙丑: [21, 16, 19], 乙亥: [19, 12, 17], 乙未: [21, 16, 19], 乙巳: [17, 12, 15],
}

test('수표는 필사본에서 읽은 칸과 맞는다: 태세수·월건수·일진수', () => {
  for (const [name, expected] of Object.entries(MANUSCRIPT)) {
    const p = parse(name)
    assert.deepEqual([taeseNumber(p), wolgeonNumber(p), iljinNumber(p)], expected, name)
  }
})

test('간지 계산: 2026 丙午년, 정월 庚寅, 2024-02-10(설) 甲辰일', () => {
  const name = p => STEMS[p.stem] + BRANCHES[p.branch]
  assert.equal(name(yearPillar(2026)), '丙午')
  assert.equal(name(monthPillar(2026, 1)), '庚寅')
  assert.equal(name(monthPillar(2024, 1)), '丙寅')
  assert.equal(name(dayPillar(2024, 2, 10)), '甲辰')
})

test('한 사람의 작괘를 손으로 따라 계산한 값과 같다', () => {
  // 음력 1990-03-15생, 2026년.
  const r = computeTojeong({ year: 1990, month: 3, day: 15, leap: false }, 2026)
  const age = 2026 - 1990 + 1
  const upper = (age + taeseNumber(yearPillar(2026))) % 8 || 8
  const days = lunarMonthLength(2026, 3)
  const middle = (days + wolgeonNumber(monthPillar(2026, 3))) % 6 || 6
  const s = lunarToSolar(2026, 3, 15)
  const lower = (15 + iljinNumber(dayPillar(s.year, s.month, s.day))) % 3 || 3
  assert.equal(r.code, `${upper}${middle}${lower}`)
  assert.equal(r.age, 37)
})

test('괘 번호는 늘 144괘 안에 있고, 여러 해에 걸쳐 144괘가 모두 나온다', () => {
  const seen = new Set()
  for (let year = 1930; year <= 2010; year += 1) {
    for (let month = 1; month <= 12; month++) {
      for (const day of [1, 9, 17, 29, 30]) {
        for (const target of [2025, 2026, 2027]) {
          const r = computeTojeong({ year, month, day, leap: false }, target)
          assert.ok(ALL_CODES.includes(r.code), r.code)
          seen.add(r.code)
        }
      }
    }
  }
  assert.equal(ALL_CODES.length, 144)
  assert.equal(seen.size, 144)
})

test('30일생인데 올해 생월이 작은달이면 그달 마지막 날 일진을 쓰고 알린다', () => {
  let found = 0
  for (let month = 1; month <= 12; month++) {
    if (lunarMonthLength(2026, month) !== 29) continue
    const r = computeTojeong({ year: 1980, month, day: 30, leap: false }, 2026)
    assert.equal(r.steps.middle.days, 29)
    assert.match(r.notes.join(' '), /29일의 일진/)
    found++
  }
  assert.ok(found > 0)
})

test('윤달생은 평달로 보고 알린다, 범위 밖은 오류', () => {
  const r = computeTojeong({ year: 2023, month: 2, day: 15, leap: true }, 2026)
  assert.match(r.notes[0], /윤2월생/)
  assert.throws(() => computeTojeong({ year: 2000, month: 1, day: 1 }, 1999))
  assert.throws(() => computeTojeong({ year: 2000, month: 1, day: 1 }, 2101))
})

test('문자열로 들어온 날짜도 숫자로 계산한다', () => {
  const a = computeTojeong({ year: '1990', month: '3', day: '15' }, 2026)
  const b = computeTojeong({ year: 1990, month: 3, day: 15 }, 2026)
  assert.equal(a.code, b.code)
})
