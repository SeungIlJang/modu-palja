import test from 'node:test'
import assert from 'node:assert/strict'
import { TEN_GODS } from '../src/calendar/ganzhi.js'
import { computeSaju } from '../src/calendar/saju.js'
import { TOPICS, TOPIC_TEXTS, topicReading } from '../src/saju/topics.js'
import { personKey } from '../src/stores/unlock.js'

const BANNED = ['죽', '사망', '단명', '요절', '병', '질환', '암', '수술', '병원', '사고', '다치', '부상', '상처', '객사', '횡사', '초상', '상복', '목숨', '수명', '장례']
const MONEY = ['투자', '복권', '로또', '도박', '주식', '코인']

test('every topic has a reading for each of the ten gods, with no banned words', () => {
  assert.equal(TOPICS.length, 6)
  for (const { key } of TOPICS) {
    for (const god of Object.keys(TEN_GODS)) {
      const text = TOPIC_TEXTS[key][god]
      assert.ok(typeof text === 'string' && text.length >= 30, `${key}/${god}`)
      for (const word of [...BANNED, ...MONEY]) assert.ok(!text.includes(word), `${key}/${god}: "${word}"`)
    }
  }
})

test('the topic reading follows the viewed year and is empty when nothing is picked', () => {
  const input = { calendar: 'solar', leap: false, year: '1965', month: '3', day: '15', hour: 7, minute: 30, gender: 'female', region: 'seoul' }
  const a = topicReading(computeSaju(input, undefined, { targetYear: 2026 }), 'money')
  const b = topicReading(computeSaju(input, undefined, { targetYear: 2027 }), 'money')
  assert.equal(a.year, 2026)
  assert.equal(b.year, 2027)
  assert.equal(b.text, TOPIC_TEXTS.money[b.god.key])
  assert.equal(topicReading(computeSaju(input, undefined, { targetYear: 2027 }), ''), null)
  assert.equal(topicReading(computeSaju(input, undefined, { targetYear: 2027 }), 'unknown'), null)
})

test('changing the topic does not lock readings that were already opened', () => {
  const input = { calendar: 'solar', leap: false, year: '1965', month: '3', day: '15', hour: 7, minute: 30, gender: 'female' }
  assert.equal(personKey({ ...input, topic: 'money' }), personKey({ ...input, topic: 'love' }))
})

test('up to two topics can be picked; a third replaces the one picked first', async () => {
  const { toggleTopic, topicsOf, topicReadings } = await import('../src/saju/topics.js')
  assert.deepEqual(toggleTopic([], 'money'), ['money'])
  assert.deepEqual(toggleTopic(['money'], 'love'), ['money', 'love'])
  assert.deepEqual(toggleTopic(['money', 'love'], 'move'), ['love', 'move'])
  assert.deepEqual(toggleTopic(['money', 'love'], 'money'), ['love'])
  assert.deepEqual(topicsOf({ topic: 'work' }), ['work'], 'an entry saved before the change still reads')
  assert.deepEqual(topicsOf({ topics: ['money', 'x', 'love', 'move'] }), ['money', 'love'])
  assert.deepEqual(topicsOf({}), [])
  const input = { calendar: 'solar', leap: false, year: '1965', month: '3', day: '15', hour: 7, minute: 30, gender: 'female', region: 'seoul' }
  assert.deepEqual(topicReadings(computeSaju(input, undefined, { targetYear: 2027 }), ['money', 'love']).map(t => t.key), ['money', 'love'])
})
