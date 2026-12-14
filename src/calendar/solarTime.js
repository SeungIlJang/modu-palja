// From a birth instant to the local solar time the day and hour pillars are read in.
// Korea's clocks follow 135°E (UTC+9); the Sun stands over Seoul about 32 minutes later than the clock says.

// Birthplace choices: the seat of each province-level government, longitude in degrees east (rounded to 0.01°).
// 1° of longitude is 4 minutes of time, so rounding moves the result by well under a minute.
export const REGIONS = [
  { key: 'seoul', name: '서울', longitude: 126.98 },
  { key: 'busan', name: '부산', longitude: 129.08 },
  { key: 'daegu', name: '대구', longitude: 128.6 },
  { key: 'incheon', name: '인천', longitude: 126.71 },
  { key: 'gwangju', name: '광주', longitude: 126.85 },
  { key: 'daejeon', name: '대전', longitude: 127.38 },
  { key: 'ulsan', name: '울산', longitude: 129.31 },
  { key: 'sejong', name: '세종', longitude: 127.29 },
  { key: 'gyeonggi', name: '경기 (수원)', longitude: 127.03 },
  { key: 'gangwon', name: '강원 (춘천)', longitude: 127.73 },
  { key: 'chungbuk', name: '충북 (청주)', longitude: 127.49 },
  { key: 'chungnam', name: '충남 (홍성)', longitude: 126.66 },
  { key: 'jeonbuk', name: '전북 (전주)', longitude: 127.15 },
  { key: 'jeonnam', name: '전남 (무안)', longitude: 126.48 },
  { key: 'gyeongbuk', name: '경북 (안동)', longitude: 128.73 },
  { key: 'gyeongnam', name: '경남 (창원)', longitude: 128.68 },
  { key: 'jeju', name: '제주', longitude: 126.53 }
]
export const DEFAULT_REGION = 'seoul'
export const regionLongitude = key => (REGIONS.find(region => region.key === key) ?? REGIONS[0]).longitude

// Equation of time in minutes (apparent minus mean solar time), from the usual low-precision formula
// (accurate to about half a minute, which is enough next to a birth time given to the minute).
export function equationOfTimeMinutes(utcSeconds) {
  const days = utcSeconds / 86400 + 2440587.5 - 2451545
  const g = (357.529 + 0.98560028 * days) * Math.PI / 180
  const q = 280.459 + 0.98564736 * days
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * Math.PI / 180
  const e = (23.439 - 0.00000036 * days) * Math.PI / 180
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) * 180 / Math.PI
  let diff = (q - ra) % 360
  if (diff > 180) diff -= 360
  if (diff < -180) diff += 360
  return diff * 4
}

// The local time, as wall-clock fields, that the day and hour pillars are read in.
// - longitude: the Sun's mean time at that longitude (UTC + longitude/15 h). null keeps the legal standard time.
// - equationOfTime: also move to apparent (sundial) time.
// `standardOffset` is the legal standard offset in minutes at the time, used when longitude is null.
export function readingTime(utcSeconds, { longitude = null, equationOfTime = false, standardOffset = 540 } = {}) {
  let offsetMinutes = longitude === null ? standardOffset : longitude * 4
  if (longitude !== null && equationOfTime) offsetMinutes += equationOfTimeMinutes(utcSeconds)
  const local = new Date((utcSeconds + offsetMinutes * 60) * 1000)
  return {
    year: local.getUTCFullYear(), month: local.getUTCMonth() + 1, day: local.getUTCDate(),
    hour: local.getUTCHours(), minute: local.getUTCMinutes(),
    // Minutes the reading time differs from the legal standard time.
    shiftMinutes: Math.round(offsetMinutes - standardOffset)
  }
}
