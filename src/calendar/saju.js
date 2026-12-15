// Four pillars (사주팔자) and what follows from them: elements, ten gods, life stages, 대운 and 세운.
// Every rule here is a convention of 명리학; docs/CALCULATION.md lists them with the defaults and why.
import { BRANCHES, ELEMENT_ORDER, STEMS, TEN_GODS, STAGES, lifeStage, mainStem, pillarName, pillarReading, tenGod } from './ganzhi.js'
import { julianDay, lunarToSolar, solarToLunar } from './lunar.js'
import { jieBracket, lichun } from './terms.js'
import { readingTime, regionLongitude } from './solarTime.js'
import { standardOffsetMinutes, wallClockToUtc } from './timezone.js'

export const SUPPORTED = { from: 1900, to: 2100 }

// Calculation options. docs/CALCULATION.md explains each default.
export const DEFAULT_OPTIONS = Object.freeze({
  dst: true,            // read a clock time inside a daylight saving period as daylight time
  region: 'seoul',      // birthplace for the solar time correction; null turns the correction off
  equationOfTime: false,
  zi: 'split'           // 'split': 23:00–24:00 keeps the day's pillar (야자시); 'nextDay': the day turns at 23:00
})

const mod = (n, m) => ((n % m) + m) % m
const pillar = index => ({ stem: mod(index, 10), branch: mod(index, 12), index: mod(index, 60) })
const fromStemBranch = (stem, branch) => pillar(mod(6 * stem - 5 * branch, 60))

// Year pillar of an instant: the year turns at 입춘.
function yearIndexAt(seconds) {
  const year = new Date(seconds * 1000).getUTCFullYear()
  const solarYear = seconds >= lichun(year) ? year : year - 1
  return { solarYear, index: mod(solarYear - 4, 60) }
}

// Month pillar: the month turns at each 節; its stem follows the year stem (甲己 years start at 丙寅).
function monthPillarAt(seconds) {
  const { previous } = jieBracket(seconds)
  const year = yearIndexAt(seconds)
  const yearStem = mod(year.index, 10)
  const fromTiger = mod(previous.branch - 2, 12)
  return fromStemBranch(mod(2 * (yearStem % 5) + 2 + fromTiger, 10), previous.branch)
}

// 그 날짜의 일진(日辰). 오늘의 운세도 이것을 쓴다.
export const dayPillarOf = (year, month, day) => pillar(julianDay(year, month, day) + 49)

// Hour branch of a clock time: 자시 is 23:00–01:00.
const hourBranchOf = (hour, minute) => Math.floor((hour * 60 + minute + 60) / 120) % 12
// Hour stem follows the day stem (甲己 days start at 甲子).
const hourPillarOf = (dayStem, branch) => fromStemBranch(mod(2 * (dayStem % 5) + branch, 10), branch)

const describeStem = (stem, dayStem) => ({
  ...STEMS[stem], index: stem,
  tenGod: dayStem === null ? null : TEN_GODS[tenGod(dayStem, stem)]
})
const describeBranch = (branch, dayStem) => ({
  ...BRANCHES[branch], index: branch,
  tenGod: TEN_GODS[tenGod(dayStem, mainStem(branch))],
  stage: STAGES[lifeStage(dayStem, branch)],
  hiddenStems: BRANCHES[branch].hidden.map(stem => ({ ...STEMS[stem], index: stem, tenGod: TEN_GODS[tenGod(dayStem, stem)] }))
})
const describePillar = (key, label, value, dayStem, { isDay = false } = {}) => value && {
  key, label, index: value.index, name: pillarName(value), reading: pillarReading(value),
  stem: { ...describeStem(value.stem, isDay ? null : dayStem) },
  branch: describeBranch(value.branch, dayStem)
}

// Turns the user's input into the solar date and checks it. Returns { solar, lunar } or { error }.
export function normalizeDate({ calendar, year, month, day, leap = false }) {
  const y = Number(year), m = Number(month), d = Number(day)
  if (![y, m, d].every(Number.isInteger)) return { error: '생년월일을 숫자로 넣어 주세요.' }
  if (y < SUPPORTED.from || y > SUPPORTED.to) return { error: `${SUPPORTED.from}년부터 ${SUPPORTED.to}년까지 볼 수 있어요.` }
  if (calendar === 'lunar') {
    const solar = lunarToSolar(y, m, d, Boolean(leap))
    if (!solar) return { error: leap ? `${y}년 음력 ${m}월에는 윤달이 없거나, 그 날짜가 없어요.` : `${y}년 음력 ${m}월에는 ${d}일이 없어요.` }
    return { solar, lunar: { year: y, month: m, day: d, leap: Boolean(leap) } }
  }
  const check = new Date(Date.UTC(y, m - 1, d))
  if (check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return { error: `${y}년 ${m}월에는 ${d}일이 없어요.` }
  return { solar: { year: y, month: m, day: d }, lunar: solarToLunar(y, m, d) }
}

// input: { calendar: 'solar'|'lunar', leap, year, month, day, hour, minute (null hour = 모름), gender: 'female'|'male' }
// target: the year whose 세운 is wanted (defaults to the current year).
export function computeSaju(input, options = {}, { targetYear = new Date().getFullYear() } = {}) {
  const settings = { ...DEFAULT_OPTIONS, ...options }
  const date = normalizeDate(input)
  if (date.error) return { error: date.error }
  const { solar } = date
  const knowsTime = input.hour !== null && input.hour !== undefined && input.hour !== ''
  const hour = knowsTime ? Number(input.hour) : 12
  const minute = knowsTime ? Number(input.minute ?? 0) : 0
  if (knowsTime && (!Number.isInteger(hour) || hour < 0 || hour > 23 || !Number.isInteger(minute) || minute < 0 || minute > 59)) {
    return { error: '태어난 시각을 다시 확인해 주세요.' }
  }
  if (input.gender !== 'female' && input.gender !== 'male') return { error: '대운 방향을 정하려면 성별이 필요해요.' }

  const { seconds, dst } = wallClockToUtc({ ...solar, hour, minute }, { applyDst: settings.dst })
  const notes = []
  if (dst) notes.push('서머타임 기간이라 시계보다 1시간 이른 표준시로 계산했어요.')

  const yearValue = pillar(yearIndexAt(seconds).index)
  const monthValue = monthPillarAt(seconds)

  // Day and hour pillars are read in local solar time (or legal standard time when the correction is off).
  let dayValue, hourValue = null, reading = null
  if (knowsTime) {
    const longitude = settings.region ? regionLongitude(settings.region) : null
    reading = readingTime(seconds, { longitude, equationOfTime: settings.equationOfTime, standardOffset: standardOffsetMinutes(seconds) })
    const lateZi = reading.hour === 23
    const base = dayPillarOf(reading.year, reading.month, reading.day)
    const next = pillar(base.index + 1)
    dayValue = lateZi && settings.zi === 'nextDay' ? next : base
    // 23:00–24:00 is the 子 hour of the next day, so its stem follows the next day's stem in both modes.
    hourValue = hourPillarOf(lateZi ? next.stem : base.stem, hourBranchOf(reading.hour, reading.minute))
    if (lateZi) notes.push(settings.zi === 'nextDay' ? '밤 11시 이후라 다음 날의 일주로 봤어요.' : '밤 11시~자정(야자시)이라 일주는 그날로, 시주는 다음 날 자시로 봤어요.')
  } else {
    dayValue = dayPillarOf(solar.year, solar.month, solar.day)
    // Without the time, the year and month pillars are taken at noon. On the day a 節 begins they may differ.
    const { previous } = jieBracket(seconds)
    const dayStart = seconds - 12 * 3600, dayEnd = seconds + 12 * 3600
    const { next } = jieBracket(seconds)
    if ((previous.at >= dayStart && previous.at < dayEnd) || (next.at >= dayStart && next.at < dayEnd)) {
      notes.push(`이날은 ${previous.at >= dayStart ? previous.name : next.name}이 드는 날이라, 태어난 시각에 따라 ${previous.index === 2 || next.index === 2 ? '연주와 ' : ''}월주가 달라질 수 있어요.`)
    }
  }

  const dayStem = dayValue.stem
  const pillars = [
    describePillar('hour', '시주', hourValue, dayStem),
    describePillar('day', '일주', dayValue, dayStem, { isDay: true }),
    describePillar('month', '월주', monthValue, dayStem),
    describePillar('year', '연주', yearValue, dayStem)
  ]

  // Five elements: each known character counts once (8 with the hour, 6 without).
  const counts = Object.fromEntries(ELEMENT_ORDER.map(key => [key, 0]))
  for (const item of pillars.filter(Boolean)) { counts[item.stem.element]++; counts[item.branch.element]++ }
  const total = knowsTime ? 8 : 6

  const daeun = computeDaeun({ seconds, gender: input.gender, yearStem: yearValue.stem, monthIndex: monthValue.index, dayStem, birth: solar })
  const seun = computeSeun(targetYear, dayStem)
  const age = targetYear - solar.year // 만 나이 on this year's birthday
  const currentDaeun = daeun.periods.findLast(period => age >= period.age) ?? null

  return {
    input: { ...input, solar, lunar: date.lunar },
    knowsTime,
    pillars,
    dayMaster: { ...STEMS[dayStem], index: dayStem },
    elements: ELEMENT_ORDER.map(key => ({ key, count: counts[key] })),
    total,
    daeun, currentDaeun, seun,
    time: {
      utc: seconds,
      dst,
      reading: reading && { ...reading, text: `${String(reading.hour).padStart(2, '0')}:${String(reading.minute).padStart(2, '0')}` }
    },
    options: settings,
    notes
  }
}

// 대운: ten-year periods stepping from the month pillar. Forward for a yang year stem and a man or a yin year
// stem and a woman, backward otherwise. The start is the time to the next (forward) or previous (backward)
// 節, three days counting as one year.
export function computeDaeun({ seconds, gender, yearStem, monthIndex, dayStem, birth }) {
  const forward = STEMS[yearStem].yang === (gender === 'male')
  const { previous, next } = jieBracket(seconds)
  const days = Math.abs((forward ? next.at : previous.at) - seconds) / 86400
  const exactYears = days / 3
  // The 대운수 shown is the nearest whole year, at least 1 (the common Korean way of rounding).
  const start = Math.max(1, Math.round(exactYears))
  const periods = Array.from({ length: 10 }, (_, i) => {
    const value = pillar(monthIndex + (forward ? i + 1 : -(i + 1)))
    return {
      order: i + 1,
      age: start + i * 10,
      year: birth.year + start + i * 10,
      name: pillarName(value), reading: pillarReading(value), index: value.index,
      stem: { ...STEMS[value.stem], index: value.stem, tenGod: TEN_GODS[tenGod(dayStem, value.stem)] },
      branch: { ...BRANCHES[value.branch], index: value.branch, tenGod: TEN_GODS[tenGod(dayStem, mainStem(value.branch))], stage: STAGES[lifeStage(dayStem, value.branch)] }
    }
  })
  return { forward, start, exactYears, fromTerm: forward ? next.name : previous.name, periods }
}

// 세운: the pillar of a year (from its 입춘) and what it is to the day master.
export function computeSeun(year, dayStem) {
  const value = pillar(year - 4)
  return {
    year, name: pillarName(value), reading: pillarReading(value), index: value.index,
    stem: { ...STEMS[value.stem], index: value.stem, tenGod: TEN_GODS[tenGod(dayStem, value.stem)] },
    branch: { ...BRANCHES[value.branch], index: value.branch, tenGod: TEN_GODS[tenGod(dayStem, mainStem(value.branch))], stage: STAGES[lifeStage(dayStem, value.branch)] }
  }
}
