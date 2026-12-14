// The calendar tables against independent sources: every day of the Korean lunar calendar, every solar term,
// and the legal time history.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dayNumber, fromDayNumber, leapMonthOf, lunarMonthLength, lunarToSolar, solarToLunar } from '../src/calendar/lunar.js'
import { TERM_NAMES, termAt } from '../src/calendar/terms.js'
import { legalOffsetMinutes, wallClockToUtc } from '../src/calendar/timezone.js'

const require = createRequire(import.meta.url)
const KoreanLunarCalendar = require('korean-lunar-calendar')
const { Solar } = require('lunar-javascript')
const DAY = 86400000
const kst = seconds => new Date((seconds + 9 * 3600) * 1000).toISOString().slice(0, 16).replace('T', ' ')

test('every day of 1900–2050 matches the Korean lunar calendar of korean-lunar-calendar (KASI-based)', () => {
  const misses = []
  for (let t = Date.UTC(1900, 0, 31); t <= Date.UTC(2050, 11, 31); t += DAY) {
    const date = new Date(t)
    const reference = new KoreanLunarCalendar()
    if (!reference.setSolarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())) continue
    const want = reference.getLunarCalendar()
    const got = solarToLunar(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate())
    if (got.year !== want.year || got.month !== want.month || got.day !== want.day || got.leap !== want.intercalation) misses.push(date.toISOString().slice(0, 10))
  }
  assert.deepEqual(misses.slice(0, 5), [])
})

test('Korean dates that differ from the Chinese calendar come out the Korean way', () => {
  // 설날 that falls a day later in Korea than in China.
  assert.deepEqual(lunarToSolar(1997, 1, 1), { year: 1997, month: 2, day: 8 })
  assert.deepEqual(lunarToSolar(2027, 1, 1), { year: 2027, month: 2, day: 7 })
  assert.deepEqual(lunarToSolar(2028, 1, 1), { year: 2028, month: 1, day: 27 })
  // Leap months that Korea places one month earlier than China.
  assert.equal(leapMonthOf(2012), 3)
  assert.equal(leapMonthOf(2017), 5)
  assert.equal(leapMonthOf(2023), 2)
  assert.equal(leapMonthOf(2033), 11)
})

test('lunar → solar → lunar round-trips for every day of 1900–2100 and months are 29 or 30 days', () => {
  for (let n = dayNumber(1900, 1, 31); n <= dayNumber(2100, 12, 31); n++) {
    const { year, month, day } = fromDayNumber(n)
    const lunar = solarToLunar(year, month, day)
    assert.ok(lunar, `${year}-${month}-${day}`)
    assert.deepEqual(lunarToSolar(lunar.year, lunar.month, lunar.day, lunar.leap), { year, month, day })
    assert.ok(lunar.monthLength === 29 || lunar.monthLength === 30)
  }
  assert.equal(lunarMonthLength(2024, 2, true), 0)
  assert.equal(lunarToSolar(2024, 2, 1, true), null)
})

test('after 2050, where KASI publishes no table, every month starts on China\'s new-moon day or the day after', () => {
  // Same new moons, dated an hour later in Korea (UTC+9) than in China (UTC+8): a month may start a day later.
  // Leap months may still be placed differently, as in 2012 and 2017 (2099 is such a year).
  const chinaStarts = new Set()
  for (let t = Date.UTC(2050, 11, 1); t <= Date.UTC(2101, 0, 31); t += DAY) {
    const date = new Date(t)
    if (Solar.fromYmd(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()).getLunar().getDay() === 1) chinaStarts.add(t / DAY)
  }
  let later = 0
  for (let n = dayNumber(2051, 1, 1); n <= dayNumber(2100, 12, 31); n++) {
    const { year, month, day } = fromDayNumber(n)
    if (solarToLunar(year, month, day).day !== 1) continue
    assert.ok(chinaStarts.has(n) || chinaStarts.has(n - 1), `${year}-${month}-${day}`)
    if (!chinaStarts.has(n)) later++
  }
  assert.ok(later > 0 && later < 40, `${later} months start a day later`)
})

test('solar terms equal lunar-javascript to the second (same astronomy, moved from Beijing time)', () => {
  const NAMES = ['小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至', '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至']
  let compared = 0
  for (let year = 1900; year <= 2100; year++) {
    const table = Solar.fromYmd(year, 6, 1).getLunar().getJieQiTable()
    NAMES.forEach((name, index) => {
      const s = table[name]
      if (!s || s.getYear() !== year) return
      const beijing = Date.UTC(s.getYear(), s.getMonth() - 1, s.getDay(), s.getHour(), s.getMinute(), s.getSecond()) / 1000 - 8 * 3600
      assert.ok(Math.abs(beijing - termAt(year, index)) <= 1, `${year} ${TERM_NAMES[index]}`)
      compared++
    })
  }
  assert.ok(compared > 4600)
})

test('solar terms agree with values published by KASI (to the minute)', () => {
  // Published in 한국천문연구원 월력요항.
  assert.equal(kst(termAt(2024, 2)), '2024-02-04 17:27')
  assert.equal(kst(termAt(2025, 2)), '2025-02-03 23:10')
  // When KASI API responses are saved under tests/fixtures/kasi (scripts/fetch-kasi.mjs), check them all.
  const dir = new URL('./fixtures/kasi/', import.meta.url)
  if (!existsSync(dir)) return
  for (const file of readdirSync(dir).filter(name => name.startsWith('terms-'))) {
    for (const { year, index, time } of JSON.parse(readFileSync(new URL(file, dir), 'utf8'))) {
      const got = termAt(year, index), [date, hm] = time.split(' ')
      const want = Date.parse(`${date}T${hm}:00+09:00`) / 1000
      // KASI rounds to the minute.
      assert.ok(Math.abs(got - want) <= 60, `${year} ${TERM_NAMES[index]} ${kst(got)} vs ${time}`)
    }
  }
})

test('lunar dates agree with KASI API responses when they are saved', () => {
  const dir = new URL('./fixtures/kasi/', import.meta.url)
  if (!existsSync(dir)) return
  for (const file of readdirSync(dir).filter(name => name.startsWith('lunar-'))) {
    for (const { solar, lunar } of JSON.parse(readFileSync(new URL(file, dir), 'utf8'))) {
      const [y, m, d] = solar.split('-').map(Number)
      const got = solarToLunar(y, m, d)
      assert.deepEqual({ year: got.year, month: got.month, day: got.day, leap: got.leap }, lunar, solar)
    }
  }
})

test('legal offsets match the Asia/Seoul time zone in Node (IANA tz), around every change', () => {
  const format = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', timeZoneName: 'longOffset' })
  const intlOffset = seconds => {
    const name = format.formatToParts(new Date(seconds * 1000)).find(part => part.type === 'timeZoneName').value
    const [, sign, h, m = '0'] = name.match(/GMT([+-])(\d+):?(\d+)?/)
    return (sign === '-' ? -1 : 1) * (Number(h) * 60 + Number(m))
  }
  // Every hour from 1908 to 1990, where all the changes are. Node prints LMT +8:27:52 as +08:27.
  for (let t = Date.UTC(1908, 0, 1) / 1000; t < Date.UTC(1990, 0, 1) / 1000; t += 3600) {
    assert.equal(Math.floor(legalOffsetMinutes(t)), intlOffset(t), new Date(t * 1000).toISOString())
  }
})

test('a clock time inside daylight saving is read one hour earlier, and the option turns that off', () => {
  const summer = { year: 1988, month: 8, day: 18, hour: 9, minute: 30 }
  assert.equal(wallClockToUtc(summer).dst, true)
  // 09:30 daylight time is 08:30 standard time, 23:30 UTC the day before.
  assert.equal(new Date(wallClockToUtc(summer).seconds * 1000).toISOString(), '1988-08-17T23:30:00.000Z')
  assert.equal(new Date(wallClockToUtc(summer, { applyDst: false }).seconds * 1000).toISOString(), '1988-08-18T00:30:00.000Z')
  assert.equal(wallClockToUtc({ year: 1988, month: 12, day: 1, hour: 9 }).dst, false)
  // 1954–1961: standard time was UTC+8:30.
  assert.equal(new Date(wallClockToUtc({ year: 1960, month: 1, day: 1, hour: 12 }).seconds * 1000).toISOString(), '1960-01-01T03:30:00.000Z')
})
