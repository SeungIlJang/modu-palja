// Helpers for the birth input form. Kept free of Vue so they can be tested.
import { HOUR_RANGES } from '../calendar/ganzhi.js'
import { leapMonthOf, lunarMonthLength } from '../calendar/lunar.js'
import { SUPPORTED } from '../calendar/saju.js'

// How many days the day picker offers: the real length of that month when it is known.
export function daysInMonth({ calendar, year, month, leap }) {
  const y = Number(year), m = Number(month)
  if (!Number.isInteger(m) || m < 1 || m > 12) return 31
  if (!Number.isInteger(y) || y < SUPPORTED.from || y > SUPPORTED.to) return calendar === 'lunar' ? 30 : 31
  if (calendar === 'lunar') return lunarMonthLength(y, m, Boolean(leap)) || 30
  return new Date(Date.UTC(y, m, 0)).getUTCDate()
}

// The leap month of a lunar year, so the form can offer "윤달" only where there is one.
export function leapMonthFor(year) {
  const y = Number(year)
  return Number.isInteger(y) && y >= SUPPORTED.from && y <= SUPPORTED.to ? leapMonthOf(y) : 0
}

// "오후 3시 20분 · 신시(15:00~17:00)": the clock time in words and the two-hour period it falls in.
export function timeLabel(hour, minute = 0) {
  if (hour === null || hour === undefined || hour === '') return '태어난 시각 모름'
  const h = Number(hour), m = Number(minute)
  const half = h < 12 ? '오전' : '오후'
  const h12 = h % 12 === 0 ? 12 : h % 12
  const branch = Math.floor((h * 60 + m + 60) / 120) % 12
  const { label, range } = HOUR_RANGES[branch]
  return `${half} ${h12}시${m ? ` ${m}분` : ''} · ${label}(${range})`
}

// "양력 1988년 8월 18일" or "음력 1988년 윤6월 3일"
export function dateLabel({ calendar, year, month, day, leap }) {
  return `${calendar === 'lunar' ? '음력' : '양력'} ${year}년 ${leap && calendar === 'lunar' ? '윤' : ''}${month}월 ${day}일`
}
