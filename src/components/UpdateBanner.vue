<script setup>
import { computed } from 'vue'
import { update } from '../stores/update.js'
import { updateMessage } from '../utils/liveUpdate.js'

// 앱이 스스로 새 버전을 받는 중이라고 알린다. 웹에서는 나오지 않는다. (모두의 인성측정 UpdateBanner)
const message = computed(() => updateMessage(update))
const percent = computed(() => update.status === 'downloading' && Number.isFinite(update.percent) ? Math.max(0, Math.min(100, update.percent)) : null)
</script>

<template>
  <div v-if="message" class="card update-banner" role="status">
    <p>{{ message }}</p>
    <div v-if="update.status !== 'ready'" class="update-track" :class="{ 'update-unknown': percent === null }">
      <span :style="percent === null ? undefined : { width: percent + '%' }"></span>
    </div>
  </div>
</template>

<style scoped>
.update-banner p{margin:0;font-weight:600;text-align:center}
.update-track{height:5px;margin-top:8px;border-radius:3px;background:var(--surface-2);overflow:hidden}
.update-track span{display:block;height:100%;border-radius:3px;background:var(--accent);transition:width .2s linear}
.update-unknown span{width:35%;animation:update-slide 1.2s ease-in-out infinite alternate}
@keyframes update-slide{from{transform:translateX(0)}to{transform:translateX(186%)}}
</style>
