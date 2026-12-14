import test from 'node:test'
import assert from 'node:assert/strict'
import { SAJU_TEXTS, SAJU_SOURCES, sajuReading, sajuTitle, elementLevel, lockedSections } from '../src/saju/reading.js'
import { computeSaju } from '../src/calendar/saju.js'
import { TEN_GODS } from '../src/calendar/ganzhi.js'
import wikisource from './fixtures/wikisource/ditiansui.json' with { type: 'json' }

const BANNED = ['죽', '사망', '단명', '요절', '병', '질환', '암', '수술', '병원', '사고', '다치', '부상', '상처', '객사', '횡사', '초상', '상복', '목숨', '수명', '장례', '투자', '복권', '로또', '도박', '주식', '코인', '남편', '아내']
const strings = value => typeof value === 'string' ? [value] : Object.values(value).flatMap(strings)

test('인용한 구절은 위키문헌 『滴天髓』 본문에 글자 그대로 있다', () => {
  const byChapter = Object.fromEntries(Object.values(wikisource.pages).map(page => [page.title, page.verses.join('\n')]))
  const quotes = [...Object.values(SAJU_SOURCES.dayMaster), SAJU_SOURCES.elements, SAJU_SOURCES.strength, SAJU_SOURCES.tenGods, SAJU_SOURCES.luck]
  for (const quote of quotes) {
    assert.ok(byChapter[quote.chapter], quote.chapter)
    assert.ok(byChapter[quote.chapter].includes(quote.text), `${quote.chapter}: ${quote.text}`)
    assert.ok(SAJU_SOURCES.pages[quote.chapter].url.startsWith('https://zh.wikisource.org/'), quote.chapter)
    assert.ok(quote.reading && quote.meaning)
  }
  // 일간 구절은 각 천간 시구의 첫 두 구절
  const stems = '甲乙丙丁戊己庚辛壬癸'
  for (let i = 0; i < 10; i++) assert.ok(SAJU_SOURCES.dayMaster[i].text.startsWith(stems[i]))
})

test('사주 풀이 글이 빠짐없고 금지어가 없다', () => {
  for (let i = 0; i < 10; i++) for (const field of ['image', 'text', 'good', 'watch']) assert.ok(SAJU_TEXTS.dayMaster[i][field], `${i}.${field}`)
  for (const key of ['wood', 'fire', 'earth', 'metal', 'water']) {
    for (const level of ['none', 'few', 'fit', 'many']) assert.ok(SAJU_TEXTS.elements[key][level], `${key}.${level}`)
    assert.ok(SAJU_TEXTS.titleModifiers[key])
  }
  for (const key of ['self', 'output', 'wealth', 'officer', 'resource']) for (const level of ['none', 'fit', 'many']) assert.ok(SAJU_TEXTS.tenGodGroups[key][level])
  for (const key of Object.keys(TEN_GODS)) assert.ok(SAJU_TEXTS.daeun[key] && SAJU_TEXTS.seun[key], key)
  // 독음(병화 등)은 한자의 소리라 검사에서 뺀다.
  const meanings = [...Object.values(SAJU_SOURCES.dayMaster), SAJU_SOURCES.elements, SAJU_SOURCES.strength, SAJU_SOURCES.tenGods, SAJU_SOURCES.luck].map(q => q.meaning)
  for (const text of [...strings(SAJU_TEXTS), ...meanings]) for (const word of BANNED) assert.ok(!text.includes(word), `"${word}" in ${text}`)
})

test('어느 사주든 풀이가 나오고, 사람마다 칭호와 풀이가 달라진다', () => {
  const titles = new Set()
  const fingerprints = new Set()
  for (let i = 0; i < 400; i++) {
    const year = 1930 + (i * 37) % 90, month = 1 + (i * 7) % 12, day = 1 + (i * 11) % 28
    const result = computeSaju({ calendar: 'solar', year, month, day, hour: i % 3 ? (i * 5) % 24 : null, minute: 0, gender: i % 2 ? 'male' : 'female' }, {}, { targetYear: 2026 })
    const reading = sajuReading(result)
    titles.add(reading.title.text)
    fingerprints.add([reading.title.text, ...reading.elements.map(e => e.level), ...reading.tenGods.map(g => g.level), reading.daeun?.god.key].join())
    assert.equal(reading.elements.length, 5)
    assert.ok(reading.dayMaster.quote.text)
    assert.ok(lockedSections(reading).every(section => section.count >= 0))
  }
  assert.ok(titles.size >= 30, `칭호 ${titles.size}가지`)
  assert.ok(fingerprints.size >= 300, `조합 ${fingerprints.size}가지`)
})

test('오행 단계와 칭호 규칙', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 6].map(elementLevel), ['none', 'few', 'fit', 'fit', 'many', 'many'])
  const result = computeSaju({ calendar: 'solar', year: 1988, month: 8, day: 18, hour: 9, minute: 30, gender: 'female' }, {}, { targetYear: 2026 })
  // 시 庚辰 · 일 乙巳 · 월 庚申 · 연 戊辰: 일간 乙(목). 토 3·금 3 동률이고 일간 오행이 아니니 목화토금수 순서로 토
  assert.equal(sajuTitle(result).element, 'earth')
  assert.equal(sajuTitle(result).text, '흙내음이 밴 을목')
})
