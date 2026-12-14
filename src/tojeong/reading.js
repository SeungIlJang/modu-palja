// 토정비결 괘 번호 → 화면에 보일 풀이. 글은 모두 이 앱이 새로 쓴 것이고(docs/READINGS.md),
// 원문은 필사본에서 판독이 확실한 괘에만 붙는다(data/quotes.json).
import quotes from './data/quotes.json' with { type: 'json' }
import principles from './data/principles.json' with { type: 'json' }
import part12 from './data/readings-12.json' with { type: 'json' }
import part34 from './data/readings-34.json' with { type: 'json' }
import part56 from './data/readings-56.json' with { type: 'json' }
import part78 from './data/readings-78.json' with { type: 'json' }
import { ELEMENTS, generates, controls } from '../calendar/ganzhi.js'
import { sayYear } from '../utils/fortuneYear.js'

export const READINGS = { ...part12, ...part34, ...part56, ...part78 }
export const QUOTE_SOURCE = quotes.source
export const PRINCIPLES = principles

export const TONE_LABELS = { 1: '쉬어 가는 해', 2: '조심하는 해', 3: '고른 해', 4: '좋은 해', 5: '활짝 핀 해' }

// 일간 오행과 상괘 오행의 관계 — 앱 놀이 규칙.
export function elementLine(dayElement, gwaeElement) {
  if (!dayElement || !gwaeElement) return null
  const mine = ELEMENTS[dayElement].reading
  const theirs = ELEMENTS[gwaeElement].reading
  if (dayElement === gwaeElement) return `올해 괘의 기운(${theirs})이 내 일간(${mine})과 같아요. 익숙한 방식이 잘 통하는 해예요.`
  if (generates(gwaeElement, dayElement)) return `올해 괘의 기운(${theirs})이 내 일간(${mine})을 북돋아요. 도움받을 일이 생기기 쉬워요.`
  if (generates(dayElement, gwaeElement)) return `내 일간(${mine})이 올해 괘의 기운(${theirs})을 키워 주는 쪽이에요. 베푼 만큼 돌아오지만 지치지 않게 조절해요.`
  if (controls(gwaeElement, dayElement)) return `올해 괘의 기운(${theirs})이 내 일간(${mine})을 누르는 쪽이에요. 무리한 약속은 줄이는 게 좋아요.`
  return `내 일간(${mine})이 올해 괘의 기운(${theirs})을 다스리는 쪽이에요. 마음먹은 일을 밀고 가기 좋아요.`
}

export function ageLine(age) {
  if (age < 20) return '배우고 익히는 일에 이 해의 기운을 쓰면 좋아요.'
  if (age < 30) return '처음 해 보는 일이 많을 나이라, 작은 시도를 여러 번 해 보는 쪽이 맞아요.'
  if (age < 50) return '맡은 일이 많은 때라, 벌일 일과 줄일 일을 나눠 보면 한결 가벼워요.'
  if (age < 65) return '쌓아 온 경험이 힘이 되는 때라, 아는 사람에게 먼저 손을 내밀어 보세요.'
  return '서두를 일보다 즐길 일을 고르는 해로 삼아 보세요.'
}

// gwae: computeTojeong 결과. person: { dayElement, birthMonth }. year: 보는 해(주면 문장 속 '올해'를 그 해로 바꾼다).
export function tojeongReading(gwae, { dayElement = null, birthMonth = null, year = null, now = new Date() } = {}) {
  const say = line => year ? sayYear(line, year, now) : line
  const text = READINGS[gwae.code]
  if (!text) throw new Error(`풀이가 없는 괘: ${gwae.code}`)
  const quote = quotes.quotes[gwae.code] ?? null
  const upper = principles.upper[gwae.upper]
  const middle = principles.middle[gwae.middle]
  const lower = principles.lower[gwae.lower]
  return {
    code: gwae.code,
    title: text.title,
    tone: text.tone,
    toneLabel: TONE_LABELS[text.tone],
    summary: say(text.summary),
    advice: say(text.advice),
    personal: [elementLine(dayElement, upper.element), ageLine(gwae.age)].filter(Boolean).map(say),
    months: text.months.map((line, i) => ({ month: i + 1, text: say(line), birthMonth: birthMonth === i + 1 })),
    quote: quote && { ...quote, source: quotes.source.title, url: quotes.source.url },
    basis: quote ? `원문 · 필사본 ${quote.page}쪽` : '원문 인용 없이 괘의 원리로 새로 씀',
    symbols: { upper, middle, lower },
  }
}
