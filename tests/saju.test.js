// The four pillars and what follows from them, against lunar-javascript (an independent implementation of the
// same conventions) and against hand-checked boundary cases.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { computeSaju, normalizeDate } from '../src/calendar/saju.js'
import { BRANCHES, STEMS } from '../src/calendar/ganzhi.js'

const { Solar } = createRequire(import.meta.url)('lunar-javascript')
const TEN_GOD = { 比肩: '比肩', 劫财: '劫財', 食神: '食神', 伤官: '傷官', 偏财: '偏財', 正财: '正財', 七杀: '偏官', 正官: '正官', 偏印: '偏印', 正印: '正印' }
const STAGE = { 长生: '長生', 沐浴: '沐浴', 冠带: '冠帶', 临官: '建祿', 帝旺: '帝旺', 衰: '衰', 病: '病', 死: '死', 墓: '墓', 绝: '絶', 胎: '胎', 养: '養' }
const SIMPLE = { 甲: '甲', 乙: '乙', 丙: '丙', 丁: '丁', 戊: '戊', 己: '己', 庚: '庚', 辛: '辛', 壬: '壬', 癸: '癸' }

// A fixed pseudo-random sequence, so a failure can be repeated.
function random(seed) {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed / 2147483648
  }
}
const names = result => result.pillars.map(item => item?.name ?? '--').join(' ')
const solarClock = seconds => {
  const d = new Date(seconds * 1000)
  return Solar.fromYmdHms(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds())
}

test('pillars, ten gods, life stages and 대운 match lunar-javascript for 3000 random births', () => {
  const next = random(20261214)
  for (let i = 0; i < 3000; i++) {
    const year = 1901 + Math.floor(next() * 199)
    const date = new Date(Date.UTC(year, 0, 1) + Math.floor(next() * 365) * 86400000)
    const input = {
      calendar: 'solar', year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(),
      hour: Math.floor(next() * 24), minute: Math.floor(next() * 60), gender: next() < 0.5 ? 'male' : 'female'
    }
    const zi = next() < 0.5 ? 'split' : 'nextDay'
    const got = computeSaju(input, { region: null, dst: false, zi })
    const label = `${JSON.stringify(input)} ${zi}`

    // Year and month turn at instants: give lunar-javascript the same instant on its Beijing clock.
    const atInstant = solarClock(got.time.utc + 8 * 3600).getLunar().getEightChar()
    assert.equal(got.pillars[3].name, atInstant.getYear(), label)
    assert.equal(got.pillars[2].name, atInstant.getMonth(), label)
    // Day and hour are read on the local clock. Sect 2 is 야자시 (split), sect 1 turns the day at 23:00.
    const r = got.time.reading
    const local = Solar.fromYmdHms(r.year, r.month, r.day, r.hour, r.minute, 0).getLunar().getEightChar()
    local.setSect(zi === 'split' ? 2 : 1)
    assert.equal(got.pillars[1].name, local.getDay(), label)
    assert.equal(got.pillars[0].name, local.getTime(), label)

    // Ten gods of the stems and of each branch's main stem, and the life stages, for the year pillar.
    const year8 = solarClock(got.time.utc + 8 * 3600).getLunar().getEightChar()
    year8.setSect(2)
    if (year8.getDayGan() === STEMS[got.dayMaster.index].hanja) {
      assert.equal(got.pillars[3].stem.tenGod.hanja, TEN_GOD[year8.getYearShiShenGan()], label)
      assert.equal(got.pillars[3].branch.tenGod.hanja, TEN_GOD[year8.getYearShiShenZhi()[0]], label)
      assert.equal(got.pillars[3].branch.stage.hanja, STAGE[year8.getYearDiShi()], label)
      // The main hidden stem agrees. The full lists differ by convention: the Korean table this app uses
      // gives 午 three (丙己丁) where lunar-javascript gives two (丁己); see the next test.
      assert.equal(got.pillars[3].branch.hiddenStems.at(-1).hanja, SIMPLE[year8.getYearHideGan()[0]], label)
    }

    // 대운: direction, the pillars, and the exact start (3 days = 1 year), from the same instant.
    const yun = atInstant.getYun(input.gender === 'male' ? 1 : 0, 2)
    assert.equal(got.daeun.forward, yun.isForward(), label)
    const theirs = yun.getDaYun().slice(1, 9).map(item => item.getGanZhi())
    assert.deepEqual(got.daeun.periods.slice(0, 8).map(item => item.name), theirs, label)
    const theirStart = yun.getStartYear() + yun.getStartMonth() / 12 + yun.getStartDay() / 360 + yun.getStartHour() / 8640
    assert.ok(Math.abs(got.daeun.exactYears - theirStart) < 0.01, `${label} ${got.daeun.exactYears} vs ${theirStart}`)
  }
})

test('지장간 follow the common Korean table (여기·중기·정기, main stem last)', () => {
  const table = Object.fromEntries(BRANCHES.map(branch => [branch.hanja, branch.hidden.map(stem => STEMS[stem].hanja).join('')]))
  assert.deepEqual(table, {
    子: '壬癸', 丑: '癸辛己', 寅: '戊丙甲', 卯: '甲乙', 辰: '乙癸戊', 巳: '戊庚丙',
    午: '丙己丁', 未: '丁乙己', 申: '戊壬庚', 酉: '庚辛', 戌: '辛丁戊', 亥: '戊甲壬'
  })
})

const base = { calendar: 'solar', gender: 'male' }
const plain = { region: null, dst: false }

test('the year and month pillars turn at the minute of 입춘 (2024-02-04 17:27 KST)', () => {
  assert.equal(names(computeSaju({ ...base, year: 2024, month: 2, day: 4, hour: 17, minute: 26 }, plain)), '辛酉 戊戌 乙丑 癸卯')
  assert.equal(names(computeSaju({ ...base, year: 2024, month: 2, day: 4, hour: 17, minute: 28 }, plain)), '辛酉 戊戌 丙寅 甲辰')
})

test('자시: 22:59 is 亥, 23:00 opens 子 of the next day, and the day turns at 23:00 only in nextDay mode', () => {
  const at = (hour, minute, zi) => computeSaju({ ...base, year: 2000, month: 1, day: 1, hour, minute }, { ...plain, zi }).pillars
  assert.equal(at(22, 59, 'split')[0].name, '癸亥')
  assert.equal(at(22, 59, 'split')[1].name, '戊午')
  assert.equal(at(23, 0, 'split')[0].name, '甲子')
  assert.equal(at(23, 0, 'split')[1].name, '戊午')
  assert.equal(at(23, 0, 'nextDay')[1].name, '己未')
  assert.equal(at(0, 59, 'split')[0].name, '壬子')
  assert.equal(at(1, 0, 'split')[0].name, '癸丑')
})

test('the default solar time correction moves Seoul about 32 minutes earlier, and can change the hour', () => {
  const corrected = computeSaju({ ...base, year: 2000, month: 1, day: 1, hour: 1, minute: 20 }, { dst: false })
  assert.equal(corrected.time.reading.shiftMinutes, -32)
  assert.equal(corrected.time.reading.text, '00:47') // 01:20 − 32.08 min = 00:47:55
  assert.equal(corrected.pillars[0].branch.hanja, '子')
  const busan = computeSaju({ ...base, year: 2000, month: 1, day: 1, hour: 1, minute: 20 }, { dst: false, region: 'busan' })
  assert.equal(busan.time.reading.shiftMinutes, -24)
})

test('daylight saving: 09:30 on 1988-08-18 is 08:30 standard time, 07:57 Seoul solar time (辰時)', () => {
  const result = computeSaju({ ...base, gender: 'female', year: 1988, month: 8, day: 18, hour: 9, minute: 30 })
  assert.equal(result.time.dst, true)
  assert.equal(result.time.reading.text, '07:57')
  assert.equal(names(result), '庚辰 乙巳 庚申 戊辰')
  assert.match(result.notes.join(' '), /서머타임/)
})

test('1954–1961 clocks ran at UTC+8:30: noon in Seoul was 11:57:55 solar time', () => {
  const result = computeSaju({ ...base, year: 1960, month: 1, day: 1, hour: 12, minute: 0 })
  assert.equal(result.time.reading.text, '11:57')
})

test('without the birth time there is no hour pillar, six characters, and a warning on a 節 day', () => {
  const result = computeSaju({ ...base, year: 2024, month: 2, day: 4, hour: null })
  assert.equal(result.pillars[0], null)
  assert.equal(result.total, 6)
  assert.equal(result.elements.reduce((sum, item) => sum + item.count, 0), 6)
  assert.match(result.notes.join(' '), /입춘/)
  const ordinary = computeSaju({ ...base, year: 2024, month: 3, day: 15, hour: null })
  assert.deepEqual(ordinary.notes, [])
  const full = computeSaju({ ...base, year: 2024, month: 3, day: 15, hour: 10, minute: 0 })
  assert.equal(full.elements.reduce((sum, item) => sum + item.count, 0), 8)
})

test('lunar input with a leap month is converted, and impossible dates are refused with a reason', () => {
  assert.deepEqual(normalizeDate({ calendar: 'lunar', year: 2023, month: 2, day: 15, leap: true }).solar, { year: 2023, month: 4, day: 5 })
  assert.deepEqual(normalizeDate({ calendar: 'lunar', year: 2023, month: 2, day: 15, leap: false }).solar, { year: 2023, month: 3, day: 6 })
  assert.match(normalizeDate({ calendar: 'lunar', year: 2024, month: 2, day: 1, leap: true }).error, /윤달/)
  assert.match(normalizeDate({ calendar: 'solar', year: 2023, month: 2, day: 29 }).error, /29일이 없어요/)
  assert.match(normalizeDate({ calendar: 'solar', year: 1899, month: 12, day: 31 }).error, /1900년부터/)
  assert.match(computeSaju({ ...base, gender: 'other', year: 2000, month: 1, day: 1, hour: null }).error, /성별/)
  assert.match(computeSaju({ ...base, year: 2000, month: 1, day: 1, hour: 24, minute: 0 }).error, /시각/)
})

test('the whole supported range computes: 1900-01-01 and 2100-12-31 at 23:59', () => {
  assert.ok(computeSaju({ ...base, year: 1900, month: 1, day: 1, hour: 0, minute: 0 }).pillars[3])
  assert.ok(computeSaju({ ...base, year: 2100, month: 12, day: 31, hour: 23, minute: 59 }).pillars[3])
})

test('대운 runs forward for a yang year and a man, backward for a yang year and a woman', () => {
  const man = computeSaju({ ...base, year: 2024, month: 3, day: 15, hour: 10, minute: 0 })
  const woman = computeSaju({ ...base, gender: 'female', year: 2024, month: 3, day: 15, hour: 10, minute: 0 })
  assert.equal(man.daeun.forward, true)
  assert.equal(woman.daeun.forward, false)
  assert.equal(man.daeun.periods[0].name, '戊辰')
  assert.equal(woman.daeun.periods[0].name, '丙寅')
  assert.ok(man.daeun.start >= 1 && man.daeun.start <= 10)
})

test('세운 of a year is that year\'s pillar from 입춘', () => {
  const result = computeSaju({ ...base, year: 1990, month: 5, day: 5, hour: null }, {}, { targetYear: 2026 })
  assert.equal(result.seun.name, '丙午')
  assert.equal(result.seun.year, 2026)
})
