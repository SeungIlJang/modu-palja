<script setup>
// The eight characters: hour, day, month, year from left to right, as a Korean 만세력 shows them.
// Every character comes with its reading, a plain meaning and the colour of its element.
defineProps({ pillars: { type: Array, required: true }, showGods: { type: Boolean, default: true } })
const ABOUT = { hour: '태어난 시', day: '태어난 날', month: '태어난 달', year: '태어난 해' }
</script>

<template>
  <div class="pillar-board" role="table" aria-label="사주 네 기둥">
    <div v-for="(pillar, index) in pillars" :key="pillar?.key ?? index" class="pillar" role="row">
      <b class="pillar-label">{{ pillar?.label ?? '시주' }}<small>{{ ABOUT[pillar?.key ?? 'hour'] }}</small></b>
      <template v-if="pillar">
        <small v-if="showGods" class="pillar-god">{{ pillar.key === 'day' ? '나 (일간)' : `${pillar.stem.tenGod.reading}` }}</small>
        <div class="pillar-cell" :class="`element-${pillar.stem.element}`" role="cell">
          <strong lang="zh-Hant">{{ pillar.stem.hanja }}</strong>
          <span class="pillar-reading">{{ pillar.stem.reading }}</span>
          <span class="pillar-meaning">{{ pillar.stem.meaning }}</span>
        </div>
        <div class="pillar-cell" :class="`element-${pillar.branch.element}`" role="cell">
          <strong lang="zh-Hant">{{ pillar.branch.hanja }}</strong>
          <span class="pillar-reading">{{ pillar.branch.reading }}</span>
          <span class="pillar-meaning">{{ pillar.branch.animal }}</span>
        </div>
        <small v-if="showGods" class="pillar-god">{{ pillar.branch.tenGod.reading }}</small>
      </template>
      <template v-else>
        <small v-if="showGods" class="pillar-god">&nbsp;</small>
        <div class="pillar-cell unknown" role="cell"><strong>—</strong><span class="pillar-meaning">시각 모름</span></div>
        <div class="pillar-cell unknown" role="cell"><strong>—</strong><span class="pillar-meaning">시각 모름</span></div>
        <small v-if="showGods" class="pillar-god">&nbsp;</small>
      </template>
    </div>
  </div>
  <p class="hint">위는 천간, 아래는 지지예요. 글자 색은 오행(목·화·토·금·수)이고, 작은 글씨는 나(일간)에게 그 글자가 무엇인지(십성)예요.</p>
</template>
