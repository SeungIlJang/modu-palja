<script setup>
import { computed } from 'vue'
import { ELEMENTS } from '../calendar/ganzhi.js'

const props = defineProps({ elements: { type: Array, required: true }, total: { type: Number, required: true } })
const most = computed(() => {
  const top = Math.max(...props.elements.map(item => item.count))
  return props.elements.filter(item => item.count === top)
})
const missing = computed(() => props.elements.filter(item => item.count === 0))
const name = item => `${ELEMENTS[item.key].reading}(${ELEMENTS[item.key].hanja})`
</script>

<template>
  <div>
    <div v-for="item in elements" :key="item.key" class="element-row">
      <span class="element-name" :class="`element-${item.key}`">{{ name(item) }}<small>{{ ELEMENTS[item.key].meaning }}</small></span>
      <div class="bar-track" role="img" :aria-label="`${name(item)} ${item.count}개`">
        <div class="bar-fill" :class="`fill-${item.key}`" :style="{ width: `${(item.count / total) * 100}%` }"></div>
      </div>
      <strong>{{ item.count }}</strong>
    </div>
    <div class="balance-grid">
      <p><small>가장 많은 기운</small><b>{{ most.map(name).join(' · ') }}</b></p>
      <p><small>없는 기운</small><b>{{ missing.length ? missing.map(name).join(' · ') : '없음 (다섯 기운이 다 있어요)' }}</b></p>
    </div>
    <p class="hint">{{ total }}글자를 한 글자씩 셌어요. 많고 적음은 좋고 나쁨이 아니라 성향의 결을 보는 방법이에요.</p>
  </div>
</template>
