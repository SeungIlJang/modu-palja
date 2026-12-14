import test from 'node:test'
import assert from 'node:assert/strict'
import { READINGS, tojeongReading, elementLine, ageLine } from '../src/tojeong/reading.js'
import { ALL_CODES, computeTojeong } from '../src/tojeong/gwae.js'
import quotes from '../src/tojeong/data/quotes.json' with { type: 'json' }

// 수명·질병·사고·죽음을 점치는 말은 쓰지 않는다.
const BANNED = ['죽', '사망', '단명', '요절', '병', '질환', '암', '수술', '병원', '사고', '다치', '부상', '상처', '객사', '횡사', '초상', '상복', '목숨', '수명', '장례']
// 돈을 쓰라거나 투자·도박을 권하지 않는다.
const MONEY = ['투자', '복권', '로또', '도박', '주식', '코인']

const allText = code => {
  const r = READINGS[code]
  return [r.title, r.summary, r.advice, ...r.months].join('\n')
}

test('144괘 모두 총운과 12달 풀이가 있다', () => {
  assert.equal(Object.keys(READINGS).length, 144)
  for (const code of ALL_CODES) {
    const r = READINGS[code]
    assert.ok(r, code)
    assert.ok(Number.isInteger(r.tone) && r.tone >= 1 && r.tone <= 5, code)
    assert.ok(r.title && r.summary && r.advice, code)
    assert.equal(r.months.length, 12, code)
    for (const line of r.months) assert.ok(typeof line === 'string' && line.length >= 8, code)
  }
})

test('풀이에 수명·질병·사고 예언과 투자 권유가 없다', () => {
  for (const code of ALL_CODES) {
    const text = allText(code)
    for (const word of [...BANNED, ...MONEY]) assert.ok(!text.includes(word), `${code}: "${word}"`)
  }
  // 사람마다 붙는 문장도 검사한다.
  const elements = ['wood', 'fire', 'earth', 'metal', 'water']
  const extra = [...elements.flatMap(a => elements.map(b => elementLine(a, b))), ...[10, 25, 40, 60, 80].map(ageLine)]
  for (const line of extra) for (const word of BANNED) assert.ok(!line.includes(word), line)
})

test('제목은 서로 다르고 총운 첫 문장도 겹치지 않는다', () => {
  const titles = new Set(ALL_CODES.map(c => READINGS[c].title))
  assert.equal(titles.size, 144)
  const firsts = new Set(ALL_CODES.map(c => READINGS[c].summary.split('.')[0]))
  assert.equal(firsts.size, 144)
})

test('원문은 쪽 번호·독음·뜻을 갖추고, 한자 8자 두 구절이다', () => {
  for (const [code, q] of Object.entries(quotes.quotes)) {
    assert.ok(ALL_CODES.includes(code), code)
    assert.match(q.text, /^\p{Script=Han}{4} \p{Script=Han}{4}$/u, code)
    assert.match(q.reading, /^[가-힣]{4} [가-힣]{4}$/, code)
    assert.ok(Number.isInteger(q.page) && q.page >= 3 && q.page <= 26, code)
    // 6괘씩 한 쪽: 괘 순서로 쪽 번호가 맞는지
    assert.equal(q.page, 3 + Math.floor(ALL_CODES.indexOf(code) / 6), code)
    assert.ok(q.meaning, code)
    for (const word of BANNED) assert.ok(!q.meaning.includes(word), code)
  }
})

test('화면용 풀이: 원문 여부 표시, 생일 달 표시, 사람마다 다른 문장', () => {
  const gwae = computeTojeong({ year: 1990, month: 3, day: 15 }, 2026)
  const a = tojeongReading(gwae, { dayElement: 'wood', birthMonth: 3 })
  const b = tojeongReading(gwae, { dayElement: 'metal', birthMonth: 3 })
  assert.equal(a.months.length, 12)
  assert.equal(a.months.filter(m => m.birthMonth).length, 1)
  assert.notDeepEqual(a.personal, b.personal)
  assert.match(a.basis, quotes.quotes[gwae.code] ? /원문/ : /괘의 원리로 새로 씀/)
  const quoted = tojeongReading({ ...gwae, code: '111', upper: 1, middle: 1, lower: 1 })
  assert.equal(quoted.basis, '원문 · 필사본 3쪽')
  assert.equal(quoted.quote.text, '東風解凍 枯木逢春')
})
