// 사주 계산 결과 → 풀이 글. 글은 이 앱이 새로 썼고(data/readings.json),
// 원문은 위키문헌 『滴天髓』 본문에서 그대로 옮긴 구절만 붙인다(data/sources.json).
import texts from './data/readings.json' with { type: 'json' }
import sources from './data/sources.json' with { type: 'json' }
import { ELEMENTS, ELEMENT_ORDER, STEMS } from '../calendar/ganzhi.js'
import { tenGodCounts } from '../services/tenGods.js'

export const SAJU_TEXTS = texts
export const SAJU_SOURCES = sources

const cite = quote => quote && { ...quote, source: sources.source.title, url: sources.pages[quote.chapter].url }

// 8글자(시를 모르면 6글자) 중 몇 개인지로 나눈다 — 앱 놀이 규칙.
export const elementLevel = count => (count === 0 ? 'none' : count === 1 ? 'few' : count <= 3 ? 'fit' : 'many')
export const groupLevel = count => (count === 0 ? 'none' : count <= 2 ? 'fit' : 'many')
const LEVEL_NAMES = { none: '없음', few: '적음', fit: '알맞음', many: '많음' }

// 가장 많은 오행. 같으면 일간과 같은 오행, 그다음 목화토금수 순서.
export function strongestElement(list, dayElement) {
  const elements = Object.fromEntries(list.map(item => [item.key, item.count]))
  const order = [dayElement, ...ELEMENT_ORDER.filter(key => key !== dayElement)]
  return order.reduce((best, key) => (elements[key] > elements[best] ? key : best), order[0])
}

// 칭호: '{가장 많은 오행의 꾸밈말} {일간}' — 앱 놀이 규칙. 예: 불씨를 품은 갑목.
export function sajuTitle(result) {
  const stem = result.dayMaster
  const top = strongestElement(result.elements, stem.element)
  return { text: `${texts.titleModifiers[top]} ${stem.reading}${ELEMENTS[stem.element].reading}`, element: top }
}

export function sajuReading(result) {
  const stemIndex = result.dayMaster.index
  const day = texts.dayMaster[stemIndex]
  const groups = tenGodCounts(result)
  return {
    title: sajuTitle(result),
    dayMaster: { ...day, stem: STEMS[stemIndex], quote: cite(sources.dayMaster[stemIndex]) },
    elements: result.elements.map(({ key, count }) => {
      const level = elementLevel(count)
      return { key, element: ELEMENTS[key], count, level, levelName: LEVEL_NAMES[level], text: texts.elements[key][level] }
    }),
    elementsQuote: cite(sources.elements),
    tenGods: groups.map(group => {
      const level = groupLevel(group.count)
      return { key: group.key, name: group.name, count: group.count, level, levelName: LEVEL_NAMES[level], text: texts.tenGodGroups[group.key][level] }
    }),
    tenGodsQuote: cite(sources.tenGods),
    daeun: result.currentDaeun ? { period: result.currentDaeun, god: result.currentDaeun.stem.tenGod, text: texts.daeun[result.currentDaeun.stem.tenGod.key] } : null,
    seun: { year: result.seun.year, god: result.seun.stem.tenGod, text: texts.seun[result.seun.stem.tenGod.key] },
    luckQuote: cite(sources.luck),
  }
}

// 잠금 카드에 적을 실제 풀이 수.
export const lockedSections = reading => [
  { label: '오행 다섯 기운 풀이', count: reading.elements.length },
  { label: '십성 다섯 묶음 풀이', count: reading.tenGods.length },
  { label: '지금 대운 풀이', count: reading.daeun ? 1 : 0 },
  { label: `${reading.seun.year}년 운 풀이`, count: 1 },
]
