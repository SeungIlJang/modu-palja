<script setup>
import { computed } from 'vue'
import { ELEMENTS } from '../calendar/ganzhi.js'
import PillarBoard from '../components/PillarBoard.vue'
import QuoteBlock from '../components/QuoteBlock.vue'
import HanjaText from '../components/HanjaText.vue'
import ShareButton from '../components/ShareButton.vue'
import YearPick from '../components/YearPick.vue'
import { sajuReading } from '../saju/reading.js'
import { topicReadings, topicsOf } from '../saju/topics.js'
import { currentResult, fortuneYearName } from '../services/sajuResult.js'
import { saveCurrent, store } from '../stores/people.js'

const result = currentResult
const saved = computed(() => Boolean(store.current?.savedId))
const day = computed(() => result.value?.pillars[1])
const reading = computed(() => result.value && !result.value.error ? sajuReading(result.value) : null)
const topics = computed(() => result.value && !result.value.error ? topicReadings(result.value, topicsOf(store.current?.input)) : [])
</script>

<template>
  <div v-if="result?.error" class="page">
    <p class="card state-card" role="alert">{{ result.error }}</p>
    <router-link class="button primary" to="/">다시 입력하기</router-link>
  </div>
  <div v-else-if="result" class="page result-page">
    <div class="page-heading">
      <span class="eyebrow">{{ result.name }}의 사주</span>
      <h1>여덟 글자에 담긴 이야기</h1>
    </div>

    <section class="card result-main">
      <div class="section-head">
        <span class="eyebrow">사주팔자</span>
        <span class="seal" aria-hidden="true">팔자</span>
      </div>
      <h2 class="has-ruby"><HanjaText :text="day.name" :reading="day.reading" />일에 태어난 {{ result.dayMaster.reading }}{{ ELEMENTS[day.stem.element].reading }} · {{ result.dayMaster.meaning }}</h2>
      <PillarBoard :pillars="result.pillars" />
      <ul v-if="result.notes.length" class="note-list">
        <li v-for="note in result.notes" :key="note">{{ note }}</li>
      </ul>
    </section>

    <section v-if="topics.length" class="card topic-card">
      <span class="eyebrow">가장 알고 싶은 것 · {{ fortuneYearName }} {{ topics[0].year }}년</span>
      <div v-for="topic in topics" :key="topic.key" class="topic-block">
        <div class="section-head">
          <h2>{{ topic.year }}년 {{ topic.label }}운</h2>
          <span class="seal" aria-hidden="true"><HanjaText :text="topic.icon" :reading="topic.iconReading" /></span>
        </div>
        <p>{{ topic.text }}</p>
      </div>
      <p class="hint">{{ topics[0].year }}년의 천간이 나에게 {{ topics[0].god.reading }}({{ topics[0].god.hanja }}), 곧 {{ topics[0].god.meaning }}의 기운이라 이렇게 풀었어요. 풀이 글은 이 앱이 새로 썼어요.</p>
      <router-link class="text-link" to="/#topic">다른 것 골라 보기 →</router-link>
    </section>

    <section class="card day-reading">
      <span class="eyebrow">나의 칭호 · 무료로 펼쳐 둔 풀이</span>
      <h2>{{ reading.title.text }}</h2>
      <p class="hint">일간 {{ reading.dayMaster.stem.hanja }}({{ reading.dayMaster.stem.reading }}) · {{ reading.dayMaster.image }}</p>
      <QuoteBlock :quote="reading.dayMaster.quote" />
      <p>{{ reading.dayMaster.text }}</p>
      <ul class="plain-list">
        <li><b>잘하는 것</b> {{ reading.dayMaster.good }}</li>
        <li><b>살필 것</b> {{ reading.dayMaster.watch }}</li>
      </ul>
      <p class="hint">칭호는 가장 많은 오행과 일간으로 짓는 이 앱의 놀이 규칙이에요. 풀이 글은 이 앱이 새로 썼어요.</p>
    </section>

    <section class="card year-summary">
      <span class="eyebrow">{{ fortuneYearName }}의 한 줄 · {{ result.seun.year }}년</span>
      <YearPick />
      <h2 class="has-ruby"><HanjaText :text="result.seun.name" :reading="result.seun.reading" />년은 나에게 {{ result.seun.stem.tenGod.reading }}({{ result.seun.stem.tenGod.hanja }})의 해예요.</h2>
      <p class="hint">{{ result.seun.stem.tenGod.reading }}: {{ result.seun.stem.tenGod.meaning }}. 해의 기운은 그해 입춘부터 바뀌어요.</p>
    </section>

    <div class="entry-list">
      <router-link class="entry-card" to="/saju">
        <span class="entry-icon" aria-hidden="true"><HanjaText text="木" reading="목" /></span>
        <span><b>사주 자세히</b><small>오행 분포 · 십성 · 대운 · {{ fortuneYearName }} 운</small></span>
        <span aria-hidden="true">→</span>
      </router-link>
      <router-link class="entry-card" to="/tojeong">
        <span class="entry-icon" aria-hidden="true"><HanjaText text="卦" reading="괘" /></span>
        <span><b>토정비결</b><small>{{ fortuneYearName }}의 괘와 열두 달 운세</small></span>
        <span aria-hidden="true">→</span>
      </router-link>
    </div>

    <div class="action-row">
      <button class="button secondary" type="button" :disabled="saved" @click="saveCurrent">{{ saved ? '저장했어요 ✓' : '이 사람 저장하기' }}</button>
      <router-link class="button secondary" to="/">다른 날짜 보기</router-link>
    </div>
    <ShareButton :result="result" :reading="reading" />

    <details class="card calc-info">
      <summary>어떻게 계산했나요?</summary>
      <ul><li v-for="line in result.summary" :key="line">{{ line }}</li></ul>
      <router-link class="text-link" to="/settings">계산 옵션 바꾸기 →</router-link>
    </details>
    <p class="footnote">재미로 보는 운세이며 과학적 근거가 있는 예측이 아니에요. 중요한 결정은 스스로 내려 주세요.</p>
  </div>
</template>
