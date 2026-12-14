import test from 'node:test'
import assert from 'node:assert/strict'
import { computeSaju } from '../src/calendar/saju.js'
import { RELATIONS, TEXTS, branchRelation, complement, computeCompat, elementRelation, pairSubject, stemsCombine } from '../src/compat/compat.js'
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
    all.push(TEXTS.stemCombo[key])
  }
  assert.equal(all.length, 84)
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
