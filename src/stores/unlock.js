// 광고로 연 풀이를 기억한다. 한 번 연 사람은 다시 광고 없이 열린다.
// 기기 안(localStorage)에만 두며, 생년월일 대신 그 지문(짧은 해시)만 적는다.
import { reactive } from 'vue'

const KEY = 'palja.v1.unlocked'
const MAX = 200

function read() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(list) ? list.filter(item => typeof item === 'string') : []
  } catch {
    return []
  }
}

export const unlocked = reactive({ keys: read() })

// 같은 생년월일·시·성별이면 같은 지문. 계산 옵션은 넣지 않는다(옵션을 바꿔도 다시 잠기지 않게).
export function personKey(input) {
  const text = ['calendar', 'leap', 'year', 'month', 'day', 'hour', 'minute', 'gender'].map(field => String(input?.[field] ?? '')).join('|')
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619) >>> 0
  return hash.toString(36)
}

export const isUnlocked = input => unlocked.keys.includes(personKey(input))

export function markUnlocked(input) {
  const key = personKey(input)
  if (unlocked.keys.includes(key)) return
  unlocked.keys = [key, ...unlocked.keys].slice(0, MAX)
  try { localStorage.setItem(KEY, JSON.stringify(unlocked.keys)) } catch { /* 저장 못 해도 이번 실행 동안은 열려 있다 */ }
}
