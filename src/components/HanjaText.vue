<script setup>
import { computed } from 'vue'

// 한자 위에 한글 읽기를 작게 단다(루비). 한자를 모르는 사람도 바로 읽을 수 있게.
// text와 reading은 글자 수가 같아야 한다(예: 甲戌 / 갑술).
const props = defineProps({ text: { type: String, required: true }, reading: { type: String, required: true } })
const pairs = computed(() => [...props.text].map((char, i) => [char, [...props.reading][i] ?? '']))
</script>

<template>
  <span class="hanja-text" role="text" :aria-label="`${text}(${reading})`"><ruby aria-hidden="true" lang="zh-Hant" v-for="([char, sound], i) in pairs" :key="i">{{ char }}<rt lang="ko">{{ sound }}</rt></ruby></span>
</template>
