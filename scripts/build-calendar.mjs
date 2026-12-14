// Builds the calendar tables the app ships with: the 24 solar terms and the Korean lunar months, 1899–2101.
// Usage: node scripts/build-calendar.mjs
//
// The astronomy is the high-precision part of 寿星天文历 as packaged in lunar-javascript (MIT): the Sun's
// ecliptic longitude (saLonT) and the Moon–Sun elongation (msaLonT), with its ΔT. Only those two functions
// are used. lunar-javascript's own lunar calendar is not, because it dates new moons in Beijing time
// (UTC+8), and Korea's calendar dates them in Korean standard time, which moves some month starts by a day.
// The app needs no library at run time: it reads the two JSON files this script writes.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { calendarOffsetMinutes } from '../src/calendar/timezone.js'

const require = createRequire(import.meta.url)
const { ShouXingUtil: S } = require('lunar-javascript')

const FIRST = 1899, LAST = 2101
const J2000 = 2451545
const UNIX_JD = 2440587.5
const DEG = Math.PI / 180

// 寿星 returns days from J2000 in UT shifted by +1/3 day (Beijing). Remove the shift: seconds since 1970 UTC.
const toUnixSeconds = days => Math.round((days - 1 / 3 + J2000 - UNIX_JD) * 86400)

// The instant the Sun reaches ecliptic longitude `longitude` (degrees) in Gregorian year `year`.
// 寿星's angle 0 is the March equinox of 1999, so the equinox of `year` is (year − 1999) turns.
// Longitudes 285°–345° (소한 to 경칩) fall in January–March, before that year's equinox.
function solarTerm(year, longitude) {
  const turns = longitude >= 285 ? year - 2000 : year - 1999
  const t = S.saLonT((turns * 360 + longitude) * DEG) * 36525
  return toUnixSeconds(t - S.dtT(t) + 1 / 3)
}

// The instant of new moon number k, counted from the new moon of 2000-01-06.
function newMoon(k) {
  const t = S.msaLonT(k * 2 * Math.PI) * 36525
  return toUnixSeconds(t - S.dtT(t) + 1 / 3)
}

// Terms in calendar order within a Gregorian year, from 소한 (285°) to 동지 (270°).
const TERM_LONGITUDES = Array.from({ length: 24 }, (_, i) => (285 + 15 * i) % 360)

const terms = {}
for (let year = FIRST; year <= LAST; year++) terms[year] = TERM_LONGITUDES.map(longitude => solarTerm(year, longitude))

// The civil date (as a day number) on which an instant falls in Korea's calendar time zone of that day.
const DAY = 86400
const dayNumber = seconds => {
  const offset = calendarOffsetMinutes(seconds) * 60
  return Math.floor((seconds + offset) / DAY)
}

// New moons from late 1897 to early 2103, as Korean civil day numbers.
const firstK = Math.floor(((Date.UTC(FIRST - 2, 10, 1) / 1000) / DAY + UNIX_JD - 2451551) / 29.5306)
const lastK = Math.ceil(((Date.UTC(LAST + 2, 2, 1) / 1000) / DAY + UNIX_JD - 2451551) / 29.5306)
const moons = []
for (let k = firstK; k <= lastK; k++) moons.push(dayNumber(newMoon(k)))

// Major terms (中氣): longitudes that are multiples of 30°. A lunar month is named after the one it contains;
// the month holding the winter solstice (270°) is the 11th.
const majors = []
for (let year = FIRST - 2; year <= LAST + 2; year++) {
  for (const longitude of TERM_LONGITUDES) if (longitude % 30 === 0) majors.push({ longitude, day: dayNumber(solarTerm(year, longitude)) })
}
majors.sort((a, b) => a.day - b.day)

const months = moons.slice(0, -1).map((start, i) => ({ start, length: moons[i + 1] - start }))
const majorsInMonth = i => majors
  .filter(term => term.day >= months[i].start && term.day < months[i].start + months[i].length)
  .map(term => term.longitude)

// Number the months. Between two winter-solstice months there are 12 or 13 months. With 13, the first month
// after the solstice month that holds no major term is the leap month and repeats the previous number.
const solsticeMonths = months.map((_, i) => i).filter(i => majorsInMonth(i).includes(270))
for (let s = 0; s + 1 < solsticeMonths.length; s++) {
  const from = solsticeMonths[s], to = solsticeMonths[s + 1]
  const leapYear = to - from === 13
  let number = 11, leapUsed = false
  months[from].number = 11
  months[from].leap = false
  for (let i = from + 1; i < to; i++) {
    if (leapYear && !leapUsed && majorsInMonth(i).length === 0) {
      months[i].number = number
      months[i].leap = true
      leapUsed = true
      continue
    }
    number = number % 12 + 1
    months[i].number = number
    months[i].leap = false
  }
}

// Group into lunar years, each starting at its month 1.
const lunarYears = []
for (let i = 0; i < months.length; i++) {
  const month = months[i]
  if (month.number !== 1 || month.leap) continue
  const date = new Date(month.start * DAY * 1000)
  const year = date.getUTCMonth() < 6 ? date.getUTCFullYear() : null
  if (year === null || year < FIRST || year > LAST) continue
  const list = []
  for (let j = i; j < months.length && !(j > i && months[j].number === 1 && !months[j].leap); j++) list.push(months[j])
  const leapIndex = list.findIndex(item => item.leap)
  lunarYears.push({
    year,
    start: month.start,
    leap: leapIndex < 0 ? 0 : list[leapIndex].number,
    // One letter per month in order (a leap month right after its namesake): L = 30 days, S = 29 days.
    lengths: list.map(item => item.length === 30 ? 'L' : 'S').join('')
  })
}

const header = {
  generatedBy: 'scripts/build-calendar.mjs',
  astronomy: '寿星天文历 high-precision series via lunar-javascript 1.7.9 (MIT)',
  range: [FIRST, LAST]
}
writeFileSync(new URL('../src/calendar/data/solar-terms.json', import.meta.url), JSON.stringify({
  ...header,
  unit: 'seconds since 1970-01-01 UTC',
  order: '소한 대한 입춘 우수 경칩 춘분 청명 곡우 입하 소만 망종 하지 소서 대서 입추 처서 백로 추분 한로 상강 입동 소설 대설 동지',
  years: terms
}) + '\n')
writeFileSync(new URL('../src/calendar/data/lunar-years.json', import.meta.url), JSON.stringify({
  ...header,
  note: 'start: days since 1970-01-01 of lunar 1/1. lengths: L=30 S=29 per month in order, the leap month right after its namesake.',
  years: lunarYears.map(({ year, start, leap, lengths }) => [year, start, leap, lengths])
}) + '\n')
console.log(`terms ${Object.keys(terms).length} years, lunar ${lunarYears.length} years (${lunarYears[0].year}–${lunarYears.at(-1).year})`)
