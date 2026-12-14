import test from 'node:test'
import assert from 'node:assert/strict'
import { hanjaPairs, pairsMatch } from '../src/utils/hanjaPairs.js'
import quotes from '../src/tojeong/data/quotes.json' with { type: 'json' }
import sources from '../src/saju/data/sources.json' with { type: 'json' }
import topics from '../src/saju/data/topics.json' with { type: 'json' }

test('readings sit over the hanja only, skipping punctuation and spaces', () => {
  assert.deepEqual(hanjaPairs('甲木參天，脫胎要火', '갑목참천 탈태요화').map(([, s]) => s).join(''), '갑목참천탈태요화')
  assert.deepEqual(hanjaPairs('天，地', '천 지')[1], ['，', ''])
})

test('every quoted original and every icon has exactly one reading per hanja', () => {
  const found = []
  const walk = value => {
    if (Array.isArray(value)) return value.forEach(walk)
    if (value && typeof value === 'object') {
      if (typeof value.text === 'string' && typeof value.reading === 'string') found.push(value)
      Object.values(value).forEach(walk)
    }
  }
  walk(quotes.quotes); walk(sources)
  assert.ok(found.length >= 41)
  for (const { text, reading } of found) assert.ok(pairsMatch(text, reading), text)
  for (const topic of topics.topics) assert.ok(pairsMatch(topic.icon, topic.iconReading), topic.key)
})
