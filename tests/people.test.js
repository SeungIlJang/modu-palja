// The saved-people store, with Vue's reactivity as the app uses it (no localStorage here: it keeps working in memory).
import test from 'node:test'
import assert from 'node:assert/strict'
import { calculationOptions, displayName, emptyInput, removePerson, saveCurrent, showInput, showPerson, store } from '../src/stores/people.js'

const input = { ...emptyInput(), year: '1988', month: '8', day: '18', hour: 9, minute: 30, gender: 'female', nickname: '엄마' }

test('a shown result can be saved once, switched to and removed', () => {
  showInput(input)
  assert.equal(store.current.savedId, null)
  const id = saveCurrent()
  assert.equal(store.people.length, 1)
  assert.equal(saveCurrent(), id, 'saving again keeps one copy')
  assert.equal(store.people.length, 1)
  showInput({ ...input, nickname: '' })
  assert.equal(store.current.savedId, null)
  assert.equal(displayName(store.current.input), '나')
  showInput(input)
  assert.equal(store.current.savedId, id, 'the same details are recognised as the saved person')
  assert.ok(showPerson(id))
  store.current.input.nickname = '바뀜'
  assert.equal(store.people[0].input.nickname, '엄마', 'the saved copy is not edited through the current one')
  removePerson(id)
  assert.equal(store.people.length, 0)
  assert.equal(store.current.savedId, null)
})

test('calculation options follow the settings and the birthplace', () => {
  assert.deepEqual(calculationOptions({ dst: true, solarCorrection: true, equationOfTime: false, zi: 'split' }, { region: 'busan' }), { dst: true, region: 'busan', equationOfTime: false, zi: 'split' })
  assert.equal(calculationOptions({ dst: true, solarCorrection: false, equationOfTime: false, zi: 'split' }, { region: 'busan' }).region, null)
})

test('changing only the topics or birthplace of a saved person updates that entry instead of adding another', () => {
  showInput({ ...input, topics: ['money'] })
  const id = saveCurrent()
  showInput({ ...input, topics: ['love', 'move'], region: 'busan' })
  assert.equal(store.current.savedId, id, 'still the saved person')
  assert.equal(saveCurrent(), id)
  assert.equal(store.people.length, 1)
  assert.deepEqual(store.people[0].input.topics, ['love', 'move'], 'the saved entry keeps the latest choice')
  assert.equal(store.people[0].input.region, 'busan')
  showInput({ ...input, nickname: '이모' })
  assert.equal(store.current.savedId, null, 'another nickname is another person')
  showInput({ ...input, hour: 10 })
  assert.equal(store.current.savedId, null, 'another birth time is another person')
  removePerson(id)
})
