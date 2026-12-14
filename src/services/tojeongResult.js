// 지금 보고 있는 사람의 토정비결: 음력 생일과 보려는 해로 괘를 짓고 풀이를 붙인다.
import { computeTojeong } from '../tojeong/gwae.js'
import { tojeongReading } from '../tojeong/reading.js'

// 사주 계산이 이미 숫자로 정리한 음력 생일(양력 입력이면 변환한 값).
export const lunarBirth = result => result.input.lunar

export function tojeongFor(result, target) {
  if (!result || result.error) return null
  const birth = lunarBirth(result)
  if (!birth) return { error: '음력 날짜를 찾지 못했어요.' }
  try {
    const gwae = computeTojeong(birth, target)
    return { birth, gwae, reading: tojeongReading(gwae, { dayElement: result.dayMaster.element, birthMonth: birth.month, year: target }) }
  } catch (error) {
    return { error: error.message }
  }
}
