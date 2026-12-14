// 두 사람의 궁합. 전통 궁합에서 흔히 보는 규칙만 쓴다(docs/CALCULATION.md "궁합").
// - 일간끼리의 오행 관계(같음·상생·상극)와 천간합
// - 태어난 날의 지지(일지)끼리, 태어난 해의 지지(띠)끼리의 합(육합·삼합)과 충
// - 한 사람에게 없는 오행을 다른 사람이 가졌는지
// 단계(1~5)는 이 요소들을 더하고 빼서 정하는 앱 규칙이다. 풀이 문장은 이 앱이 새로 썼다.
import data from './data/readings.json' with { type: 'json' }
import { BRANCHES, ELEMENTS, STEMS, TEN_GODS, controls, generates, tenGod } from '../calendar/ganzhi.js'

export const RELATIONS = data.relations
export const LEVELS = data.levels
export const TEXTS = data.texts
export const relationInfo = key => RELATIONS.find(item => item.key === key) ?? RELATIONS[0]

// 천간합: 甲己·乙庚·丙辛·丁壬·戊癸 (다섯 칸 떨어진 짝)
export const stemsCombine = (a, b) => Math.abs(a - b) === 5
// 지지 육합: 子丑·寅亥·卯戌·辰酉·巳申·午未 (번호의 합이 1 또는 13)
export const branchesSixCombine = (a, b) => (a + b) % 12 === 1
// 지지 삼합: 申子辰·亥卯未·寅午戌·巳酉丑 (네 칸씩 떨어진 셋)
export const branchesThreeCombine = (a, b) => a !== b && a % 4 === b % 4
// 지지 충: 마주 보는 자리(여섯 칸)
export const branchesClash = (a, b) => Math.abs(a - b) === 6

export function branchRelation(a, b) {
  if (branchesClash(a, b)) return 'clash'
  if (branchesSixCombine(a, b) || branchesThreeCombine(a, b)) return 'combo'
  return 'plain'
}

// 일간 오행끼리: 같음, 한쪽이 북돋음(상생), 한쪽이 다잡음(상극). from은 주는 쪽(0 또는 1).
export function elementRelation(a, b) {
  if (a === b) return { kind: 'same', from: null }
  if (generates(a, b)) return { kind: 'generate', from: 0 }
  if (generates(b, a)) return { kind: 'generate', from: 1 }
  return { kind: 'control', from: controls(a, b) ? 0 : 1 }
}

// 한 사람에게 없는(0개) 오행을 다른 사람이 가졌으면 채워 주는 사이.
export function complement(countsA, countsB) {
  const lackA = countsA.filter(item => item.count === 0).map(item => item.key)
  const lackB = countsB.filter(item => item.count === 0).map(item => item.key)
  const has = (counts, key) => counts.find(item => item.key === key).count > 0
  const filled = [...lackA.filter(key => has(countsB, key)), ...lackB.filter(key => has(countsA, key))]
  const shared = lackA.filter(key => lackB.includes(key))
  if (filled.length) return { kind: 'fill', elements: [...new Set(filled)] }
  if (shared.length) return { kind: 'overlap', elements: shared }
  return { kind: 'balanced', elements: [] }
}

const pillar = (result, key) => result.pillars.find(item => item?.key === key)

// a, b: computeSaju 결과. relation: love | business | friend | family
export function computeCompat(a, b, relation = 'love') {
  const rel = relationInfo(relation)
  const stems = [a.dayMaster.index, b.dayMaster.index]
  const elems = [a.dayMaster.element, b.dayMaster.element]
  const element = elementRelation(...elems)
  const stemCombo = stemsCombine(...stems)
  const days = [pillar(a, 'day').branch.index, pillar(b, 'day').branch.index]
  const years = [pillar(a, 'year').branch.index, pillar(b, 'year').branch.index]
  const day = branchRelation(...days)
  const year = branchRelation(...years)
  const fill = complement(a.elements, b.elements)

  let score = 3
  if (stemCombo) score += 1
  score += { combo: 1, clash: -1, plain: 0 }[day]
  score += { combo: 0.5, clash: -0.5, plain: 0 }[year]
  score += { same: 0, generate: 0.5, control: -0.5 }[element.kind]
  score += { fill: 0.5, overlap: -0.5, balanced: 0 }[fill.kind]
  // 내림으로 나눈다. 여러 사람을 맞대 보면 찰떡 약 10%, 잘 맞음 약 45%, 무난 약 35%, 맞춰 감 약 10%, 노력 1% 안쪽.
  const level = Math.min(5, Math.max(1, Math.floor(score)))

  const t = section => TEXTS[section][rel.key]
  return {
    relation: rel,
    level,
    levelName: LEVELS[level],
    summary: t('summary')[level],
    // 서로에게 어떤 십성인지: gods[0]은 a에게 b, gods[1]은 b에게 a
    gods: [TEN_GODS[tenGod(stems[0], stems[1])], TEN_GODS[tenGod(stems[1], stems[0])]],
    facts: { stems, elems, element, stemCombo, days, day, years, year, fill },
    sections: [
      { label: '두 사람의 기운', lines: [t('element')[element.kind], ...(stemCombo ? [t('stemCombo')] : [])] },
      { label: '띠와 날의 어울림', lines: [t('year')[year], t('day')[day]] },
      { label: '서로 채워 주는 점', lines: [t('complement')[fill.kind]] },
      { label: '함께 잘 지내는 법', lines: [t('advice')[element.kind]] }
    ]
  }
}

// 화면에 보일 사실 한 줄들(이름에 조사를 붙이지 않게 짠다).
export function compatFacts(compat, names) {
  const { stems, elems, element, stemCombo, days, day, years, year, fill } = compat.facts
  const stemLabel = i => `${STEMS[stems[i]].hanja}${ELEMENTS[elems[i]].hanja}(${STEMS[stems[i]].reading}${ELEMENTS[elems[i]].reading})`
  const lines = []
  if (element.kind === 'same') lines.push(`일간: ${names[0]} ${stemLabel(0)} · ${names[1]} ${stemLabel(1)}, 같은 기운`)
  else {
    const [from, to] = element.from === 0 ? [0, 1] : [1, 0]
    lines.push(`일간: ${names[from]} ${stemLabel(from)} → ${names[to]} ${stemLabel(to)}, ${element.kind === 'generate' ? '북돋는 사이(상생)' : '다잡는 사이(상극)'}`)
  }
  if (stemCombo) lines.push('두 일간이 천간합을 이뤄요.')
  const word = { combo: '합', clash: '충', plain: '무난' }
  lines.push(`띠: ${BRANCHES[years[0]].animal}띠 · ${BRANCHES[years[1]].animal}띠, ${word[year]}`)
  lines.push(`태어난 날의 지지: ${BRANCHES[days[0]].hanja}(${BRANCHES[days[0]].reading}) · ${BRANCHES[days[1]].hanja}(${BRANCHES[days[1]].reading}), ${word[day]}`)
  if (fill.elements.length) lines.push(`${fill.kind === 'fill' ? '채워 주는 기운' : '함께 비어 있는 기운'}: ${fill.elements.map(key => `${ELEMENTS[key].reading}(${ELEMENTS[key].hanja})`).join(' · ')}`)
  else lines.push('두 사람 모두 다섯 기운을 고루 갖췄어요.')
  return lines
}

// 광고로 연 궁합을 기억할 때 쓰는 두 사람 조합(순서와 관계 종류에 상관없이 같은 값).
export const pairSubject = (keyA, keyB) => ({ calendar: 'compat', year: [keyA, keyB].sort().join('+') })
