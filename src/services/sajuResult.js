// The result being looked at: computed from the current birth details and the calculation settings.
import { computed } from 'vue'
import { computeSaju } from '../calendar/saju.js'
import { ELEMENTS } from '../calendar/ganzhi.js'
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

export { TEN_GOD_GROUPS, tenGodCounts } from './tenGods.js'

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
