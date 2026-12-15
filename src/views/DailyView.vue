<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import DailyCard from '../components/DailyCard.vue'
import RewardGate from '../components/RewardGate.vue'
import { addDays, computeDaily } from '../daily/daily.js'
import { topicsOf } from '../saju/topics.js'
import { currentResult } from '../services/sajuResult.js'
import { store } from '../stores/people.js'
import { personKey } from '../stores/unlock.js'

// 오늘의 운세 자세히. 오늘과 내일을 고를 수 있고, 자세한 풀이는 그날 하루 한 번 열면 된다.
const route = useRoute()
const offset = ref(route.query.day === 'tomorrow' ? 1 : 0)
const now = new Date()
const result = currentResult
const daily = computed(() => result.value && !result.value.error ? computeDaily(result.value, addDays(now, offset.value), topicsOf(store.current?.input)) : null)
// 사람과 날짜마다 따로 연다(내일 것을 미리 열어 두면 내일은 바로 열려 있다).
const subject = computed(() => daily.value && { calendar: 'daily', year: `${personKey(store.current.input)}|${daily.value.date}` })
const sections = computed(() => daily.value ? [
  { label: '오늘의 흐름', count: 1 },
  { label: '관심사별 한마디', count: daily.value.topics.length },
  { label: '하면 좋은 일 · 삼갈 일', count: 2 },
  { label: '곁에 두면 좋은 색과 방향', count: 1 }
].filter(item => item.count) : [])
const word = computed(() => offset.value ? '내일' : '오늘')
</script>

<template>
  <div class="page daily-page">
    <div class="page-heading">
      <router-link class="back" to="/">← 처음으로</router-link>
      <span class="eyebrow">{{ result?.name }}의 하루</span>
      <h1>{{ word }}의 운세</h1>
    </div>
    <div class="segmented year-pick" role="radiogroup" aria-label="볼 날">
      <button v-for="[value, label] in [[0, '오늘'], [1, '내일 미리 보기']]" :key="value" type="button" role="radio" :aria-checked="offset === value" :class="{ active: offset === value }" @click="offset = value">{{ label }}</button>
    </div>

    <template v-if="daily">
      <DailyCard :daily="daily" :label="`${word}의 운세`" />

      <RewardGate :key="daily.date" :sections="sections" :subject="subject" note="이 날의 풀이는 한 번 열면 그날 내내 열려 있어요.">
        <section class="card">
          <span class="eyebrow">{{ word }}의 흐름</span>
          <p>{{ daily.flow }}</p>
        </section>
        <section v-if="daily.topics.length" class="card">
          <span class="eyebrow">관심사별 한마디</span>
          <p v-for="item in daily.topics" :key="item.key"><b>{{ item.label }}</b> · {{ item.text }}</p>
        </section>
        <section v-else class="card">
          <span class="eyebrow">관심사별 한마디</span>
          <p>처음 화면에서 "가장 알고 싶은 것"을 고르면 관심사별 한마디가 함께 나와요.</p>
          <router-link class="text-link" :to="{ path: '/', hash: '#topic' }">관심사 고르러 가기 →</router-link>
        </section>
        <section class="card">
          <span class="eyebrow">하면 좋은 일 · 삼갈 일</span>
          <p><b>하면 좋은 일</b> · {{ daily.doThis }}</p>
          <p><b>삼갈 일</b> · {{ daily.avoid }}</p>
        </section>
        <section class="card">
          <span class="eyebrow">곁에 두면 좋은 색과 방향</span>
          <p><b>{{ daily.helper.color }}</b> · <b>{{ daily.helper.direction }}</b></p>
          <p class="hint">{{ word }}은 {{ daily.helper.reading }}({{ daily.helper.hanja }})의 기운이 나를 받쳐 줘요. 옷이나 소품의 색, 산책 방향으로 가볍게 즐겨 보세요.</p>
        </section>
      </RewardGate>

      <details class="card calc-info">
        <summary>오늘의 운세는 이렇게 봤어요</summary>
        <ul>
          <li>{{ daily.date }} 일진: {{ daily.pillar.name }}({{ daily.pillar.reading }})</li>
          <li>일진의 천간이 내 일간에게 {{ daily.god.reading }}({{ daily.god.hanja }})에 해당해서 그날의 주제로 삼았어요.</li>
          <li>일진의 지지와 내 태어난 날의 지지: {{ { combo: '합', plain: '크게 엮이지 않음', wonjin: '원진', clash: '충' }[daily.rel] }}</li>
          <li>막대는 이 관계에 식신·정재·정관·정인(사길신)이면 반 칸 더하고, 상관·겁재·편관·편인(사흉신)이면 반 칸 빼서 정했어요(앱 규칙). 색과 방향은 오행의 전통 대응을 따랐어요.</li>
          <li>날짜는 이 기기의 자정에 바뀌어요.</li>
        </ul>
      </details>
    </template>
    <p class="footnote">재미로 보는 운세이며 과학적 근거가 있는 예측이 아니에요. 풀이 글은 이 앱이 새로 썼어요.</p>
  </div>
</template>
