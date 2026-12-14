<script setup>
import { fortuneYear } from '../services/sajuResult.js'
import { fortuneYears, yearName } from '../utils/fortuneYear.js'

// 볼 해를 고르는 버튼. 한 번 고르면 사주·토정비결·공유가 모두 그 해를 따른다.
const years = fortuneYears()
</script>

<template>
  <div class="segmented year-pick" role="radiogroup" aria-label="볼 해">
    <button v-for="y in years" :key="y" type="button" role="radio" :aria-checked="y === fortuneYear" :class="{ active: y === fortuneYear }" @click="fortuneYear = y">
      {{ yearName(y) }} {{ y }}
    </button>
  </div>
</template>
