import test from 'node:test'
import assert from 'node:assert/strict'
import { computeSaju, dayPillarOf } from '../src/calendar/saju.js'
import { TEN_GODS } from '../src/calendar/ganzhi.js'
import { DAILY_LEVELS, DAILY_TEXTS, addDays, computeDaily, dailyLevel, dateKey, godTone, helperElement, notificationText } from '../src/daily/daily.js'
import { TOPICS } from '../src/saju/topics.js'

const BANNED = ['죽', '사망', '단명', '요절', '병', '질환', '암', '수술', '병원', '사고', '다치', '부상', '상처', '객사', '횡사', '초상', '상복', '목숨', '수명', '장례',
  '이혼', '헤어', '파혼', '불륜', '배신', '원수', '악연', '최악']
const MONEY = ['투자', '복권', '로또', '도박', '주식', '코인', '숫자 운', '행운의 숫자']

const me = computeSaju({ calendar: 'solar', leap: false, year: '1988', month: '8', day: '18', hour: 9, minute: 30, gender: 'female', region: 'seoul' }, undefined, { targetYear: 2026 })

test('the day pillar of a known date', () => {
  // 2024-01-01은 甲子일
  const value = dayPillarOf(2024, 1, 1)
  assert.deepEqual([value.stem, value.branch], [0, 0])
  // 2026-12-16은 그 1080일 뒤 → 60으로 나눈 나머지 0, 다시 甲子
  const next = dayPillarOf(2026, 12, 16)
  assert.equal(next.index, (1080) % 60)
})

test('every god, relation, topic and family has its text, and none breaks the writing rules', () => {
  const all = [...Object.values(DAILY_LEVELS)]
  for (const key of Object.keys(TEN_GODS)) all.push(DAILY_TEXTS.headline[key], DAILY_TEXTS.do[key], DAILY_TEXTS.avoid[key])
  for (const rel of ['combo', 'plain', 'wonjin', 'clash']) all.push(DAILY_TEXTS.flow[rel])
  for (const { key } of TOPICS) for (const fam of ['peer', 'output', 'wealth', 'officer', 'resource']) all.push(DAILY_TEXTS.topic[key][fam])
  assert.equal(all.length, 5 + 30 + 4 + 30)
  assert.equal(new Set(all).size, all.length)
  for (const text of all) {
    assert.ok(typeof text === 'string' && text.length >= 5, String(text))
    for (const word of [...BANNED, ...MONEY]) assert.ok(!text.includes(word), `"${word}" in ${text}`)
  }
})

test('levels follow the branch relation and the four good / four hard gods', () => {
  assert.equal(godTone('siksin'), 'good')
  assert.equal(godTone('pyeongwan'), 'hard')
  assert.equal(godTone('bijeon'), 'even')
  assert.equal(dailyLevel('combo', 'jeongin'), 5)
  assert.equal(dailyLevel('plain', 'bijeon'), 3)
  assert.equal(dailyLevel('clash', 'sanggwan'), 2)
  assert.equal(dailyLevel('wonjin', 'pyeonjae'), 3)
  // 하루 운세는 1단계까지 내려가지 않는다
  for (const rel of ['combo', 'plain', 'wonjin', 'clash']) for (const key of Object.keys(TEN_GODS)) assert.ok(dailyLevel(rel, key) >= 2)
})

test('the helper element feeds me on draining days and lets me out on strong days', () => {
  assert.equal(helperElement('wood', 'officer'), 'water')
  assert.equal(helperElement('wood', 'wealth'), 'water')
  assert.equal(helperElement('wood', 'peer'), 'fire')
  assert.equal(helperElement('fire', 'resource'), 'earth')
})

test('a daily reading changes from day to day and carries only the chosen topics', () => {
  const day = new Date(2026, 11, 16)
  const today = computeDaily(me, day, ['money', 'love'])
  assert.equal(today.date, '2026-12-16')
  assert.deepEqual(today.topics.map(t => t.key), ['money', 'love'])
  assert.ok(today.headline && today.flow && today.doThis && today.avoid && today.helper.color)
  const seen = new Set()
  for (let i = 0; i < 10; i++) seen.add(computeDaily(me, addDays(day, i)).god.key)
  assert.equal(seen.size, 10, 'ten days in a row show all ten gods')
  assert.equal(dateKey(addDays(new Date(2026, 11, 31), 1)), '2027-01-01')
})

test('the notification text has no name and no birth details', () => {
  const text = notificationText(computeDaily({ ...me, input: { ...me.input, nickname: '우리엄마' } }, new Date(2026, 11, 16)))
  const joined = text.title + text.body
  assert.ok(!joined.includes('우리엄마') && !joined.includes('1988'))
})

test('notifications cover the next two weeks at the chosen hour, without names', async () => {
  const { dailyNotifications } = await import('../src/services/dailyNotify.js')
  const before = dailyNotifications({ ...me, input: { ...me.input, nickname: '우리엄마' } }, 8, new Date(2026, 11, 16, 7, 0))
  assert.equal(before.length, 14, 'today still counts when it is before 8')
  const after = dailyNotifications(me, 8, new Date(2026, 11, 16, 9, 0))
  assert.equal(after.length, 13, 'today is skipped after 8')
  assert.equal(new Set(before.map(n => n.id)).size, 14)
  assert.equal(before[0].schedule.at.getHours(), 8)
  assert.equal(dateKey(before[13].schedule.at), '2026-12-29')
  for (const n of before) assert.ok(!(n.title + n.body).includes('우리엄마'))
})
