<script setup>
import { computed, onMounted, ref } from 'vue'
import { rewardGate } from '../services/rewardGate.js'
import { isUnlocked, markUnlocked } from '../stores/unlock.js'
import { store } from '../stores/people.js'
import { openLabel, teaser } from '../utils/readingTeaser.js'

// 잠긴 풀이를 여는 카드. 앱에서는 보상형 광고를 본 뒤 열리고, 웹이나 광고가 없을 때는 바로 열린다.
// 광고를 불러오지 못하면 그냥 연다. 한 번 연 사람은 이후 광고 없이 열려 있다.
// subject: 무엇을 열었는지 기억할 대상(기본은 지금 보는 사람). 궁합은 두 사람 조합을 넘긴다.
const props = defineProps({
  sections: { type: Array, required: true },
  subject: { type: Object, default: null },
  note: { type: String, default: '한 번 열면 이 사람의 풀이는 다음에도 바로 열려요.' }
})
const target = () => props.subject ?? store.current?.input
const summary = computed(() => teaser(props.sections))
const open = computed(() => isUnlocked(target()))
const hasAds = ref(false)
const adReady = ref(false)
const busy = ref(false)
const message = ref('')

onMounted(async () => {
  if (open.value) return
  hasAds.value = await rewardGate.hasAds()
  if (hasAds.value) adReady.value = await rewardGate.prepare()
})

async function unlock() {
  busy.value = true
  message.value = ''
  try {
    if (await rewardGate.unlock(adReady.value)) markUnlocked(target())
    else message.value = '광고를 끝까지 보면 풀이가 열려요. 다시 시도할 수 있어요.'
  } finally {
    busy.value = false
    // 같은 광고는 한 번만 보여 줄 수 있어 다음 시도를 위해 새로 불러 둔다.
    if (!open.value && hasAds.value) adReady.value = await rewardGate.prepare()
  }
}
</script>

<template>
  <slot v-if="open" />
  <section v-else class="card reward-gate">
    <span class="eyebrow">아직 접혀 있는 풀이</span>
    <h2>풀이 {{ summary.total }}가지가 남았어요</h2>
    <ul class="gate-list">
      <li v-for="row in summary.rows" :key="row.label"><span>{{ row.label }}</span><b>{{ row.count }}</b></li>
    </ul>
    <button class="button primary" type="button" :disabled="busy" @click="unlock">
      {{ busy ? '여는 중…' : openLabel({ total: summary.total, hasAds, unlocked: false }) }}
    </button>
    <p v-if="message" class="hint" role="status">{{ message }}</p>
    <p class="hint">{{ note }}</p>
  </section>
</template>
