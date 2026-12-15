<script setup>
import { computed } from 'vue'
import { ELEMENTS } from '../calendar/ganzhi.js'
import SharePanel from './SharePanel.vue'
import { encodeShare } from '../services/shareCode.js'

// 사주 결과 공유: 링크와 이미지. 둘 다 생년월일·시와 여덟 글자를 담지 않는다(shareCode.js, shareCard.js).
const props = defineProps({ result: { type: Object, required: true }, reading: { type: Object, required: true } })
const site = __SITE_URL__

const url = computed(() => `${site}?d=${encodeShare(props.result)}`)
const yearLine = () => `${props.result.seun.year}년은 나에게 ${props.result.seun.stem.tenGod.reading}(${props.result.seun.stem.tenGod.hanja})의 해`
const text = computed(() => [`내 사주 칭호는 "${props.reading.title.text}"래요.`, `${yearLine()}라고 하네요.`, '너는 어떤 팔자일까? 👇'].join('\n'))

async function makeFile() {
  const { shareCardFile } = await import('../utils/shareCard.js')
  return shareCardFile({
    title: props.reading.title.text,
    stem: props.result.dayMaster,
    image: props.reading.dayMaster.image,
    elements: props.result.elements.map(item => ({ key: item.key, count: item.count, label: `${ELEMENTS[item.key].reading}(${ELEMENTS[item.key].hanja})` })),
    total: props.result.total,
    yearLine: yearLine(),
    siteLabel: site.replace(/^https?:\/\//, '').replace(/\/$/, ''),
  })
}
</script>

<template>
  <SharePanel :text="text" :url="url" :make-file="makeFile" hint="칭호, 일간, 오행 개수, 그해 운 한 줄만 보내요. 생년월일과 여덟 글자는 담지 않아요." />
</template>
