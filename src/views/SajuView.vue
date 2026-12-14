<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import ElementBars from '../components/ElementBars.vue'
import QuoteBlock from '../components/QuoteBlock.vue'
import RewardGate from '../components/RewardGate.vue'
import YearPick from '../components/YearPick.vue'
import { lockedSections, sajuReading } from '../saju/reading.js'
import { currentResult, fortuneYearName, tenGodCounts, thisYear } from '../services/sajuResult.js'

const result = currentResult
const groups = computed(() => result.value && !result.value.error ? tenGodCounts(result.value) : [])
const reading = computed(() => result.value && !result.value.error ? sajuReading(result.value) : null)
const sections = computed(() => reading.value ? lockedSections(reading.value) : [])
// 대운 줄은 지금(보는 해의) 대운이 맨 앞에 오도록 넘겨 둔다. 지난 대운은 왼쪽으로 넘겨 볼 수 있다.
const timeline = ref(null)
function showCurrentDaeun() {
  const strip = timeline.value
  const current = strip?.querySelector('.decade.current')
  if (!strip || !current) return
  strip.scrollLeft += current.getBoundingClientRect().left - strip.getBoundingClientRect().left
}
onMounted(showCurrentDaeun)
watch(() => result.value?.currentDaeun?.order, () => nextTick(showCurrentDaeun))
const known = computed(() => result.value?.pillars?.filter(Boolean) ?? [])
const daeunNote = computed(() => {
  const d = result.value?.daeun
  if (!d) return ''
  return `${d.forward ? '순행' : '역행'} · 태어난 때부터 ${d.forward ? '다음' : '앞'} 절기(${d.fromTerm})까지의 날 수를 3으로 나눠, 만 ${d.start}세 무렵부터 10년씩 바뀌어요.`
})
</script>

<template>
  <div v-if="result?.error" class="page">
    <p class="card state-card" role="alert">{{ result.error }}</p>
    <router-link class="button primary" to="/">다시 입력하기</router-link>
  </div>
  <div v-else-if="result" class="page">
    <div class="page-heading">
      <router-link class="back" to="/result">← 결과 홈</router-link>
      <span class="eyebrow">사주 자세히</span>
      <h1>내 안의 다섯 기운</h1>
    </div>

    <RewardGate :sections="sections">
      <section class="card">
        <h2>오행 풀이</h2>
        <QuoteBlock :quote="reading.elementsQuote" />
        <div v-for="item in reading.elements" :key="item.key" class="reading-row">
          <b>{{ item.element.reading }}({{ item.element.hanja }}) · {{ item.element.meaning }} {{ item.count }}개 · {{ item.levelName }}</b>
          <p>{{ item.text }}</p>
        </div>
      </section>
      <section class="card">
        <h2>십성 풀이</h2>
        <QuoteBlock :quote="reading.tenGodsQuote" />
        <div v-for="item in reading.tenGods" :key="item.key" class="reading-row">
          <b>{{ item.name }} {{ item.count }}개 · {{ item.levelName }}</b>
          <p>{{ item.text }}</p>
        </div>
      </section>
      <section class="card">
        <h2>대운과 {{ fortuneYearName }} 운 풀이</h2>
        <QuoteBlock :quote="reading.luckQuote" />
        <div v-if="reading.daeun" class="reading-row">
          <b>지금 대운 {{ reading.daeun.period.name }}({{ reading.daeun.period.reading }}) · {{ reading.daeun.god.reading }}({{ reading.daeun.god.hanja }})의 10년</b>
          <p>{{ reading.daeun.text }}</p>
        </div>
        <div class="reading-row">
          <b>{{ reading.seun.year }}년 · {{ reading.seun.god.reading }}({{ reading.seun.god.hanja }})의 해</b>
          <p>{{ reading.seun.text }}</p>
        </div>
        <p class="hint">'많음·알맞음·적음' 기준(8글자 중 개수)과 대운을 천간 십성으로 보는 방식은 이 앱의 풀이 규칙이에요.</p>
      </section>
    </RewardGate>

    <section class="card">
      <div class="section-head"><h2>오행 분포</h2><span class="eyebrow">{{ result.total }}글자 기준</span></div>
      <ElementBars :elements="result.elements" :total="result.total" />
    </section>

    <section class="card">
      <h2>십성 · 나와 다른 글자의 관계</h2>
      <p class="hint">일간(태어난 날의 천간)을 '나'로 두고, 나머지 글자가 나를 돕는지, 내가 다스리는지 등을 열 가지 이름으로 나눠요. 지지는 그 속의 주된 기운(본기)으로 봐요.</p>
      <div v-for="group in groups" :key="group.key" class="god-group">
        <div class="god-head"><b>{{ group.name }}</b><strong>{{ group.count }}</strong></div>
        <small>{{ group.meaning }}</small>
        <p class="god-detail">
          <span v-for="god in group.detail" :key="god.key">{{ god.reading }}({{ god.hanja }}) {{ god.count }} · {{ god.meaning }}</span>
        </p>
      </div>
    </section>

    <section class="card">
      <h2>기둥별로 보기</h2>
      <div class="pillar-table" role="table" aria-label="기둥별 십성, 십이운성, 지장간">
        <div class="pillar-table-row head" role="row">
          <span role="columnheader">기둥</span><span role="columnheader">천간</span><span role="columnheader">지지</span><span role="columnheader">십이운성</span>
        </div>
        <div v-for="pillar in known" :key="pillar.key" class="pillar-table-row" role="row">
          <span role="rowheader"><b>{{ pillar.label }}</b><small>{{ pillar.name }} {{ pillar.reading }}</small></span>
          <span role="cell">{{ pillar.stem.hanja }} {{ pillar.key === 'day' ? '나' : pillar.stem.tenGod.reading }}</span>
          <span role="cell">{{ pillar.branch.hanja }} {{ pillar.branch.tenGod.reading }}</span>
          <span role="cell">{{ pillar.branch.stage.reading }}<small>{{ pillar.branch.stage.meaning }}</small></span>
        </div>
      </div>
      <details class="fold">
        <summary>지장간(지지 속에 숨은 천간) 보기</summary>
        <ul class="plain-list">
          <li v-for="pillar in known" :key="pillar.key">
            <b>{{ pillar.label }} {{ pillar.branch.hanja }}({{ pillar.branch.reading }})</b>:
            {{ pillar.branch.hiddenStems.map(s => `${s.hanja}${s.reading} ${s.tenGod.reading}`).join(' · ') }}
          </li>
        </ul>
        <p class="hint">마지막 글자가 본기예요. 국내에서 흔히 쓰는 지장간 표를 따랐어요.</p>
      </details>
      <p class="hint">십이운성은 일간의 기운이 각 지지에서 어느 단계에 있는지를 사람의 한살이에 빗댄 이름이에요.</p>
    </section>

    <section class="card">
      <h2>대운의 흐름</h2>
      <p class="hint">{{ daeunNote }} 지난 대운과 다음 대운은 옆으로 넘겨 보세요.</p>
      <div ref="timeline" class="timeline">
        <div v-for="period in result.daeun.periods" :key="period.order" class="decade" :class="{ current: period.order === result.currentDaeun?.order }">
          <span class="decade-age">만 {{ period.age }}세</span>
          <span class="decade-years">{{ period.year }}~{{ period.year + 9 }}년</span>
          <b lang="zh-Hant">{{ period.name }}</b>
          <span>{{ period.reading }} · {{ period.stem.tenGod.reading }}/{{ period.branch.tenGod.reading }}</span>
          <small v-if="period.order === result.currentDaeun?.order">{{ result.seun.year === thisYear() ? '지금' : `${result.seun.year}년에` }} 지나는 대운</small>
        </div>
      </div>
    </section>

    <section class="card">
      <h2>{{ fortuneYearName }} 운 · {{ result.seun.year }}년</h2>
      <YearPick />
      <p class="seun-line"><b lang="zh-Hant">{{ result.seun.name }}</b> {{ result.seun.reading }}년</p>
      <ul class="plain-list">
        <li>천간 {{ result.seun.stem.hanja }}({{ result.seun.stem.reading }}): 나에게 {{ result.seun.stem.tenGod.reading }}, {{ result.seun.stem.tenGod.meaning }}</li>
        <li>지지 {{ result.seun.branch.hanja }}({{ result.seun.branch.reading }}·{{ result.seun.branch.animal }}): 나에게 {{ result.seun.branch.tenGod.reading }}, 십이운성 {{ result.seun.branch.stage.reading }}({{ result.seun.branch.stage.meaning }})</li>
      </ul>
    </section>

    <p class="footnote">재미로 보는 운세이며 과학적 근거가 있는 예측이 아니에요.</p>
  </div>
</template>
