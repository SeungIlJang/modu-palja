import test from 'node:test'
import assert from 'node:assert/strict'
import { dateLabel, daysInMonth, leapMonthFor, timeLabel } from '../src/utils/birthInput.js'

test('the day picker offers the real length of the month', () => {
  assert.equal(daysInMonth({ calendar: 'solar', year: '2024', month: '2' }), 29)
  assert.equal(daysInMonth({ calendar: 'solar', year: '2023', month: '2' }), 28)
  assert.equal(daysInMonth({ calendar: 'solar', year: '', month: '4' }), 31)
  assert.equal(daysInMonth({ calendar: 'lunar', year: '2024', month: '1', leap: false }), 29)
  assert.equal(daysInMonth({ calendar: 'lunar', year: '2023', month: '2', leap: true }), 29)
  assert.equal(daysInMonth({ calendar: 'lunar', year: '1800', month: '1' }), 30)
})

test('윤달 is offered only for the leap month of that year', () => {
  assert.equal(leapMonthFor('2023'), 2)
  assert.equal(leapMonthFor('2024'), 0)
  assert.equal(leapMonthFor(''), 0)
})

test('times are named with the two-hour period they fall in', () => {
  assert.equal(timeLabel(null), '태어난 시각 모름')
  assert.equal(timeLabel(0, 30), '오전 12시 30분 · 자시(23:00~01:00)')
  assert.equal(timeLabel(15, 20), '오후 3시 20분 · 신시(15:00~17:00)')
  assert.equal(timeLabel(23, 0), '오후 11시 · 자시(23:00~01:00)')
  assert.equal(dateLabel({ calendar: 'lunar', year: 2023, month: 2, day: 15, leap: true }), '음력 2023년 윤2월 15일')
})
