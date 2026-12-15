<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ELEMENTS } from '../calendar/ganzhi.js'
import ElementBars from '../components/ElementBars.vue'
import HanjaText from '../components/HanjaText.vue'
import { decodeCompatShare, decodeShare } from '../services/shareCode.js'

// 친구가 보낸 링크로 들어온 화면. 링크에 든 것만 보여 준다.
// 사주 링크: 일간·오행 개수·해. 궁합 링크: 관계·단계·두 일간(별명은 없다).
const route = useRoute()
const shared = computed(() => decodeShare(route.params.code))
const compat = computed(() => shared.value ? null : decodeCompatShare(route.params.code))
const SIDES = ['첫 번째 사람', '두 번째 사람']
const element = stem => ELEMENTS[stem.element]
</script>

<template>
  <div class="page">
    <template v-if="compat">
      <div class="page-heading">
        <span class="eyebrow">친구가 보낸 궁합</span>
        <h1>{{ compat.relation.label }} 궁합</h1>
      </div>
      <section class="card compat-result">
        <div class="compat-pair">
          <div v-for="(stem, i) in compat.stems" :key="i" class="compat-person">
            <b>{{ SIDES[i] }}</b>
            <span class="compat-stem"><HanjaText :text="stem.hanja + element(stem).hanja" :reading="stem.reading + element(stem).reading" /></span>
            <small>{{ stem.meaning }}</small>
          </div>
        </div>
        <h2>{{ compat.levelName }}</h2>
        <div class="tone-meter" :aria-label="`어울림 5칸 중 ${compat.level}칸`">
          <span v-for="n in 5" :key="n" :class="{ on: n <= compat.level }" aria-hidden="true"></span>
        </div>
        <p>{{ compat.summary }}</p>
        <ul class="plain-list compat-gods">
          <li><b>{{ SIDES[0] }}에게 {{ SIDES[1] }}</b> {{ compat.gods[0].reading }}({{ compat.gods[0].hanja }}) · {{ compat.gods[0].meaning }}</li>
          <li><b>{{ SIDES[1] }}에게 {{ SIDES[0] }}</b> {{ compat.gods[1].reading }}({{ compat.gods[1].hanja }}) · {{ compat.gods[1].meaning }}</li>
        </ul>
      </section>
      <p class="hint">두 사람을 저장하면 우리 사이의 궁합도 볼 수 있어요.</p>
    </template>
    <template v-else>
      <div class="page-heading">
        <span class="eyebrow">친구의 팔자</span>
        <h1>{{ shared ? shared.title.text : '링크를 열 수 없어요' }}</h1>
      </div>
      <section v-if="shared" class="card">
        <h2 class="has-ruby">일간 <HanjaText :text="shared.dayMaster.hanja" :reading="shared.dayMaster.reading" /> · {{ shared.image }}</h2>
        <ElementBars :elements="shared.elements" :total="shared.total" />
        <p>{{ shared.seun.year }}년은 이 친구에게 {{ shared.seun.god.reading }}({{ shared.seun.god.hanja }})의 해예요.</p>
      </section>
      <p v-else class="card state-card">링크가 잘렸거나 다른 버전에서 만든 링크예요.</p>
    </template>
    <router-link class="button primary" to="/">내 팔자도 보기</router-link>
    <p class="footnote">재미로 보는 운세이며 과학적 근거가 있는 예측이 아니에요.</p>
  </div>
</template>
