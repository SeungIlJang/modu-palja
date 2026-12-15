<script setup>
import HanjaText from './HanjaText.vue'

// 오늘의 운세 한 장(무료): 날짜와 일진, 단계, 그날의 주제 한 줄.
defineProps({
  daily: { type: Object, required: true },
  label: { type: String, default: '오늘의 운세' },
  link: { type: Boolean, default: false }
})
const WEEK = ['일', '월', '화', '수', '목', '금', '토']
const dayLabel = key => { const [y, m, d] = key.split('-').map(Number); return `${m}월 ${d}일 (${WEEK[new Date(y, m - 1, d).getDay()]})` }
</script>

<template>
  <component :is="link ? 'router-link' : 'section'" :to="link ? '/today' : undefined" class="card daily-card" :class="{ 'is-link': link }">
    <div class="section-head">
      <span class="eyebrow">{{ label }} · {{ dayLabel(daily.date) }}</span>
      <span class="daily-pillar"><HanjaText :text="daily.pillar.name" :reading="daily.pillar.reading" />일</span>
    </div>
    <h2>{{ daily.levelName }}</h2>
    <div class="tone-meter" :aria-label="`5칸 중 ${daily.level}칸`">
      <span v-for="n in 5" :key="n" :class="{ on: n <= daily.level }" aria-hidden="true"></span>
    </div>
    <p><b>{{ daily.god.reading }}({{ daily.god.hanja }})의 날</b> · {{ daily.headline }}</p>
    <span v-if="link" class="text-link">자세히 보기 · 내일 미리 보기 →</span>
  </component>
</template>
