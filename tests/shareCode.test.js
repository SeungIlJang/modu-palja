import test from 'node:test'
import assert from 'node:assert/strict'
import { encodeShare, decodeShare } from '../src/services/shareCode.js'
import { computeSaju } from '../src/calendar/saju.js'
import { sajuReading } from '../src/saju/reading.js'
import { teaser, openLabel } from '../src/utils/readingTeaser.js'

globalThis.btoa ??= s => Buffer.from(s, 'binary').toString('base64')
globalThis.atob ??= s => Buffer.from(s, 'base64').toString('binary')

const birth = { calendar: 'solar', year: 1988, month: 8, day: 18, hour: 9, minute: 30, gender: 'female' }

test('공유 코드는 칭호·오행·해를 되살리고 생년월일과 여덟 글자는 담지 않는다', () => {
  const result = computeSaju(birth, {}, { targetYear: 2026 })
  const code = encodeShare(result)
  const shared = decodeShare(code)
  assert.equal(shared.title.text, sajuReading(result).title.text)
  assert.deepEqual(shared.elements, result.elements.map(({ key, count }) => ({ key, count })))
  assert.equal(shared.seun.year, 2026)
  assert.equal(shared.seun.god.key, result.seun.stem.tenGod.key)
  const bytes = [...Buffer.from(code.replaceAll('-', '+').replaceAll('_', '/'), 'base64')]
  // 버전, 일간, 오행 다섯 개수, 글자 수, 해 — 이 아홉 바이트가 전부다
  assert.deepEqual(bytes, [1, result.dayMaster.index, ...result.elements.map(item => item.count), result.total, 2026 - 1900])
  // 여덟 글자(간지 이름)는 코드에도, 되살린 결과에도 없다
  assert.ok(!JSON.stringify(shared).includes('庚辰'))
  assert.equal(shared.pillars, undefined)
})

test('다른 사람도 같은 공유 코드가 나올 수 있다(코드로 사람을 특정하지 못한다)', () => {
  const codes = new Map()
  let collisions = 0
  for (let day = 1; day <= 28; day++) for (let month = 1; month <= 12; month++) {
    const code = encodeShare(computeSaju({ ...birth, month, day, year: 1990 }, {}, { targetYear: 2026 }))
    if (codes.has(code)) collisions++
    codes.set(code, true)
  }
  assert.ok(collisions > 0)
})

test('잘못된 공유 코드는 null', () => {
  for (const bad of ['', 'abc', '!!!!', 'AQAAAAAAAAAA', 'A'.repeat(50), null]) assert.equal(decodeShare(bad), null)
})

test('잠금 카드: 실제 풀이 수만 세고, 버튼은 하는 일을 그대로 말한다', () => {
  const t = teaser([{ label: 'a', count: 5 }, { label: 'b', count: 0 }, { label: 'c', count: 2 }])
  assert.equal(t.total, 7)
  assert.equal(t.rows.length, 2)
  assert.equal(openLabel({ total: 7, hasAds: true, unlocked: false }), '광고 보고 풀이 7가지 열기')
  assert.equal(openLabel({ total: 7, hasAds: false, unlocked: false }), '풀이 7가지 열기')
  for (const label of [openLabel({ total: 3, hasAds: true }), openLabel({ total: 3, hasAds: false })]) assert.doesNotMatch(label, /눌러|클릭/)
})

test('궁합 공유 코드: 관계·단계·두 일간만 담고 되살린다', async () => {
  const { encodeCompatShare, decodeCompatShare } = await import('../src/services/shareCode.js')
  const { computeCompat, RELATIONS } = await import('../src/compat/compat.js')
  const a = computeSaju(birth, {}, { targetYear: 2026 })
  const b = computeSaju({ ...birth, year: 1992, month: 3, day: 2, gender: 'male' }, {}, { targetYear: 2026 })
  for (const rel of RELATIONS) {
    const compat = computeCompat(a, b, rel.key)
    const code = encodeCompatShare(compat)
    assert.ok(/^[A-Za-z0-9_-]{4,40}$/.test(code))
    const bytes = [...Buffer.from(code.replaceAll('-', '+').replaceAll('_', '/'), 'base64')]
    assert.deepEqual(bytes, [2, RELATIONS.indexOf(rel), compat.level, ...compat.facts.stems])
    const shared = decodeCompatShare(code)
    assert.equal(shared.relation.key, rel.key)
    assert.equal(shared.levelName, compat.levelName)
    assert.equal(shared.summary, compat.summary)
    assert.deepEqual(shared.gods.map(g => g.key), compat.gods.map(g => g.key))
    // 두 종류의 코드는 서로를 받지 않는다
    assert.equal(decodeShare(code), null)
  }
  assert.equal(decodeCompatShare(encodeShare(a)), null)
})

test('잘못된 궁합 공유 코드는 null', async () => {
  const { decodeCompatShare } = await import('../src/services/shareCode.js')
  const make = bytes => Buffer.from(bytes).toString('base64url')
  for (const bad of [make([2, 9, 3, 0, 1]), make([2, 0, 0, 0, 1]), make([2, 0, 6, 0, 1]), make([2, 0, 3, 10, 1]), make([2, 0, 3, 0]), make([3, 0, 3, 0, 1]), '', null]) assert.equal(decodeCompatShare(bad), null)
  assert.notEqual(decodeCompatShare(make([2, 0, 3, 0, 1])), null)
})
