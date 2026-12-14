// Korea's legal time, 1900 onward: the standard offset from UTC and daylight saving time.
// Source: IANA tz database, zone Asia/Seoul and rule ROK (public domain). tests/timezone.test.js checks this
// table against the copy of the same database inside Node's ICU, minute by minute around every change.

// [from (UTC, ISO), offset in minutes]. Each entry holds until the next one.
const STANDARD = [
  ['1800-01-01T00:00Z', 8 * 60 + 27 + 52 / 60], // local mean time of Seoul, +8:27:52
  ['1908-03-31T15:32:08Z', 8 * 60 + 30],         // 1908-04-01 00:00 local
  ['1911-12-31T15:30Z', 9 * 60],                 // 1912-01-01 00:00 local
  ['1954-03-20T15:00Z', 8 * 60 + 30],            // 1954-03-21 00:00 local
  ['1961-08-09T15:30Z', 9 * 60]                  // 1961-08-10 00:00 local
].map(([from, minutes]) => ({ from: Date.parse(from) / 1000, minutes }))

// Daylight saving periods, in local standard-time wall clock: [start, end) both as 'YYYY-MM-DDTHH:MM'.
// During them clocks ran one hour ahead.
const DST = [
  ['1948-06-01T00:00', '1948-09-12T23:00'],
  ['1949-04-03T00:00', '1949-09-10T23:00'],
  ['1950-04-01T00:00', '1950-09-09T23:00'],
  ['1951-05-06T00:00', '1951-09-08T23:00'],
  ['1955-05-05T00:00', '1955-09-08T23:00'],
  ['1956-05-20T00:00', '1956-09-29T23:00'],
  ['1957-05-05T00:00', '1957-09-21T23:00'],
  ['1958-05-04T00:00', '1958-09-20T23:00'],
  ['1959-05-03T00:00', '1959-09-19T23:00'],
  ['1960-05-01T00:00', '1960-09-17T23:00'],
  ['1987-05-10T02:00', '1987-10-11T02:00'],
  ['1988-05-08T02:00', '1988-10-09T02:00']
]

const standardAt = seconds => {
  let minutes = STANDARD[0].minutes
  for (const entry of STANDARD) if (seconds >= entry.from) minutes = entry.minutes
  return minutes
}

// UTC seconds of each DST period, from the standard offset in force at the time.
const DST_UTC = DST.map(([start, end]) => {
  const at = text => {
    const local = Date.parse(text + 'Z') / 1000
    return local - standardAt(local - 9 * 3600) * 60
  }
  return { start: at(start), end: at(end) }
})

export const inDaylightSaving = seconds => DST_UTC.some(({ start, end }) => seconds >= start && seconds < end)

// The legal UTC offset in minutes at an instant (seconds since 1970 UTC), DST included.
export const legalOffsetMinutes = seconds => standardAt(seconds) + (inDaylightSaving(seconds) ? 60 : 0)

// The standard offset (no DST) in minutes. Korea's calendar dates new moons and terms by this clock.
export const standardOffsetMinutes = seconds => standardAt(seconds)

// The clock Korea's lunar calendar dates new moons and major terms in: UTC+9 from 1912, UTC+8 before.
// With these, every day of 1900–2050 matches the KASI-based table (tests/lunar.test.js); with UTC+9, +8:30
// or Seoul mean time before 1912 it does not. See docs/CALCULATION.md.
const CALENDAR_UTC9_FROM = Date.UTC(1911, 11, 31, 15) / 1000
export const calendarOffsetMinutes = seconds => seconds < CALENDAR_UTC9_FROM ? 8 * 60 : 9 * 60

// A wall-clock time read in Korea at that date → seconds since 1970 UTC.
// `applyDst`: when false, the clock reading is taken as standard time even inside a DST period.
// A wall time that fell in the hour skipped when DST began is read as standard time; one in the hour
// repeated when it ended is read as the earlier (daylight) occurrence.
export function wallClockToUtc({ year, month, day, hour = 0, minute = 0 }, { applyDst = true } = {}) {
  const wall = Date.UTC(year, month - 1, day, hour, minute) / 1000
  const standard = wall - standardAt(wall - 9 * 3600) * 60
  if (!applyDst) return { seconds: standard, dst: false }
  const daylight = standard - 3600
  if (inDaylightSaving(daylight)) return { seconds: daylight, dst: true }
  return { seconds: standard, dst: false }
}
