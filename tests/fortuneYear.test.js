import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultFortuneYear, fortuneYears, sayYear, yearName } from '../src/utils/fortuneYear.js'
import { computeTojeong } from '../src/tojeong/gwae.js'
import { READINGS, tojeongReading } from '../src/tojeong/reading.js'

const at = (y, m, d = 15) => new Date(y, m - 1, d)

test('the default year is this year until November and the coming year from December', () => {
  assert.equal(defaultFortuneYear(at(2026, 11, 30)), 2026)
  assert.equal(defaultFortuneYear(at(2026, 12, 1)), 2027)
  assert.equal(defaultFortuneYear(at(2027, 1, 1)), 2027)
  assert.deepEqual(fortuneYears(at(2026, 12)), [2026, 2027])
})

test('the coming year in December and the current year in January are called 신년', () => {
  assert.equal(yearName(2026, at(2026, 6)), '올해')
  assert.equal(yearName(2027, at(2026, 6)), '내년')
  assert.equal(yearName(2026, at(2026, 12)), '올해')
  assert.equal(yearName(2027, at(2026, 12)), '신년')
  assert.equal(yearName(2027, at(2027, 1)), '신년')
  assert.equal(yearName(2028, at(2027, 1)), '내년')
})

test('올해 in a sentence becomes the viewed year with the right particle, only for another year', () => {
  const now = at(2026, 12)
  assert.equal(sayYear('올해는 좋아요. 올해의 빛, 올해만큼은, 올해 안에', 2027, now), '2027년은 좋아요. 2027년의 빛, 2027년만큼은, 2027년 안에')
  assert.equal(sayYear('올해는 좋아요.', 2026, now), '올해는 좋아요.')
})

test('no 토정비결 text says 올해 when another year is viewed', () => {
  const now = at(2026, 12)
  const gwae = computeTojeong({ year: 1960, month: 5, day: 10, leap: false }, 2027)
  for (const code of Object.keys(READINGS)) {
    const reading = tojeongReading({ ...gwae, code, upper: +code[0], middle: +code[1], lower: +code[2] }, { dayElement: 'wood', birthMonth: 5, year: 2027, now })
    const all = [reading.summary, reading.advice, ...reading.personal, ...reading.months.map(m => m.text)].join(' ')
    assert.ok(!all.includes('올해'), `${code}: ${all.match(/.{0,10}올해.{0,10}/)}`)
    assert.ok(!/2027년[는가를]/.test(all), code)
  }
})
