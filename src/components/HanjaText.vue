<script setup>
import { computed } from 'vue'
import { hanjaPairs } from '../utils/hanjaPairs.js'

// 한자 위에 한글 읽기를 작게 단다(루비). 한자를 모르는 사람도 바로 읽을 수 있게.
// 한자에만 읽기를 하나씩 짝지어 붙이고, 문장부호와 띄어쓰기는 그대로 둔다.
// 예: text "甲木參天，脫胎要火", reading "갑목참천 탈태요화"
const props = defineProps({ text: { type: String, required: true }, reading: { type: String, required: true } })
const pairs = computed(() => hanjaPairs(props.text, props.reading))
</script>

<template>
  <!-- 글자 사이마다 <wbr>: iOS WebKit은 붙어 있는 <ruby> 사이에서 줄을 바꾸지 않아 긴 구절이 카드 밖으로 넘쳤다. -->
  <span class="hanja-text" role="text" :aria-label="`${text}(${reading})`"><template v-for="([char, sound], i) in pairs" :key="i"><wbr v-if="i > 0"><ruby v-if="sound" aria-hidden="true" lang="zh-Hant">{{ char }}<rt lang="ko">{{ sound }}</rt></ruby><span v-else aria-hidden="true">{{ char }}</span></template></span>
</template>
