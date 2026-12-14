<script setup>
// 고전 원문 한 구절: 한자, 독음, 쉬운 뜻, 출처. 한자만 따로 보여 주지 않는다.
defineProps({ quote: { type: Object, required: true }, label: { type: String, default: '원문' } })
</script>

<template>
  <blockquote class="quote">
    <p class="quote-hanja" lang="zh-Hant">{{ quote.text }}</p>
    <p class="quote-reading">{{ quote.reading }}</p>
    <p>{{ quote.meaning }}</p>
    <footer>{{ label }}<template v-if="quote.chapter"> · 『滴天髓』 {{ quote.chapter }}</template> · <a :href="quote.url" target="_blank" rel="noopener">{{ quote.source }}</a></footer>
  </blockquote>
</template>
