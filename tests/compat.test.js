import test from 'node:test'
import assert from 'node:assert/strict'
import { computeSaju } from '../src/calendar/saju.js'
import { RELATIONS, TEXTS, branchRelation, complement, computeCompat, elementRelation, levelOf, pairSubject, relationFocus, seasonRelation, stemsCombine, yearFlow } from '../src/compat/compat.js'
import { TEN_GODS } from '../src/calendar/ganzhi.js'
import { personKey } from '../src/stores/unlock.js'

const BANNED = ['죽', '사망', '단명', '요절', '병', '질환', '암', '수술', '병원', '사고', '다치', '부상', '상처', '객사', '횡사', '초상', '상복', '목숨', '수명', '장례',
  '이혼', '헤어', '파혼', '불륜', '배신', '원수', '악연', '최악']
const MONEY = ['투자', '복권', '로또', '도박', '주식', '코인']

const person = (year, month, day, hour, gender) => computeSaju({ calendar: 'solar', leap: false, year: String(year), month: String(month), day: String(day), hour, minute: 0, gender, region: 'seoul' }, undefined, { targetYear: 2027 })

test('the combine and clash tables follow the usual pairs', () => {
  assert.ok(stemsCombine(0, 5) && stemsCombine(4, 9) && !stemsCombine(0, 1))
  assert.equal(branchRelation(0, 1), 'combo', '子丑 육합')
  assert.equal(branchRelation(2, 11), 'combo', '寅亥 육합')
  assert.equal(branchRelation(8, 4), 'combo', '申辰 삼합')
  assert.equal(branchRelation(0, 6), 'clash', '子午 충')
  assert.equal(branchRelation(0, 2), 'plain')
  for (const [a, b] of [[0, 7], [1, 6], [2, 9], [3, 8], [4, 11], [5, 10]]) {
    assert.equal(branchRelation(a, b), 'wonjin')
    assert.equal(branchRelation(b, a), 'wonjin')
  }
  assert.deepEqual(elementRelation('wood', 'fire'), { kind: 'generate', from: 0 })
  assert.deepEqual(elementRelation('fire', 'wood'), { kind: 'generate', from: 1 })
  assert.deepEqual(elementRelation('metal', 'wood'), { kind: 'control', from: 0 })
  assert.equal(elementRelation('water', 'water').kind, 'same')
  const c = (o) => ['wood', 'fire', 'earth', 'metal', 'water'].map(key => ({ key, count: o[key] ?? 1 }))
  assert.equal(complement(c({ fire: 0 }), c({})).kind, 'fill')
  assert.equal(complement(c({ fire: 0 }), c({ fire: 0 })).kind, 'overlap')
  assert.equal(complement(c({}), c({})).kind, 'balanced')
})

test('every relation has every text, and no text breaks the writing rules', () => {
  const all = []
  for (const { key } of RELATIONS) {
    for (const level of ['1', '2', '3', '4', '5']) all.push(TEXTS.summary[key][level])
    for (const kind of ['same', 'generate', 'control']) all.push(TEXTS.element[key][kind], TEXTS.advice[key][kind])
    for (const kind of ['combo', 'clash', 'plain']) all.push(TEXTS.day[key][kind], TEXTS.year[key][kind])
    for (const kind of ['fill', 'overlap', 'balanced']) all.push(TEXTS.complement[key][kind])
    all.push(TEXTS.stemCombo[key], TEXTS.day[key].wonjin, TEXTS.year[key].wonjin)
    for (const kind of ['peer', 'output', 'wealth', 'officer', 'resource']) all.push(TEXTS.gods[key][kind])
    for (const kind of ['balance', 'same', 'mild']) all.push(TEXTS.season[key][kind])
    for (const kind of ['hit', 'plain', 'watch']) all.push(TEXTS.focus[key][kind])
    for (const kind of ['dayClash', 'dayWonjin', 'yearClash', 'yearWonjin', 'control', 'none']) all.push(TEXTS.conflict[key][kind])
    for (const kind of ['bright', 'mixed', 'careful', 'calm']) all.push(TEXTS.yearFlow[key][kind])
  }
  assert.equal(all.length, 176)
  assert.equal(new Set(all).size, all.length, 'no sentence is used twice')
  for (const text of all) {
    assert.ok(typeof text === 'string' && text.length >= 20, String(text))
    for (const word of [...BANNED, ...MONEY]) assert.ok(!text.includes(word), `"${word}" in ${text}`)
  }
})

test('compatibility is the same whichever person comes first, and spans all five levels', () => {
  const seen = new Set()
  const people = []
  for (let y = 1950; y < 2010; y += 7) for (let m = 1; m <= 12; m += 5) people.push(person(y, m, (y + m) % 27 + 1, (y * m) % 24, y % 2 ? 'male' : 'female'))
  for (const x of people) for (const y of people) {
    if (x === y) continue
    const ab = computeCompat(x, y, 'friend'), ba = computeCompat(y, x, 'friend')
    assert.equal(ab.level, ba.level)
    for (const rel of ['love', 'business', 'family']) assert.equal(computeCompat(x, y, rel).level, computeCompat(y, x, rel).level)
    assert.ok(ab.level >= 1 && ab.level <= 5)
    for (const section of ab.sections) assert.ok(section.lines.length >= 1 && section.lines.every(Boolean))
    seen.add(ab.level)
  }
  assert.ok(seen.size >= 4, `levels seen: ${[...seen]}`)
})

test('a pair unlocks once for both orders and every relation', () => {
  assert.equal(personKey(pairSubject('a1', 'b2')), personKey(pairSubject('b2', 'a1')))
  assert.notEqual(personKey(pairSubject('a1', 'b2')), personKey(pairSubject('a1', 'c3')))
})

test('season, relation focus and the year flow follow their rules', () => {
  assert.equal(seasonRelation(6, 0), 'balance', '午월과 子월')
  assert.equal(seasonRelation(5, 7), 'same', '巳월과 未월')
  assert.equal(seasonRelation(2, 8), 'mild')
  assert.equal(seasonRelation(6, 3), 'mild')
  const g = (...keys) => keys.map(key => TEN_GODS[key])
  // 연인: 남성에게 재성, 여성에게 관성이 배우자 별
  assert.equal(relationFocus('love', g('jeongjae', 'jeonggwan'), ['male', 'female']), 'hit')
  assert.equal(relationFocus('love', g('jeonggwan', 'jeongjae'), ['male', 'male']), 'hit')
  assert.equal(relationFocus('love', g('bijeon', 'bijeon'), ['male', 'female']), 'watch')
  assert.equal(relationFocus('business', g('siksin', 'pyeonin'), ['male', 'female']), 'hit')
  assert.equal(relationFocus('business', g('geopjae', 'geopjae'), ['male', 'female']), 'watch')
  assert.equal(relationFocus('friend', g('bijeon', 'bijeon'), ['male', 'female']), 'hit')
  assert.equal(relationFocus('friend', g('pyeongwan', 'pyeonjae'), ['male', 'female']), 'watch')
  assert.equal(relationFocus('family', g('sanggwan', 'jeongin'), ['male', 'female']), 'hit')
  // 2027년 丁未: 午와 합(육합), 子와 원진, 寅과 무난
  assert.deepEqual(yearFlow(2027, [6, 2]).rels, ['combo', 'plain'])
  assert.equal(yearFlow(2027, [6, 2]).kind, 'bright')
  assert.equal(yearFlow(2027, [6, 0]).kind, 'mixed')
  assert.equal(yearFlow(2027, [0, 1]).kind, 'careful')
  assert.equal(yearFlow(2027, [2, 3]).kind, 'bright', '卯未 삼합')
  assert.equal(yearFlow(2027, [2, 4]).kind, 'calm')
})

test('levels cut the score at fixed points', () => {
  assert.deepEqual([0, 1.5, 2.5, 3.5, 4, 5, 7].map(levelOf), [1, 2, 3, 3, 4, 5, 5])
})

test('every result has the new sections, and the year section follows the chosen year', () => {
  const a = person(1965, 3, 15, 7, 'female'), b = person(1992, 8, 2, 14, 'male')
  const compat = computeCompat(a, b, 'family', { year: 2026 })
  const labels = compat.sections.map(section => section.label)
  for (const label of ['서로에게 어떤 사람인가', '태어난 계절의 어울림', '이 관계에서 눈여겨볼 점', '부딪히는 지점과 푸는 법', '2026년 두 사람의 흐름']) assert.ok(labels.includes(label), label)
  const gods = compat.sections.find(section => section.label === '서로에게 어떤 사람인가').lines
  assert.deepEqual(gods.map(line => line.pair), [[0, 1], [1, 0]])
  assert.ok(gods.every(line => line.text && line.god))
  assert.equal(computeCompat(a, b, 'family').facts.flow.year, 2027, 'defaults to the year a was computed for')
})
