// 오늘의 운세. 그날의 일진(日辰)이 나에게 무엇인지로 본다(docs/CALCULATION.md "오늘의 운세").
// - 일진의 천간이 내 일간에게 어떤 십성인지: 그날의 주제
// - 일진의 지지가 내 일지와 합·충·원진·무난인지: 그날의 순조로움
// - 사길신(식신·정재·정관·정인)과 사흉신(상관·겁재·편관·편인)의 전통 구분을 막대에 조금 더한다
// 날짜는 기기 시계의 자정에 바뀐다. 풀이 문장은 이 앱이 새로 썼다.
import data from './data/readings.json' with { type: 'json' }
import { BRANCHES, ELEMENTS, STEMS, TEN_GODS, generates, tenGod } from '../calendar/ganzhi.js'
import { dayPillarOf } from '../calendar/saju.js'
import { branchRelation, godFamily } from '../compat/compat.js'
import { topicInfo } from '../saju/topics.js'

export const DAILY_TEXTS = data.texts
export const DAILY_LEVELS = data.levels

const GOOD = ['siksin', 'jeongjae', 'jeonggwan', 'jeongin']
const HARD = ['sanggwan', 'geopjae', 'pyeongwan', 'pyeonin']
export const godTone = key => GOOD.includes(key) ? 'good' : HARD.includes(key) ? 'hard' : 'even'

// 1~5단계. 3에서 시작해 일지와의 관계, 길신·흉신을 더한다. 반올림.
export function dailyLevel(rel, godKey) {
  const score = 3 + { combo: 1, plain: 0, wonjin: -0.5, clash: -1 }[rel] + { good: 0.5, even: 0, hard: -0.5 }[godTone(godKey)]
  return Math.min(5, Math.max(1, Math.floor(score + 0.5)))
}

// 그날 곁에 두면 좋은 기운(앱 규칙): 나를 누르거나 기운을 쓰게 하는 날(식상·재성·관성)은 나를 북돋는 오행,
// 내 기운이 넘치는 날(비겁·인성)은 내가 북돋는 오행으로 풀어 준다.
export function helperElement(dayElement, family) {
  const keys = Object.keys(ELEMENTS)
  const feeding = keys.find(key => generates(key, dayElement))
  const venting = keys.find(key => generates(dayElement, key))
  return ['output', 'wealth', 'officer'].includes(family) ? feeding : venting
}
// 오행의 전통 대응(방위·색)
export const ELEMENT_SIGNS = {
  wood: { direction: '동쪽', color: '푸른색' },
  fire: { direction: '남쪽', color: '붉은색' },
  earth: { direction: '가운데(중앙)', color: '노란색' },
  metal: { direction: '서쪽', color: '흰색' },
  water: { direction: '북쪽', color: '검은색' }
}

export const dateKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
export const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)

// result: computeSaju 결과. date: 볼 날(기기 시각 기준). topics: 관심사 키 목록.
export function computeDaily(result, date = new Date(), topics = []) {
  const value = dayPillarOf(date.getFullYear(), date.getMonth() + 1, date.getDate())
  const myStem = result.dayMaster.index
  const myBranch = result.pillars.find(item => item?.key === 'day').branch.index
  const god = TEN_GODS[tenGod(myStem, value.stem)]
  const family = godFamily(god.key)
  const rel = branchRelation(value.branch, myBranch)
  const level = dailyLevel(rel, god.key)
  const helper = helperElement(result.dayMaster.element, family)
  const t = DAILY_TEXTS
  return {
    date: dateKey(date),
    pillar: { name: STEMS[value.stem].hanja + BRANCHES[value.branch].hanja, reading: STEMS[value.stem].reading + BRANCHES[value.branch].reading, stem: value.stem, branch: value.branch },
    god, family, rel, level,
    levelName: DAILY_LEVELS[level],
    headline: t.headline[god.key],
    flow: t.flow[rel],
    doThis: t.do[god.key],
    avoid: t.avoid[god.key],
    helper: { key: helper, ...ELEMENTS[helper], ...ELEMENT_SIGNS[helper] },
    topics: topics.map(key => topicInfo(key) && { key, label: topicInfo(key).label, text: t.topic[key][family] }).filter(Boolean),
    myBranch
  }
}

// 알림에 쓰는 짧은 글(이름은 넣지 않는다. 잠금 화면에 보일 수 있어서).
export const notificationText = daily => ({
  title: `오늘은 ${daily.levelName}`,
  body: `${daily.god.reading}(${daily.god.hanja})의 날 · ${daily.headline}`
})
