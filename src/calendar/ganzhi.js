// The ten stems, the twelve branches and the rules that connect them. These are the shared conventions of
// 명리학 (facts and rules, not anyone's text). Each character carries its Korean reading and a plain meaning,
// because the app never shows a Chinese character alone.

export const ELEMENTS = {
  wood: { key: 'wood', hanja: '木', reading: '목', meaning: '나무' },
  fire: { key: 'fire', hanja: '火', reading: '화', meaning: '불' },
  earth: { key: 'earth', hanja: '土', reading: '토', meaning: '흙' },
  metal: { key: 'metal', hanja: '金', reading: '금', meaning: '쇠' },
  water: { key: 'water', hanja: '水', reading: '수', meaning: '물' }
}
export const ELEMENT_ORDER = ['wood', 'fire', 'earth', 'metal', 'water']

export const STEMS = [
  { hanja: '甲', reading: '갑', meaning: '큰 나무', element: 'wood', yang: true },
  { hanja: '乙', reading: '을', meaning: '풀과 꽃', element: 'wood', yang: false },
  { hanja: '丙', reading: '병', meaning: '해', element: 'fire', yang: true },
  { hanja: '丁', reading: '정', meaning: '등불', element: 'fire', yang: false },
  { hanja: '戊', reading: '무', meaning: '큰 산', element: 'earth', yang: true },
  { hanja: '己', reading: '기', meaning: '논밭', element: 'earth', yang: false },
  { hanja: '庚', reading: '경', meaning: '바위와 쇠', element: 'metal', yang: true },
  { hanja: '辛', reading: '신', meaning: '보석', element: 'metal', yang: false },
  { hanja: '壬', reading: '임', meaning: '큰 물', element: 'water', yang: true },
  { hanja: '癸', reading: '계', meaning: '빗물', element: 'water', yang: false }
]

// hidden: 지장간 (stems held inside a branch), the main one last. The common Korean table.
export const BRANCHES = [
  { hanja: '子', reading: '자', animal: '쥐', element: 'water', yang: true, hidden: [8, 9] },
  { hanja: '丑', reading: '축', animal: '소', element: 'earth', yang: false, hidden: [9, 7, 5] },
  { hanja: '寅', reading: '인', animal: '호랑이', element: 'wood', yang: true, hidden: [4, 2, 0] },
  { hanja: '卯', reading: '묘', animal: '토끼', element: 'wood', yang: false, hidden: [0, 1] },
  { hanja: '辰', reading: '진', animal: '용', element: 'earth', yang: true, hidden: [1, 9, 4] },
  { hanja: '巳', reading: '사', animal: '뱀', element: 'fire', yang: false, hidden: [4, 6, 2] },
  { hanja: '午', reading: '오', animal: '말', element: 'fire', yang: true, hidden: [2, 5, 3] },
  { hanja: '未', reading: '미', animal: '양', element: 'earth', yang: false, hidden: [3, 1, 5] },
  { hanja: '申', reading: '신', animal: '원숭이', element: 'metal', yang: true, hidden: [4, 8, 6] },
  { hanja: '酉', reading: '유', animal: '닭', element: 'metal', yang: false, hidden: [6, 7] },
  { hanja: '戌', reading: '술', animal: '개', element: 'earth', yang: true, hidden: [7, 3, 4] },
  { hanja: '亥', reading: '해', animal: '돼지', element: 'water', yang: false, hidden: [4, 0, 8] }
]
// The branch's own (main) stem: the last of its hidden stems.
export const mainStem = branch => BRANCHES[branch].hidden.at(-1)

// The twelve two-hour periods, named by branch: 자시 23:00–01:00, 축시 01:00–03:00, …
export const HOUR_RANGES = BRANCHES.map((branch, index) => {
  const start = (index * 2 + 23) % 24
  const two = n => String(n).padStart(2, '0')
  return { branch: index, label: `${branch.reading}시`, range: `${two(start)}:00~${two((start + 2) % 24)}:00` }
})

// Sexagenary cycle: index 0 is 甲子. Stem = index mod 10, branch = index mod 12.
export const cycleIndex = (stem, branch) => (6 * stem - 5 * branch + 60) % 60
export const pillarOf = index => ({ stem: ((index % 60) + 60) % 60 % 10, branch: ((index % 60) + 60) % 60 % 12 })
export const pillarName = ({ stem, branch }) => STEMS[stem].hanja + BRANCHES[branch].hanja
export const pillarReading = ({ stem, branch }) => STEMS[stem].reading + BRANCHES[branch].reading

// Generating and controlling cycles of the five elements.
const next = element => ELEMENT_ORDER[(ELEMENT_ORDER.indexOf(element) + 1) % 5]
const overcome = element => ELEMENT_ORDER[(ELEMENT_ORDER.indexOf(element) + 2) % 5]
export const generates = (a, b) => next(a) === b
export const controls = (a, b) => overcome(a) === b

// 십성: what stem `other` is to the day master `day`.
export const TEN_GODS = {
  bijeon: { key: 'bijeon', hanja: '比肩', reading: '비견', meaning: '나란히 선 친구' },
  geopjae: { key: 'geopjae', hanja: '劫財', reading: '겁재', meaning: '겨루는 형제' },
  siksin: { key: 'siksin', hanja: '食神', reading: '식신', meaning: '먹고 누리는 재주' },
  sanggwan: { key: 'sanggwan', hanja: '傷官', reading: '상관', meaning: '틀을 깨는 표현' },
  pyeonjae: { key: 'pyeonjae', hanja: '偏財', reading: '편재', meaning: '오가는 큰 재물' },
  jeongjae: { key: 'jeongjae', hanja: '正財', reading: '정재', meaning: '차곡차곡 모은 재물' },
  pyeongwan: { key: 'pyeongwan', hanja: '偏官', reading: '편관', meaning: '나를 단련하는 힘' },
  jeonggwan: { key: 'jeonggwan', hanja: '正官', reading: '정관', meaning: '반듯한 규칙과 명예' },
  pyeonin: { key: 'pyeonin', hanja: '偏印', reading: '편인', meaning: '남다른 생각과 직감' },
  jeongin: { key: 'jeongin', hanja: '正印', reading: '정인', meaning: '나를 돕는 배움' }
}
export function tenGod(day, other) {
  const a = STEMS[day], b = STEMS[other]
  const same = a.yang === b.yang
  if (a.element === b.element) return same ? 'bijeon' : 'geopjae'
  if (generates(a.element, b.element)) return same ? 'siksin' : 'sanggwan'
  if (controls(a.element, b.element)) return same ? 'pyeonjae' : 'jeongjae'
  if (controls(b.element, a.element)) return same ? 'pyeongwan' : 'jeonggwan'
  return same ? 'pyeonin' : 'jeongin'
}

// 십이운성: the stage of the day master's life cycle in a branch.
export const STAGES = [
  { key: 'jangsaeng', hanja: '長生', reading: '장생', meaning: '태어나 자람' },
  { key: 'mokyok', hanja: '沐浴', reading: '목욕', meaning: '씻고 꾸밈' },
  { key: 'gwandae', hanja: '冠帶', reading: '관대', meaning: '옷을 갖춰 입음' },
  { key: 'geonrok', hanja: '建祿', reading: '건록', meaning: '자리를 잡음' },
  { key: 'jewang', hanja: '帝旺', reading: '제왕', meaning: '힘이 가장 셈' },
  { key: 'soe', hanja: '衰', reading: '쇠', meaning: '힘이 잦아듦' },
  { key: 'byeong', hanja: '病', reading: '병', meaning: '기운이 약해짐' },
  { key: 'sa', hanja: '死', reading: '사', meaning: '움직임이 멈춤' },
  { key: 'myo', hanja: '墓', reading: '묘', meaning: '거두어 저장함' },
  { key: 'jeol', hanja: '絶', reading: '절', meaning: '끊기고 비움' },
  { key: 'tae', hanja: '胎', reading: '태', meaning: '새 씨앗이 맺힘' },
  { key: 'yang', hanja: '養', reading: '양', meaning: '품어 기름' }
]
// Branch of 長生 for each stem. Yang stems run forward through the branches, yin stems backward.
const BIRTH_BRANCH = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3]
export function lifeStage(stem, branch) {
  const start = BIRTH_BRANCH[stem]
  const steps = STEMS[stem].yang ? branch - start : start - branch
  return ((steps % 12) + 12) % 12
}
