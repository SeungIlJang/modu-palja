// The result being looked at: computed from the current birth details and the calculation settings.
import { computed } from 'vue'
import { computeSaju } from '../calendar/saju.js'
import { ELEMENTS, TEN_GODS } from '../calendar/ganzhi.js'
import { REGIONS } from '../calendar/solarTime.js'
import { calculationOptions, displayName, store } from '../stores/people.js'
import { dateLabel, timeLabel } from '../utils/birthInput.js'

export const thisYear = () => new Date().getFullYear()

export const currentResult = computed(() => {
  if (!store.current) return null
  const { input } = store.current
  const result = computeSaju(input, calculationOptions(store.settings, input), { targetYear: thisYear() })
  if (result.error) return { error: result.error }
  return { ...result, name: displayName(input), summary: summarize(result, input, store.settings) }
})

// Ten gods in their five families, for counting.
export const TEN_GOD_GROUPS = [
  { key: 'self', name: '비겁(比劫)', meaning: '나와 같은 기운: 자기 힘, 형제와 동료', gods: ['bijeon', 'geopjae'] },
  { key: 'output', name: '식상(食傷)', meaning: '내가 낳는 기운: 표현, 재주, 활동', gods: ['siksin', 'sanggwan'] },
  { key: 'wealth', name: '재성(財星)', meaning: '내가 다스리는 기운: 재물, 결과, 현실 감각', gods: ['pyeonjae', 'jeongjae'] },
  { key: 'officer', name: '관성(官星)', meaning: '나를 다스리는 기운: 규칙, 책임, 명예', gods: ['pyeongwan', 'jeonggwan'] },
  { key: 'resource', name: '인성(印星)', meaning: '나를 돕는 기운: 배움, 도움, 생각', gods: ['pyeonin', 'jeongin'] }
]

// Counts the ten gods over the stems (but the day master itself) and the branches' main stems.
export function tenGodCounts(result) {
  const counts = Object.fromEntries(Object.keys(TEN_GODS).map(key => [key, 0]))
  for (const pillar of result.pillars.filter(Boolean)) {
    if (pillar.stem.tenGod) counts[pillar.stem.tenGod.key]++
    counts[pillar.branch.tenGod.key]++
  }
  return TEN_GOD_GROUPS.map(group => ({ ...group, count: group.gods.reduce((sum, key) => sum + counts[key], 0), detail: group.gods.map(key => ({ ...TEN_GODS[key], count: counts[key] })) }))
}

// Facts about how the result was calculated, in words, for the "계산 정보" box.
function summarize(result, input, settings) {
  const lines = [dateLabel(input)]
  const other = result.input.lunar && input.calendar === 'solar'
    ? `음력 ${result.input.lunar.year}년 ${result.input.lunar.leap ? '윤' : ''}${result.input.lunar.month}월 ${result.input.lunar.day}일`
    : `양력 ${result.input.solar.year}년 ${result.input.solar.month}월 ${result.input.solar.day}일`
  lines.push(other)
  if (result.knowsTime) {
    lines.push(timeLabel(input.hour, input.minute))
    const region = REGIONS.find(item => item.key === input.region)?.name ?? '서울'
    const shift = result.time.reading.shiftMinutes
    lines.push(settings.solarCorrection
      ? `${region} 기준 태양시 ${result.time.reading.text}로 봤어요 (시계보다 ${Math.abs(shift)}분 ${shift < 0 ? '이르게' : '늦게'}).`
      : `시각 보정 없이 표준시 ${result.time.reading.text}로 봤어요.`)
  }
  return lines
}

export const elementInfo = key => ELEMENTS[key]
