<script setup>
import { computed, ref, watch } from 'vue'
import { computeSaju } from '../calendar/saju.js'
import { ELEMENTS } from '../calendar/ganzhi.js'
import HanjaText from '../components/HanjaText.vue'
import RewardGate from '../components/RewardGate.vue'
import SharePanel from '../components/SharePanel.vue'
import YearPick from '../components/YearPick.vue'
import { RELATIONS, compatFacts, computeCompat, pairSubject } from '../compat/compat.js'
import { calculationOptions, displayName, store } from '../stores/people.js'
import { fortuneYear } from '../services/sajuResult.js'
import { encodeCompatShare } from '../services/shareCode.js'
import { personKey } from '../stores/unlock.js'
import { dateLabel } from '../utils/birthInput.js'

// 저장한 사람 둘을 고르고 관계를 고르면 바로 궁합을 보여 준다. 고른 값은 이 화면을 떠나면 잊는다.
const people = computed(() => store.people.map(person => ({ ...person, name: displayName(person.input) })))
const firstId = () => store.current?.savedId && people.value.some(p => p.id === store.current.savedId) ? store.current.savedId : people.value[0]?.id
const a = ref(firstId())
const b = ref(people.value.find(p => p.id !== a.value)?.id)
// 관계는 미리 골라 두지 않는다. 고르기 전에는 결과를 보이지 않는다(보고 싶지 않은 관계의 결과가 먼저 나오지 않게).
const relation = ref(null)
// 같은 사람을 두 번 고르면 다른 쪽을 바꿔 준다.
watch(a, value => { if (value === b.value) b.value = people.value.find(p => p.id !== value)?.id })
watch(b, value => { if (value === a.value) a.value = people.value.find(p => p.id !== value)?.id })

const sajuOf = id => {
  const person = store.people.find(p => p.id === id)
  if (!person) return null
  const result = computeSaju(person.input, calculationOptions(store.settings, person.input), { targetYear: fortuneYear.value })
  return result.error ? null : { person, result, name: displayName(person.input) }
}
const left = computed(() => sajuOf(a.value))
const right = computed(() => sajuOf(b.value))
const compat = computed(() => relation.value && left.value && right.value && a.value !== b.value ? computeCompat(left.value.result, right.value.result, relation.value, { year: fortuneYear.value }) : null)
const names = computed(() => [left.value?.name, right.value?.name])
const facts = computed(() => compat.value ? compatFacts(compat.value, [left.value.name, right.value.name]) : [])
const subject = computed(() => left.value && right.value ? pairSubject(personKey(left.value.person.input), personKey(right.value.person.input)) : null)
const sections = computed(() => compat.value ? compat.value.sections.map(section => ({ label: section.label, count: section.lines.length })) : [])
const element = result => ELEMENTS[result.dayMaster.element]

// 공유: 링크에는 관계·단계·두 일간만(별명도 빠진다). 문구와 이미지에는 별명이 들어간다. 이름 뒤에 조사를 붙이지 않게 짰다.
const site = __SITE_URL__
const shareUrl = computed(() => compat.value ? `${site}?d=${encodeCompatShare(compat.value)}` : '')
const shareText = computed(() => compat.value ? [`${left.value.name} · ${right.value.name}, ${compat.value.relation.label} 궁합은 "${compat.value.levelName}"래요.`, '우리 둘은 어떤 사이일까? 👇'].join('\n') : '')
const stemLabel = result => `${result.dayMaster.reading}${element(result).reading}(${result.dayMaster.hanja}${element(result).hanja})`
async function makeShareFile() {
  const { compatCardFile } = await import('../utils/shareCard.js')
  return compatCardFile({
    people: [left.value, right.value].map(side => ({ name: side.name, hanja: side.result.dayMaster.hanja, label: stemLabel(side.result) })),
    relation: compat.value.relation.label,
    levelName: compat.value.levelName,
    level: compat.value.level,
    summary: compat.value.summary,
    siteLabel: site.replace(/^https?:\/\//, '').replace(/\/$/, ''),
  })
}
</script>

<template>
  <div class="page compat-page">
    <div class="page-heading">
      <router-link class="back" to="/people">← 저장한 사람</router-link>
      <span class="eyebrow">두 사람의 궁합</span>
      <h1>궁합 보기</h1>
    </div>

    <div v-if="people.length < 2" class="card empty-state">
      <h2>두 사람이 필요해요</h2>
      <p>결과 화면에서 "이 사람 저장하기"로 두 사람 이상을 저장하면 궁합을 볼 수 있어요.</p>
      <router-link class="button primary" to="/">사람 저장하러 가기</router-link>
    </div>

    <template v-else>
      <section class="card compat-pick">
        <label class="field-label">첫 번째 사람
          <select v-model="a"><option v-for="p in people" :key="p.id" :value="p.id">{{ p.name }} · {{ dateLabel(p.input) }}</option></select>
        </label>
        <label class="field-label">두 번째 사람
          <select v-model="b"><option v-for="p in people" :key="p.id" :value="p.id" :disabled="p.id === a">{{ p.name }} · {{ dateLabel(p.input) }}</option></select>
        </label>
        <div class="field-label">볼 해 <YearPick /></div>
        <fieldset>
          <legend>어떤 사이인가요</legend>
          <div class="topic-pick two" role="radiogroup" aria-label="관계">
            <button v-for="item in RELATIONS" :key="item.key" type="button" role="radio" :aria-checked="relation === item.key" :class="{ active: relation === item.key }" @click="relation = item.key">{{ item.label }}</button>
          </div>
        </fieldset>
      </section>

      <p v-if="!relation" class="card state-card" role="status">어떤 사이인지 고르면 궁합이 나와요.</p>

      <template v-if="compat">
        <section class="card compat-result">
          <div class="compat-pair">
            <div v-for="side in [left, right]" :key="side.person.id" class="compat-person">
              <b>{{ side.name }}</b>
              <span class="compat-stem"><HanjaText :text="side.result.dayMaster.hanja + element(side.result).hanja" :reading="side.result.dayMaster.reading + element(side.result).reading" /></span>
              <small>{{ side.result.dayMaster.meaning }}</small>
            </div>
          </div>
          <span class="eyebrow">{{ compat.relation.label }} 궁합</span>
          <h2>{{ compat.levelName }}</h2>
          <div class="tone-meter" :aria-label="`어울림 5칸 중 ${compat.level}칸`">
            <span v-for="n in 5" :key="n" :class="{ on: n <= compat.level }" aria-hidden="true"></span>
          </div>
          <p>{{ compat.summary }}</p>
          <ul class="plain-list compat-gods">
            <li><b>{{ left.name }}에게 {{ right.name }}</b> {{ compat.gods[0].reading }}({{ compat.gods[0].hanja }}) · {{ compat.gods[0].meaning }}</li>
            <li><b>{{ right.name }}에게 {{ left.name }}</b> {{ compat.gods[1].reading }}({{ compat.gods[1].hanja }}) · {{ compat.gods[1].meaning }}</li>
          </ul>
        </section>

        <RewardGate :sections="sections" :subject="subject" note="한 번 열면 이 두 사람의 궁합은 관계를 바꿔도 다음에 바로 열려요.">
          <section v-for="section in compat.sections" :key="section.label" class="card">
            <span class="eyebrow">{{ section.label }}</span>
            <template v-for="(line, i) in section.lines" :key="i">
              <p v-if="typeof line === 'string'">{{ line }}</p>
              <p v-else><b>{{ names[line.pair[0]] }}에게 {{ names[line.pair[1]] }}</b> · {{ line.god.reading }}({{ line.god.hanja }})<br>{{ line.text }}</p>
            </template>
          </section>
        </RewardGate>

        <SharePanel :text="shareText" :url="shareUrl" :make-file="makeShareFile" hint="이미지와 문구에는 두 사람의 별명, 일간, 궁합 단계만 담겨요. 링크에는 별명도 빠져요. 생년월일과 여덟 글자는 보내지 않아요." />

        <details class="card calc-info">
          <summary>궁합은 이렇게 봤어요</summary>
          <ul>
            <li v-for="line in facts" :key="line">{{ line }}</li>
            <li>일간끼리 오행이 북돋거나 다잡는지, 천간합인지, 띠와 태어난 날의 지지가 합·충·원진인지, 한 사람에게 없는 기운을 다른 사람이 가졌는지, 태어난 철의 더위와 추위가 맞물리는지, 관계마다 눈여겨보는 별이 있는지를 더하고 빼서 다섯 단계로 나눴어요(앱 규칙). 볼 해의 흐름은 단계에 넣지 않았어요.</li>
          </ul>
        </details>
      </template>

      <p class="footnote">재미로 보는 궁합이며 과학적 근거가 있는 예측이 아니에요. 두 사람의 관계는 궁합보다 서로의 마음과 노력이 만들어요. 풀이 글은 이 앱이 새로 썼어요.</p>
    </template>
  </div>
</template>
