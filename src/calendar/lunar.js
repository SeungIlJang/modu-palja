// Korean lunar calendar ↔ Gregorian calendar, 1899–2101, from the table scripts/build-calendar.mjs writes.
import table from './data/lunar-years.json' with { type: 'json' }

const DAY = 86400000
export const dayNumber = (year, month, day) => Date.UTC(year, month - 1, day) / DAY
export const fromDayNumber = n => {
  const date = new Date(n * DAY)
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() }
}
// Julian day number at noon of a civil date. The day pillar counts from it.
export const julianDay = (year, month, day) => dayNumber(year, month, day) + 2440588

// Each lunar year: its months in order as { month, leap, length, start }.
const years = new Map(table.years.map(([year, start, leap, lengths]) => {
  const months = []
  let day = start
  for (let i = 0; i < lengths.length; i++) {
    const isLeap = leap > 0 && i === leap
    const month = leap > 0 && i >= leap ? (isLeap ? leap : i) : i + 1
    const length = lengths[i] === 'L' ? 30 : 29
    months.push({ month, leap: isLeap, length, start: day })
    day += length
  }
  return [year, { start, leap, months, end: day }]
}))

export const LUNAR_RANGE = table.range
export const leapMonthOf = year => years.get(year)?.leap ?? 0

// Days in a lunar month (29 or 30), or 0 when that month does not exist (e.g. a leap month in a year without it).
export function lunarMonthLength(year, month, leap = false) {
  return years.get(year)?.months.find(item => item.month === month && item.leap === leap)?.length ?? 0
}

// Gregorian date → lunar date. null outside the table.
export function solarToLunar(year, month, day) {
  const n = dayNumber(year, month, day)
  for (const candidate of [year, year - 1]) {
    const lunar = years.get(candidate)
    if (!lunar || n < lunar.start || n >= lunar.end) continue
    const item = lunar.months.findLast(entry => entry.start <= n)
    return { year: candidate, month: item.month, day: n - item.start + 1, leap: item.leap, monthLength: item.length }
  }
  return null
}

// Lunar date → Gregorian date. null when that lunar date does not exist.
export function lunarToSolar(year, month, day, leap = false) {
  const item = years.get(year)?.months.find(entry => entry.month === month && entry.leap === leap)
  if (!item || day < 1 || day > item.length) return null
  return fromDayNumber(item.start + day - 1)
}
