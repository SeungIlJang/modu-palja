// What the app remembers, on this device only (localStorage): the birth details being looked at, the people
// saved for later, and the display and calculation settings. Nothing here is ever sent anywhere.
import { reactive, watch } from 'vue'
import { DEFAULT_OPTIONS } from '../calendar/saju.js'
import { DEFAULT_REGION } from '../calendar/solarTime.js'

const KEYS = { current: 'palja.v1.current', people: 'palja.v1.people', settings: 'palja.v1.settings' }

function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return value ?? fallback
  } catch {
    return fallback
  }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage full or blocked: keep working in memory */ }
}

// A person's birth details. hour: null means the time is unknown.
export const emptyInput = () => ({
  calendar: 'solar', leap: false, year: '', month: '', day: '',
  hour: null, minute: 0, gender: '', region: DEFAULT_REGION, nickname: '', topics: []
})

export const DEFAULT_SETTINGS = Object.freeze({
  size: 'normal', theme: 'light', reducedMotion: false,
  dst: DEFAULT_OPTIONS.dst, solarCorrection: true, equationOfTime: DEFAULT_OPTIONS.equationOfTime, zi: DEFAULT_OPTIONS.zi,
  notify: false, notifyHour: 8 // 아침 알림(앱에서만)
})

export const store = reactive({
  current: read(KEYS.current, null),          // { input, savedId } or null before the first result
  people: read(KEYS.people, []),              // [{ id, input }]
  settings: { ...DEFAULT_SETTINGS, ...read(KEYS.settings, {}) }
})

watch(() => store.current, value => write(KEYS.current, value), { deep: true })
watch(() => store.people, value => write(KEYS.people, value), { deep: true })
watch(() => store.settings, value => { write(KEYS.settings, value); applySettings() }, { deep: true })

// randomUUID needs a secure context, which a phone on the LAN dev server is not.
const newId = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

// 같은 사람인지는 생년월일·시각·성별과 별명으로 본다. 태어난 곳이나 가장 알고 싶은 것만 바꾼 건 같은 사람이다.
const IDENTITY = ['calendar', 'leap', 'year', 'month', 'day', 'hour', 'minute', 'gender', 'nickname']
const field = (input, name) => String(input?.[name] ?? '').trim()
export const samePerson = (a, b) => IDENTITY.every(name => field(a, name) === field(b, name))
// A plain copy of birth details. structuredClone cannot copy Vue's reactive proxies.
export const copyInput = input => JSON.parse(JSON.stringify(input))
export const displayName = input => input?.nickname?.trim() || '나'

// The options computeSaju takes, from the settings and the person's birthplace.
export const calculationOptions = (settings, input) => ({
  dst: settings.dst,
  region: settings.solarCorrection ? input.region || DEFAULT_REGION : null,
  equationOfTime: settings.equationOfTime,
  zi: settings.zi
})

export function showInput(input) {
  const saved = store.people.find(person => samePerson(person.input, input))
  // 저장한 사람을 태어난 곳이나 궁금한 것만 바꿔 다시 보면, 저장한 쪽도 새 값으로 고쳐 둔다(같은 사람이 두 번 저장되지 않게).
  if (saved) saved.input = copyInput(input)
  store.current = { input: copyInput(input), savedId: saved?.id ?? null }
}

export function saveCurrent() {
  if (!store.current) return null
  if (store.current.savedId && store.people.some(person => person.id === store.current.savedId)) return store.current.savedId
  const id = newId()
  store.people.push({ id, input: copyInput(store.current.input) })
  store.current.savedId = id
  return id
}

export function showPerson(id) {
  const person = store.people.find(item => item.id === id)
  if (person) store.current = { input: copyInput(person.input), savedId: id }
  return Boolean(person)
}

export function removePerson(id) {
  const index = store.people.findIndex(item => item.id === id)
  if (index >= 0) store.people.splice(index, 1)
  if (store.current?.savedId === id) store.current.savedId = null
}

export function applySettings() {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  const dark = store.settings.theme === 'dark' || (store.settings.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  root.dataset.theme = dark ? 'dark' : 'light'
  root.dataset.size = store.settings.size
  root.dataset.reduceMotion = store.settings.reducedMotion ? 'yes' : 'no'
}
if (typeof window !== 'undefined') {
  applySettings()
  // Follow the device when "기기 설정" is chosen and the device switches.
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applySettings)
}
