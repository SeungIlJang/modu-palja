<script setup>
import { computed } from 'vue'
import { ELEMENTS } from '../calendar/ganzhi.js'
import PillarBoard from '../components/PillarBoard.vue'
import { currentResult } from '../services/sajuResult.js'
import { saveCurrent, store } from '../stores/people.js'

const result = currentResult
const saved = computed(() => Boolean(store.current?.savedId))
const day = computed(() => result.value?.pillars[1])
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
      <h2>{{ day.name }}일에 태어난 {{ result.dayMaster.reading }}{{ ELEMENTS[day.stem.element].reading }} · {{ result.dayMaster.meaning }}</h2>
      <PillarBoard :pillars="result.pillars" />
      <ul v-if="result.notes.length" class="note-list">
        <li v-for="note in result.notes" :key="note">{{ note }}</li>
      </ul>
    </section>

    <section class="card year-summary">
      <span class="eyebrow">올해의 한 줄 · {{ result.seun.year }}년</span>
      <h2>{{ result.seun.name }}({{ result.seun.reading }})년은 나에게 {{ result.seun.stem.tenGod.reading }}({{ result.seun.stem.tenGod.hanja }})의 해예요.</h2>
      <p class="hint">{{ result.seun.stem.tenGod.reading }}: {{ result.seun.stem.tenGod.meaning }}. 해의 기운은 그해 입춘부터 바뀌어요.</p>
    </section>

    <div class="entry-list">
      <router-link class="entry-card" to="/saju">
        <span class="entry-icon" aria-hidden="true">木</span>
        <span><b>사주 자세히</b><small>오행 분포 · 십성 · 대운 · 올해 운</small></span>
        <span aria-hidden="true">→</span>
      </router-link>
      <div class="entry-card disabled" aria-disabled="true">
        <span class="entry-icon" aria-hidden="true">卦</span>
        <span><b>토정비결</b><small>올해의 괘와 열두 달 운세 · 준비 중</small></span>
        <span aria-hidden="true"></span>
      </div>
    </div>

    <div class="action-row">
      <button class="button secondary" type="button" :disabled="saved" @click="saveCurrent">{{ saved ? '저장했어요 ✓' : '이 사람 저장하기' }}</button>
      <router-link class="button secondary" to="/">다른 날짜 보기</router-link>
    </div>

    <details class="card calc-info">
      <summary>어떻게 계산했나요?</summary>
      <ul><li v-for="line in result.summary" :key="line">{{ line }}</li></ul>
      <router-link class="text-link" to="/settings">계산 옵션 바꾸기 →</router-link>
    </details>
    <p class="footnote">재미로 보는 운세이며 과학적 근거가 있는 예측이 아니에요. 중요한 결정은 스스로 내려 주세요.</p>
  </div>
</template>
