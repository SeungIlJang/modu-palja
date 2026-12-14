<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ELEMENTS } from '../calendar/ganzhi.js'
import ElementBars from '../components/ElementBars.vue'
import HanjaText from '../components/HanjaText.vue'
import { decodeShare } from '../services/shareCode.js'

// 친구가 보낸 링크로 들어온 화면. 링크에 든 것(일간·오행 개수·해)만 보여 준다.
const route = useRoute()
const shared = computed(() => decodeShare(route.params.code))
</script>

<template>
  <div class="page">
    <div class="page-heading">
      <span class="eyebrow">친구의 팔자</span>
      <h1>{{ shared ? shared.title.text : '링크를 열 수 없어요' }}</h1>
    </div>
    <template v-if="shared">
      <section class="card">
        <h2 class="has-ruby">일간 <HanjaText :text="shared.dayMaster.hanja" :reading="shared.dayMaster.reading" /> · {{ shared.image }}</h2>
        <ElementBars :elements="shared.elements" :total="shared.total" />
        <p>{{ shared.seun.year }}년은 이 친구에게 {{ shared.seun.god.reading }}({{ shared.seun.god.hanja }})의 해예요.</p>
      </section>
    </template>
    <p v-else class="card state-card">링크가 잘렸거나 다른 버전에서 만든 링크예요.</p>
    <router-link class="button primary" to="/">내 팔자도 보기</router-link>
    <p class="footnote">재미로 보는 운세이며 과학적 근거가 있는 예측이 아니에요.</p>
  </div>
</template>
