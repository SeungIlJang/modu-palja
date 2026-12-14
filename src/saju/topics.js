// 가장 궁금한 것(재물·직장·연애·이사·공부·인간관계)에 맞춘 그해 풀이.
// 그해 천간이 일간에게 어떤 십성인지(세운 십성)로 글을 고른다. 글은 이 앱이 새로 썼다.
import data from './data/topics.json' with { type: 'json' }

export const TOPICS = data.topics
export const TOPIC_TEXTS = data.texts
export const topicInfo = key => TOPICS.find(topic => topic.key === key) ?? null
export const MAX_TOPICS = 2

// 입력에서 고른 주제 목록. 예전 저장분(topic 하나)도 읽고, 모르는 값과 두 개 넘는 것은 버린다.
export function topicsOf(input) {
  const list = Array.isArray(input?.topics) ? input.topics : input?.topic ? [input.topic] : []
  return [...new Set(list)].filter(key => topicInfo(key)).slice(0, MAX_TOPICS)
}

// 이미 고른 것을 누르면 빼고, 새로 누르면 더한다. 두 개가 찬 뒤 또 누르면 먼저 고른 것이 빠진다.
export function toggleTopic(list, key) {
  if (list.includes(key)) return list.filter(item => item !== key)
  return [...list, key].slice(-MAX_TOPICS)
}

// result: computeSaju 결과. 고른 주제가 없거나 모르는 값이면 null.
export function topicReading(result, key) {
  const topic = topicInfo(key)
  if (!topic || !result?.seun) return null
  const god = result.seun.stem.tenGod
  return { ...topic, year: result.seun.year, god, text: TOPIC_TEXTS[key][god.key] }
}

export const topicReadings = (result, keys) => keys.map(key => topicReading(result, key)).filter(Boolean)
