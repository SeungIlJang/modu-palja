<script setup>
const BASE = import.meta.env.BASE_URL
import { computed, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { normalizeDate } from '../calendar/saju.js'
import { REGIONS } from '../calendar/solarTime.js'
import { copyInput, displayName, emptyInput, showInput, store } from '../stores/people.js'
import { dateLabel, daysInMonth, leapMonthFor, timeLabel } from '../utils/birthInput.js'
import { MAX_TOPICS, TOPICS, toggleTopic, topicsOf } from '../saju/topics.js'
import HanjaText from '../components/HanjaText.vue'
import DailyCard from '../components/DailyCard.vue'
import { computeDaily } from '../daily/daily.js'
import { currentResult } from '../services/sajuResult.js'

const router = useRouter()
// The form edits its own copy; the result changes only when the form is sent.
const form = reactive(withTopics({ ...emptyInput(), ...(store.current ? copyInput(store.current.input) : {}) }))
// 예전에 저장한 입력(topic 하나)도 목록으로 바꿔 읽는다.
function withTopics(input) {
  const { topic, ...rest } = input
  return { ...rest, topics: topicsOf(input) }
}
const pickTopic = key => { form.topics = toggleTopic(form.topics, key) }
const error = ref('')
const knowsTime = computed({
  get: () => form.hour !== null,
  set: value => { form.hour = value ? (form.hour ?? 12) : null }
})
const days = computed(() => daysInMonth(form))
const leapMonth = computed(() => form.calendar === 'lunar' ? leapMonthFor(form.year) : 0)
const canBeLeap = computed(() => leapMonth.value > 0 && Number(form.month) === leapMonth.value)
watch(canBeLeap, value => { if (!value) form.leap = false })
watch(days, value => { if (Number(form.day) > value) form.day = String(value) })

const hours = Array.from({ length: 24 }, (_, h) => ({ value: h, label: `${h < 12 ? '오전' : '오후'} ${h % 12 === 0 ? 12 : h % 12}시` }))
const minutes = Array.from({ length: 60 }, (_, m) => m)
// 오늘의 운세: 지금 보는 사람이 있으면 첫 화면 맨 위에 한 장(무료).
const daily = computed(() => currentResult.value && !currentResult.value.error ? computeDaily(currentResult.value, new Date()) : null)
const last = computed(() => store.current && { name: displayName(store.current.input), date: dateLabel(store.current.input) })

function submit() {
  const date = normalizeDate(form)
  if (date.error) return (error.value = date.error)
  if (form.gender !== 'female' && form.gender !== 'male') return (error.value = '성별을 골라 주세요. 대운이 흐르는 방향을 정할 때 써요.')
  error.value = ''
  showInput({ ...form, nickname: form.nickname.trim() })
  router.push('/result')
}
function startOver() {
  Object.assign(form, emptyInput())
  error.value = ''
}
</script>

<template>
  <div class="page home-page">
    <section class="hero">
      <!-- 앱 이름은 위쪽 머리글에 이미 있으니, 여기서는 한 줄 문구로 짧게 연다. -->
      <h1>오래된 이야기를 <em>오늘의 말로</em></h1>
      <p>태어난 날을 넣으면 사주 여덟 글자와 한 해의 흐름을 펼쳐 드려요.</p>
      <img class="hero-art" :src="`${BASE}assets/book-pattern.svg`" alt="">
    </section>

    <DailyCard v-if="daily" :daily="daily" :label="`${last.name}의 오늘`" link />

    <router-link v-if="last" class="entry-card" to="/result">
      <span class="entry-icon" aria-hidden="true"><HanjaText text="命" reading="명" /></span>
      <span><b>{{ last.name }}의 팔자 다시 보기</b><small>{{ last.date }}</small></span>
      <span aria-hidden="true">→</span>
    </router-link>

    <form class="card form-card" novalidate @submit.prevent="submit">
      <div class="section-head">
        <h2>태어난 날을 알려 주세요</h2>
        <button v-if="last" type="button" class="text-button" @click="startOver">새로 쓰기</button>
      </div>

      <fieldset>
        <legend>달력</legend>
        <div class="segmented">
          <label><input v-model="form.calendar" type="radio" value="solar"><span>양력</span></label>
          <label><input v-model="form.calendar" type="radio" value="lunar"><span>음력</span></label>
        </div>
      </fieldset>

      <fieldset>
        <legend>생년월일</legend>
        <div class="date-grid">
          <label>년<input v-model="form.year" type="number" inputmode="numeric" min="1900" max="2100" placeholder="예: 1965" autocomplete="off"></label>
          <label>월
            <select v-model="form.month">
              <option value="" disabled>월</option>
              <option v-for="n in 12" :key="n" :value="String(n)">{{ n }}월</option>
            </select>
          </label>
          <label>일
            <select v-model="form.day">
              <option value="" disabled>일</option>
              <option v-for="n in days" :key="n" :value="String(n)">{{ n }}일</option>
            </select>
          </label>
        </div>
        <label v-if="canBeLeap" class="check-row"><input v-model="form.leap" type="checkbox">윤{{ leapMonth }}월이에요</label>
        <p v-else-if="form.calendar === 'lunar' && leapMonth" class="hint">{{ form.year }}년에는 윤{{ leapMonth }}월이 있어요. 윤달생이면 {{ leapMonth }}월을 고르세요.</p>
      </fieldset>

      <fieldset>
        <legend>태어난 시각</legend>
        <div class="segmented">
          <label><input v-model="knowsTime" type="radio" :value="true"><span>알아요</span></label>
          <label><input v-model="knowsTime" type="radio" :value="false"><span>몰라요</span></label>
        </div>
        <template v-if="knowsTime">
          <div class="time-grid">
            <label>시<select v-model.number="form.hour"><option v-for="h in hours" :key="h.value" :value="h.value">{{ h.label }}</option></select></label>
            <label>분<select v-model.number="form.minute"><option v-for="m in minutes" :key="m" :value="m">{{ m }}분</option></select></label>
          </div>
          <p class="hint">{{ timeLabel(form.hour, form.minute) }}</p>
          <label class="field-label">태어난 곳 <small>시각 보정용</small>
            <select v-model="form.region"><option v-for="region in REGIONS" :key="region.key" :value="region.key">{{ region.name }}</option></select>
          </label>
        </template>
        <p v-else class="hint">시각을 모르면 시주(태어난 시의 두 글자) 없이 여섯 글자로 풀어요.</p>
      </fieldset>

      <fieldset>
        <legend>성별</legend>
        <div class="segmented">
          <label><input v-model="form.gender" type="radio" value="female"><span>여성</span></label>
          <label><input v-model="form.gender" type="radio" value="male"><span>남성</span></label>
        </div>
        <p class="hint">대운(10년 단위 흐름)이 흐르는 방향을 정할 때만 써요.</p>
      </fieldset>

      <fieldset id="topic">
        <legend>가장 알고 싶은 것 <small class="legend-note">선택 · {{ MAX_TOPICS }}개까지</small></legend>
        <div class="topic-pick" role="group" :aria-label="`가장 알고 싶은 것, ${MAX_TOPICS}개까지`">
          <button v-for="topic in TOPICS" :key="topic.key" type="button" role="checkbox" :aria-checked="form.topics.includes(topic.key)" :class="{ active: form.topics.includes(topic.key) }" @click="pickTopic(topic.key)">{{ topic.label }}</button>
        </div>
        <p class="hint">{{ MAX_TOPICS }}개까지 고를 수 있어요({{ form.topics.length }}/{{ MAX_TOPICS }}). 고르면 결과 화면 맨 위에 그해 풀이를 먼저 보여 드려요. 다시 누르면 빠지고, 다 찬 뒤 새로 누르면 먼저 고른 것이 빠져요.</p>
      </fieldset>

      <label class="field-label">별명 <small>선택 · 화면에만 보여요</small>
        <input v-model="form.nickname" maxlength="12" placeholder="예: 우리 엄마" autocomplete="off">
      </label>

      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="button primary" type="submit">내 팔자 보기 <span aria-hidden="true">→</span></button>
    </form>

    <p class="footnote">입력한 생년월일은 이 기기에만 저장되고 밖으로 보내지 않아요. 재미로 보는 운세이며 과학적 근거가 있는 예측이 아니에요.</p>
  </div>
</template>
