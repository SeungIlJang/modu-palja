import { TEN_GODS } from '../calendar/ganzhi.js'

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

