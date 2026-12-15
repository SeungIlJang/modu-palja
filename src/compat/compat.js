// 두 사람의 궁합. 전통 궁합에서 흔히 보는 규칙만 쓴다(docs/CALCULATION.md "궁합").
// - 일간끼리의 오행 관계(같음·상생·상극)와 천간합
// - 태어난 날의 지지(일지)끼리, 태어난 해의 지지(띠)끼리의 합(육합·삼합)과 충
// - 한 사람에게 없는 오행을 다른 사람이 가졌는지
// - 원진(怨嗔), 태어난 달의 계절(조후), 관계마다 눈여겨보는 십성, 볼 해와 두 사람의 일지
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

// 원진: 子未·丑午·寅酉·卯申·辰亥·巳戌
const WONJIN = [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]]
export const branchesWonjin = (a, b) => WONJIN.some(([x, y]) => (a === x && b === y) || (a === y && b === x))

export function branchRelation(a, b) {
  if (branchesClash(a, b)) return 'clash'
  if (branchesWonjin(a, b)) return 'wonjin'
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

// 태어난 달의 지지로 본 계절: 巳午未는 더운 철, 亥子丑은 추운 철, 나머지는 온화한 철.
export const seasonOf = branch => [5, 6, 7].includes(branch) ? 'hot' : [11, 0, 1].includes(branch) ? 'cold' : 'mild'
export function seasonRelation(a, b) {
  const pair = [seasonOf(a), seasonOf(b)]
  if (pair.includes('hot') && pair.includes('cold')) return 'balance'
  if (pair[0] === pair[1] && pair[0] !== 'mild') return 'same'
  return 'mild'
}

// 십성을 다섯 갈래로: 나란함(비겁), 내가 북돋음(식상), 내가 다잡음(재성), 나를 다잡음(관성), 나를 북돋음(인성)
export const godFamily = key => ({ bijeon: 'peer', geopjae: 'peer', siksin: 'output', sanggwan: 'output', pyeonjae: 'wealth', jeongjae: 'wealth', pyeongwan: 'officer', jeonggwan: 'officer', pyeonin: 'resource', jeongin: 'resource' })[key]

// 관계마다 전통적으로 눈여겨보는 별. hit +0.5, watch −0.5.
// 연인: 배우자 별(남성은 재성, 여성은 관성)이 상대에게 있으면 hit, 일간이 같은 기운이면 고집이 맞서 watch
// 사업: 식신·정재(꾸준히 만들고 모음)가 있으면 hit, 같은 기운이면 같은 몫을 두고 겨뤄 watch
// 친구: 같은 기운(비견·겁재, 나란히 선 친구)이면 hit, 편관(압박)이 있으면 watch
// 가족: 인성(돕고 기름)이 있으면 hit, 편관이 있으면 watch
export function relationFocus(relation, gods, genders) {
  const keys = gods.map(god => god.key)
  const fams = keys.map(godFamily)
  const same = fams[0] === 'peer'
  if (relation === 'love') {
    const spouse = gender => gender === 'male' ? 'wealth' : 'officer'
    if (fams.some((fam, i) => fam === spouse(genders[i]))) return 'hit'
    return same ? 'watch' : 'plain'
  }
  if (relation === 'business') return keys.some(key => key === 'siksin' || key === 'jeongjae') ? 'hit' : same ? 'watch' : 'plain'
  if (relation === 'friend') return same ? 'hit' : keys.includes('pyeongwan') ? 'watch' : 'plain'
  return fams.includes('resource') ? 'hit' : keys.includes('pyeongwan') ? 'watch' : 'plain'
}

// 볼 해의 지지가 두 사람의 일지와 합인지 부딪히는지.
export function yearFlow(year, days) {
  const branch = ((year - 4) % 12 + 12) % 12
  const stem = ((year - 4) % 10 + 10) % 10
  const rels = days.map(day => branchRelation(branch, day))
  const combos = rels.filter(rel => rel === 'combo').length
  const rough = rels.filter(rel => rel === 'clash' || rel === 'wonjin').length
  const kind = combos && !rough ? 'bright' : combos && rough ? 'mixed' : rough ? 'careful' : 'calm'
  return { year, stem, branch, rels, kind }
}

// 부딪히는 자리. 무거운 것부터 두 가지까지.
function conflictKeys({ day, year, element }) {
  const keys = []
  if (day === 'clash') keys.push('dayClash')
  if (day === 'wonjin') keys.push('dayWonjin')
  if (year === 'clash') keys.push('yearClash')
  if (year === 'wonjin') keys.push('yearWonjin')
  if (element.kind === 'control') keys.push('control')
  return keys.length ? keys.slice(0, 2) : ['none']
}

// 점수를 다섯 단계로. 경계는 여러 사람을 맞대 본 분포로 정했다(docs/CALCULATION.md).
export const LEVEL_CUTS = [1.5, 2.5, 4, 5] // 이 값 이상이면 2, 3, 4, 5단계. 찰떡 약 15%, 잘 맞음 약 34%, 무난 약 42%, 맞춰 감 약 8%, 노력 약 1.5%
export const levelOf = score => 1 + LEVEL_CUTS.filter(cut => score >= cut).length

// a, b: computeSaju 결과. relation: love | business | friend | family. year: 볼 해(기본은 a를 계산한 해)
export function computeCompat(a, b, relation = 'love', { year = a.seun?.year ?? new Date().getFullYear() } = {}) {
  const rel = relationInfo(relation)
  const stems = [a.dayMaster.index, b.dayMaster.index]
  const elems = [a.dayMaster.element, b.dayMaster.element]
  const element = elementRelation(...elems)
  const stemCombo = stemsCombine(...stems)
  const days = [pillar(a, 'day').branch.index, pillar(b, 'day').branch.index]
  const years = [pillar(a, 'year').branch.index, pillar(b, 'year').branch.index]
  const day = branchRelation(...days)
  const yearRel = branchRelation(...years)
  const fill = complement(a.elements, b.elements)
  const months = [pillar(a, 'month').branch.index, pillar(b, 'month').branch.index]
  const season = seasonRelation(...months)
  const gods = [TEN_GODS[tenGod(stems[0], stems[1])], TEN_GODS[tenGod(stems[1], stems[0])]]
  const focus = relationFocus(rel.key, gods, [a.input?.gender, b.input?.gender])
  const flow = yearFlow(year, days)
  const conflicts = conflictKeys({ day, year: yearRel, element })

  let score = 3
  if (stemCombo) score += 1
  score += { combo: 1, clash: -1, wonjin: -0.5, plain: 0 }[day]
  score += { combo: 0.5, clash: -0.5, wonjin: -0.5, plain: 0 }[yearRel]
  score += { same: 0, generate: 0.5, control: -0.5 }[element.kind]
  score += { fill: 0.5, overlap: -0.5, balanced: 0 }[fill.kind]
  score += { balance: 0.5, same: -0.5, mild: 0 }[season]
  score += { hit: 0.5, watch: -0.5, plain: 0 }[focus]
  const level = levelOf(score)

  const t = section => TEXTS[section][rel.key]
  return {
    relation: rel,
    level,
    levelName: LEVELS[level],
    summary: t('summary')[level],
    // 서로에게 어떤 십성인지: gods[0]은 a에게 b, gods[1]은 b에게 a
    gods,
    score,
    facts: { stems, elems, element, stemCombo, days, day, years, year: yearRel, fill, months, season, focus, flow, conflicts },
    // 문자열 줄은 그대로, { pair: [i, j], god, text } 줄은 화면이 "i에게 j" 이름을 붙인다.
    sections: [
      { label: '두 사람의 기운', lines: [t('element')[element.kind], ...(stemCombo ? [t('stemCombo')] : [])] },
      { label: '서로에게 어떤 사람인가', lines: [[0, 1], [1, 0]].map((pair, i) => ({ pair, god: gods[i], text: t('gods')[godFamily(gods[i].key)] })) },
      { label: '띠와 날의 어울림', lines: [t('year')[yearRel], t('day')[day]] },
      { label: '태어난 계절의 어울림', lines: [t('season')[season]] },
      { label: '이 관계에서 눈여겨볼 점', lines: [t('focus')[focus]] },
      { label: '부딪히는 지점과 푸는 법', lines: conflicts.map(key => t('conflict')[key]) },
      { label: '서로 채워 주는 점', lines: [t('complement')[fill.kind]] },
      { label: '함께 잘 지내는 법', lines: [t('advice')[element.kind]] },
      { label: `${flow.year}년 두 사람의 흐름`, lines: [t('yearFlow')[flow.kind]] }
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
  const word = { combo: '합', clash: '충', wonjin: '원진', plain: '무난' }
  lines.push(`띠: ${BRANCHES[years[0]].animal}띠 · ${BRANCHES[years[1]].animal}띠, ${word[year]}`)
  lines.push(`태어난 날의 지지: ${BRANCHES[days[0]].hanja}(${BRANCHES[days[0]].reading}) · ${BRANCHES[days[1]].hanja}(${BRANCHES[days[1]].reading}), ${word[day]}`)
  if (fill.elements.length) lines.push(`${fill.kind === 'fill' ? '채워 주는 기운' : '함께 비어 있는 기운'}: ${fill.elements.map(key => `${ELEMENTS[key].reading}(${ELEMENTS[key].hanja})`).join(' · ')}`)
  else lines.push('두 사람 모두 다섯 기운을 고루 갖췄어요.')
  const { months, season, flow } = compat.facts
  const seasonWord = { balance: '더위와 추위가 맞물림', same: '같은 쪽으로 치우침', mild: '온화함' }
  lines.push(`태어난 달: ${BRANCHES[months[0]].hanja}(${BRANCHES[months[0]].reading})월 · ${BRANCHES[months[1]].hanja}(${BRANCHES[months[1]].reading})월, ${seasonWord[season]}`)
  lines.push(`서로의 십성: ${names[0]}에게 ${names[1]} ${compat.gods[0].reading}, ${names[1]}에게 ${names[0]} ${compat.gods[1].reading}`)
  const name = `${STEMS[flow.stem].hanja}${BRANCHES[flow.branch].hanja}(${STEMS[flow.stem].reading}${BRANCHES[flow.branch].reading})`
  lines.push(`${flow.year}년 ${name}: ${names[0]} 일지와 ${word[flow.rels[0]]}, ${names[1]} 일지와 ${word[flow.rels[1]]}`)
  return lines
}

// 광고로 연 궁합을 기억할 때 쓰는 두 사람 조합(순서와 관계 종류에 상관없이 같은 값).
export const pairSubject = (keyA, keyB) => ({ calendar: 'compat', year: [keyA, keyB].sort().join('+') })
