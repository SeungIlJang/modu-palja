// The 24 solar terms, 1899–2101, as instants (seconds since 1970 UTC), from scripts/build-calendar.mjs.
import table from './data/solar-terms.json' with { type: 'json' }

export const TERM_NAMES = table.order.split(' ')
export const TERM_HANJA = ['小寒', '大寒', '立春', '雨水', '驚蟄', '春分', '淸明', '穀雨', '立夏', '小滿', '芒種', '夏至',
  '小暑', '大暑', '立秋', '處暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至']
export const TERM_RANGE = table.range

export const termAt = (year, index) => table.years[year]?.[index] ?? null

// The 12 節 that open the months: 소한(丑), 입춘(寅), 경칩(卯), … 대설(子). They are the even-numbered terms.
// Returns every 節 from the year before to the year after, oldest first.
function jieAround(year) {
  const list = []
  for (const y of [year - 1, year, year + 1]) {
    const row = table.years[y]
    if (!row) continue
    for (let index = 0; index < 24; index += 2) list.push({ year: y, index, name: TERM_NAMES[index], at: row[index], branch: (index / 2 + 1) % 12 })
  }
  return list
}

// The 節 at or before an instant, and the next one after it.
export function jieBracket(seconds) {
  const year = new Date(seconds * 1000).getUTCFullYear()
  const list = jieAround(year)
  const nextIndex = list.findIndex(item => item.at > seconds)
  if (nextIndex <= 0) throw new RangeError('계산할 수 있는 범위를 벗어났어요.')
  return { previous: list[nextIndex - 1], next: list[nextIndex] }
}

// 입춘 of a Gregorian year.
export const lichun = year => termAt(year, 2)
