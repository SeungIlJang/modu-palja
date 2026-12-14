<script setup>
import { computed, ref } from 'vue'
import { STEMS, BRANCHES } from '../calendar/ganzhi.js'
import { currentResult, thisYear } from '../services/sajuResult.js'
import { tojeongFor } from '../services/tojeongResult.js'
import { QUOTE_SOURCE } from '../tojeong/reading.js'
import RewardGate from '../components/RewardGate.vue'

const year = ref(thisYear())
const years = computed(() => [thisYear() - 1, thisYear(), thisYear() + 1])
const data = computed(() => tojeongFor(currentResult.value, year.value))
const reading = computed(() => data.value?.reading)
const gwae = computed(() => data.value?.gwae)
const pillar = p => `${STEMS[p.stem].hanja}${BRANCHES[p.branch].hanja}(${STEMS[p.stem].reading}${BRANCHES[p.branch].reading})`
const sections = computed(() => reading.value ? [{ label: `${year.value}년 총운과 나에게 맞춘 한마디`, count: 1 }, { label: '열두 달 풀이', count: 12 }] : [])
const seasons = ['봄', '봄', '봄', '여름', '여름', '여름', '가을', '가을', '가을', '겨울', '겨울', '겨울']
</script>

<template>
  <div class="page tojeong-page">
    <div class="page-heading">
      <span class="eyebrow">{{ currentResult?.name }}의 토정비결</span>
      <h1>{{ year }}년 한 해의 괘</h1>
    </div>

    <div class="segmented year-pick" role="radiogroup" aria-label="볼 해">
      <button v-for="y in years" :key="y" type="button" role="radio" :aria-checked="y === year" :class="{ active: y === year }" @click="year = y">
        {{ y === thisYear() ? '올해' : y < thisYear() ? '작년' : '내년' }} {{ y }}
      </button>
    </div>

    <p v-if="data?.error" class="card state-card" role="alert">{{ data.error }}</p>
    <template v-else-if="reading">
      <section class="card gwae-card">
        <div class="section-head">
          <span class="eyebrow">{{ reading.code }}괘 · {{ reading.toneLabel }}</span>
          <span class="seal" aria-hidden="true">卦</span>
        </div>
        <h2>{{ reading.title }}</h2>
        <div class="tone-meter" :aria-label="`운의 세기 5칸 중 ${reading.tone}칸`">
          <span v-for="n in 5" :key="n" :class="{ on: n <= reading.tone }" aria-hidden="true"></span>
        </div>

        <blockquote v-if="reading.quote" class="quote">
          <p class="quote-hanja" lang="zh-Hant">{{ reading.quote.text }}</p>
          <p class="quote-reading">{{ reading.quote.reading }}</p>
          <p>{{ reading.quote.meaning }}</p>
          <footer>{{ reading.basis }} · <a :href="reading.quote.url" target="_blank" rel="noopener">{{ QUOTE_SOURCE.title }}</a></footer>
        </blockquote>
        <p v-else class="basis-note">{{ reading.basis }}</p>

      </section>

      <RewardGate :sections="sections">
        <section class="card">
          <span class="eyebrow">{{ year }}년 총운</span>
          <p class="summary">{{ reading.summary }}</p>
          <ul class="personal">
            <li v-for="line in reading.personal" :key="line">{{ line }}</li>
          </ul>
          <p class="advice"><b>한마디</b> {{ reading.advice }}</p>
        </section>

        <section class="card">
          <span class="eyebrow">열두 달 (음력)</span>
          <ol class="month-list">
            <li v-for="m in reading.months" :key="m.month" :class="{ birth: m.birthMonth }">
              <span class="month-name">{{ m.month }}월<small>{{ seasons[m.month - 1] }}</small></span>
              <span>{{ m.text }}<em v-if="m.birthMonth" class="birth-tag">생일이 든 달</em></span>
            </li>
          </ol>
        </section>
      </RewardGate>

      <details class="card calc-info">
        <summary>괘는 이렇게 지었어요</summary>
        <ul>
          <li>음력 생일: {{ data.birth.year }}년 {{ data.birth.leap ? '윤' : '' }}{{ data.birth.month }}월 {{ data.birth.day }}일</li>
          <li>상괘 {{ gwae.upper }}: (세는 나이 {{ gwae.steps.upper.age }} + {{ year }}년 {{ pillar(gwae.steps.upper.pillar) }} 태세수 {{ gwae.steps.upper.number }}) ÷ 8의 나머지</li>
          <li>중괘 {{ gwae.middle }}: (올해 음력 {{ data.birth.month }}월 날수 {{ gwae.steps.middle.days }} + 월건 {{ pillar(gwae.steps.middle.pillar) }} 월건수 {{ gwae.steps.middle.number }}) ÷ 6의 나머지</li>
          <li>하괘 {{ gwae.lower }}: (생일 {{ gwae.steps.lower.day }} + 올해 생일 일진 {{ pillar(gwae.steps.lower.pillar) }} 일진수 {{ gwae.steps.lower.number }}) ÷ 3의 나머지</li>
          <li>나머지가 0이면 8·6·3으로 봐요.</li>
          <li v-for="note in gwae.notes" :key="note">{{ note }}</li>
          <li>괘 상징: 상괘 {{ reading.symbols.upper.hanja }}({{ reading.symbols.upper.reading }}, {{ reading.symbols.upper.image }}) · 중괘 {{ reading.symbols.middle.name }} · 하괘 {{ reading.symbols.lower.hanja }}({{ reading.symbols.lower.name }})</li>
        </ul>
      </details>
    </template>
    <p class="footnote">재미로 보는 운세이며 과학적 근거가 있는 예측이 아니에요. 풀이 글은 이 앱이 새로 썼고, 원문은 저작권이 끝난 옛 필사본에서 옮겼어요.</p>
  </div>
</template>
