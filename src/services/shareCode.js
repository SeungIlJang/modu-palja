// 공유 링크에 담는 것: 일간, 오행 다섯 개의 개수, 글자 수(8 또는 6), 보던 해. 이것만으로 칭호와 한 해 줄을 다시 만든다.
// 생년월일·시, 여덟 글자, 닉네임은 담지 않는다. (오행 개수와 일간만으로는 생년월일을 되짚을 수 없다.)
// 모두의 인성측정 shareCode.js의 base64url 방식을 따랐다.
import { STEMS, ELEMENT_ORDER, TEN_GODS, tenGod } from '../calendar/ganzhi.js'
import { sajuTitle, SAJU_TEXTS } from '../saju/reading.js'
import { LEVELS, RELATIONS, TEXTS, elementRelation, stemsCombine } from '../compat/compat.js'

const VERSION = 1
const LENGTH = 9
// 궁합 공유: [2, 관계 번호, 단계(1~5), 첫 사람 일간, 두 번째 사람 일간]. 이름·생년월일·여덟 글자는 담지 않는다.
const COMPAT_VERSION = 2
const COMPAT_LENGTH = 5

const toBase64Url = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
function fromBase64Url(code) {
  if (typeof code !== 'string' || !/^[A-Za-z0-9_-]{4,40}$/.test(code)) return null
  try { return Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/')), char => char.charCodeAt(0)) } catch { return null }
}

export function encodeShare(result) {
  const counts = ELEMENT_ORDER.map(key => result.elements.find(item => item.key === key).count)
  return toBase64Url([VERSION, result.dayMaster.index, ...counts, result.total, result.seun.year - 1900])
}

// 공유 화면에 필요한 모양으로 되돌린다. 잘못된 링크면 null.
export function decodeShare(code) {
  const bytes = fromBase64Url(code)
  if (!bytes || bytes.length !== LENGTH || bytes[0] !== VERSION) return null
  const [, dayStem, ...rest] = bytes
  const counts = rest.slice(0, 5), total = rest[5], year = rest[6] + 1900
  if (dayStem > 9 || ![6, 8].includes(total) || counts.reduce((a, b) => a + b, 0) !== total) return null
  const stem = STEMS[dayStem]
  const elements = ELEMENT_ORDER.map((key, i) => ({ key, count: counts[i] }))
  const seunStem = ((year - 4) % 10 + 10) % 10
  const god = TEN_GODS[tenGod(dayStem, seunStem)]
  return {
    dayMaster: { ...stem, index: dayStem },
    elements,
    total,
    title: sajuTitle({ dayMaster: { ...stem, index: dayStem }, elements }),
    image: SAJU_TEXTS.dayMaster[dayStem].image,
    seun: { year, stem: STEMS[seunStem], god },
  }
}

// compat: computeCompat 결과(facts.stems에 두 일간이 있다)
export function encodeCompatShare(compat) {
  const relation = RELATIONS.findIndex(item => item.key === compat.relation.key)
  return toBase64Url([COMPAT_VERSION, relation, compat.level, ...compat.facts.stems])
}

// 궁합 공유 화면에 필요한 모양으로 되돌린다. 잘못된 링크면 null.
export function decodeCompatShare(code) {
  const bytes = fromBase64Url(code)
  if (!bytes || bytes.length !== COMPAT_LENGTH || bytes[0] !== COMPAT_VERSION) return null
  const [, relationIndex, level, stemA, stemB] = bytes
  const relation = RELATIONS[relationIndex]
  if (!relation || level < 1 || level > 5 || stemA > 9 || stemB > 9) return null
  const stems = [stemA, stemB].map(index => ({ ...STEMS[index], index }))
  return {
    relation,
    level,
    levelName: LEVELS[level],
    summary: TEXTS.summary[relation.key][level],
    stems,
    element: elementRelation(stems[0].element, stems[1].element),
    stemCombo: stemsCombine(stemA, stemB),
    gods: [TEN_GODS[tenGod(stemA, stemB)], TEN_GODS[tenGod(stemB, stemA)]],
  }
}
