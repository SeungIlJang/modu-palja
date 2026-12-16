<script setup>
import { computed } from 'vue'
import { STEMS, BRANCHES } from '../calendar/ganzhi.js'
import { currentResult, fortuneYear as year, fortuneYearName } from '../services/sajuResult.js'
import { tojeongFor } from '../services/tojeongResult.js'
import { QUOTE_SOURCE } from '../tojeong/reading.js'
import RewardGate from '../components/RewardGate.vue'
import YearPick from '../components/YearPick.vue'
import HanjaText from '../components/HanjaText.vue'

const data = computed(() => tojeongFor(currentResult.value, year.value))
const reading = computed(() => data.value?.reading)
const gwae = computed(() => data.value?.gwae)
const pillar = p => `${STEMS[p.stem].hanja}${BRANCHES[p.branch].hanja} ${STEMS[p.stem].reading}${BRANCHES[p.branch].reading}`
const sections = computed(() => reading.value ? [{ label: `${year.value}년 총운과 나에게 맞춘 한마디`, count: 1 }, { label: '열두 달 풀이', count: 12 }] : [])
const seasons = ['봄', '봄', '봄', '여름', '여름', '여름', '가을', '가을', '가을', '겨울', '겨울', '겨울']
</script>

<template>
  <div class="page tojeong-page">
    <div class="page-heading">
      <router-link class="back" to="/result">← 결과 홈</router-link>
      <span class="eyebrow">{{ currentResult?.name }}의 토정비결</span>
      <h1>{{ fortuneYearName === '신년' ? '신년 ' : '' }}{{ year }}년 한 해의 괘</h1>
    </div>

    <YearPick />

    <p v-if="data?.error" class="card state-card" role="alert">{{ data.error }}</p>
    <template v-else-if="reading">
      <section class="card gwae-card">
        <div class="section-head">
          <span class="eyebrow">{{ reading.code }}괘 · {{ reading.toneLabel }}</span>
          <span class="seal" aria-hidden="true"><HanjaText text="卦" reading="괘" /></span>
        </div>
        <h2>{{ reading.title }}</h2>
        <div class="tone-meter" :aria-label="`운의 세기 5칸 중 ${reading.tone}칸`">
          <span v-for="n in 5" :key="n" :class="{ on: n <= reading.tone }" aria-hidden="true"></span>
        </div>

        <blockquote v-if="reading.quote" class="quote">
          <p class="quote-hanja"><HanjaText :text="reading.quote.text" :reading="reading.quote.reading" /></p>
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
        <summary>내 괘 번호는 이렇게 나왔어요</summary>
        <p class="hint">토정비결은 세 자리 숫자(괘)로 한 해를 봐요. 자리마다 정해진 셈법이 있어요.</p>
        <ul>
          <li>음력 생일: {{ data.birth.year }}년 {{ data.birth.leap ? '윤' : '' }}{{ data.birth.month }}월 {{ data.birth.day }}일</li>
          <li><b>첫째 자리 {{ gwae.upper }}</b> · 세는 나이 {{ gwae.steps.upper.age }} + {{ year }}년({{ pillar(gwae.steps.upper.pillar) }})의 수 {{ gwae.steps.upper.number }} = {{ gwae.steps.upper.age + gwae.steps.upper.number }}, 8로 나누고 남은 수</li>
          <li><b>둘째 자리 {{ gwae.middle }}</b> · {{ year }}년 음력 {{ data.birth.month }}월의 날수 {{ gwae.steps.middle.days }} + 그달({{ pillar(gwae.steps.middle.pillar) }})의 수 {{ gwae.steps.middle.number }} = {{ gwae.steps.middle.days + gwae.steps.middle.number }}, 6으로 나누고 남은 수</li>
          <li><b>셋째 자리 {{ gwae.lower }}</b> · 생일 {{ gwae.steps.lower.day }} + {{ year }}년 생일날({{ pillar(gwae.steps.lower.pillar) }})의 수 {{ gwae.steps.lower.number }} = {{ gwae.steps.lower.day + gwae.steps.lower.number }}, 3으로 나누고 남은 수</li>
          <li>남은 수가 0이면 나눈 수(8·6·3)를 그대로 써요.</li>
          <li>해·달·날마다 붙는 수는 옛 토정비결 셈법에 전해지는 값이에요.</li>
          <li v-for="note in gwae.notes" :key="note">{{ note }}</li>
          <li>세 자리의 뜻: 첫째 {{ reading.symbols.upper.hanja }}({{ reading.symbols.upper.reading }}) {{ reading.symbols.upper.image }} · 둘째 {{ reading.symbols.middle.name }} · 셋째 {{ reading.symbols.lower.hanja }}({{ reading.symbols.lower.name }})</li>
        </ul>
      </details>
    </template>
    <p class="footnote">재미로 보는 운세이며 과학적 근거가 있는 예측이 아니에요. 풀이 글은 이 앱이 새로 썼고, 원문은 저작권이 끝난 옛 필사본에서 옮겼어요.</p>
  </div>
</template>
