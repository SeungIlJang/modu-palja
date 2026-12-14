<script setup>
import { ref } from 'vue'
import { ELEMENTS } from '../calendar/ganzhi.js'
import { encodeShare } from '../services/shareCode.js'
import { isStoreApp } from '../utils/platform.js'
import { chooseShareMethod, isShareCancel } from '../utils/shareMethod.js'

// 결과 공유: 링크와 이미지. 둘 다 생년월일·시와 여덟 글자를 담지 않는다(shareCode.js, shareCard.js).
// 공유 흐름은 모두의 인성측정 ResultView에서 가져왔다.
const props = defineProps({ result: { type: Object, required: true }, reading: { type: Object, required: true } })
const sharing = ref(false)
const status = ref('')
const site = __SITE_URL__
const inStoreApp = isStoreApp(window)
const shareNative = async details => (await import('../services/nativeShare.js')).shareNative(details)

const shareUrl = () => `${site}?d=${encodeShare(props.result)}`
const yearLine = () => `${props.result.seun.year}년은 나에게 ${props.result.seun.stem.tenGod.reading}(${props.result.seun.stem.tenGod.hanja})의 해`
const shareText = () => [`내 사주 칭호는 "${props.reading.title.text}"래요.`, `${yearLine()}라고 하네요.`, '너는 어떤 팔자일까? 👇'].join('\n')

async function run(action) {
  if (sharing.value) return
  sharing.value = true
  status.value = ''
  try { await action() } catch (error) {
    if (!isShareCancel(error)) status.value = '공유하지 못했어요. 화면을 캡처해서 공유해 주세요.'
  } finally { sharing.value = false }
}

const shareLink = () => run(async () => {
  const text = shareText(), url = shareUrl()
  const method = chooseShareMethod({ inStoreApp, hasFile: false, canWebShare: Boolean(navigator.share) })
  if (method === 'native') await shareNative({ text, url })
  else if (method === 'web') await navigator.share({ text, url })
  else {
    await navigator.clipboard.writeText(`${text}\n${url}`)
    status.value = '공유 문구와 링크를 복사했어요. 붙여넣기 해 주세요.'
  }
})

const shareImage = () => run(async () => {
  const { shareCardFile } = await import('../utils/shareCard.js')
  const file = await shareCardFile({
    title: props.reading.title.text,
    stem: props.result.dayMaster,
    image: props.reading.dayMaster.image,
    elements: props.result.elements.map(item => ({ key: item.key, count: item.count, label: `${ELEMENTS[item.key].reading}(${ELEMENTS[item.key].hanja})` })),
    total: props.result.total,
    yearLine: yearLine(),
    siteLabel: site.replace(/^https?:\/\//, '').replace(/\/$/, ''),
  })
  const text = shareText(), url = shareUrl()
  const method = chooseShareMethod({ inStoreApp, hasFile: true, canWebShareFile: Boolean(navigator.canShare?.({ files: [file] })) })
  if (method === 'native') await shareNative({ text, url, file })
  else if (method === 'web') await navigator.share({ files: [file], text: `${text}\n${url}` })
  else {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(file)
    link.download = file.name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    status.value = '결과 이미지를 저장했어요.'
  }
})
</script>

<template>
  <section class="card share-box">
    <span class="eyebrow">공유하기</span>
    <p class="hint">칭호, 일간, 오행 개수, 그해 운 한 줄만 보내요. 생년월일과 여덟 글자는 담지 않아요.</p>
    <button class="button primary" type="button" :disabled="sharing" @click="shareImage">이미지로 공유</button>
    <button class="button secondary" type="button" :disabled="sharing" @click="shareLink">링크로 공유</button>
    <p v-if="status" class="hint" role="status">{{ status }}</p>
  </section>
</template>
