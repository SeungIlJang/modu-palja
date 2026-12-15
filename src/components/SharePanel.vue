<script setup>
import { ref } from 'vue'
import { isStoreApp } from '../utils/platform.js'
import { chooseShareMethod, isShareCancel } from '../utils/shareMethod.js'

// 이미지·링크 공유 흐름(앱 안이면 기기 공유, 브라우저면 Web Share, 안 되면 복사·저장).
// 무엇을 보낼지는 부르는 쪽이 정한다: text, url, makeFile(이미지 File을 만드는 함수), hint(무엇을 보내는지 알리는 글).
// 공유 흐름은 모두의 인성측정 ResultView에서 가져왔다.
const props = defineProps({
  text: { type: String, required: true },
  url: { type: String, required: true },
  makeFile: { type: Function, required: true },
  hint: { type: String, required: true },
})
const sharing = ref(false)
const status = ref('')
const inStoreApp = isStoreApp(window)
const shareNative = async details => (await import('../services/nativeShare.js')).shareNative(details)

async function run(action) {
  if (sharing.value) return
  sharing.value = true
  status.value = ''
  try { await action() } catch (error) {
    if (!isShareCancel(error)) status.value = '공유하지 못했어요. 화면을 캡처해서 공유해 주세요.'
  } finally { sharing.value = false }
}

const shareLink = () => run(async () => {
  const { text, url } = props
  const method = chooseShareMethod({ inStoreApp, hasFile: false, canWebShare: Boolean(navigator.share) })
  if (method === 'native') await shareNative({ text, url })
  else if (method === 'web') await navigator.share({ text, url })
  else {
    await navigator.clipboard.writeText(`${text}\n${url}`)
    status.value = '공유 문구와 링크를 복사했어요. 붙여넣기 해 주세요.'
  }
})

const shareImage = () => run(async () => {
  const file = await props.makeFile()
  const { text, url } = props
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
    <p class="hint">{{ hint }}</p>
    <button class="button primary" type="button" :disabled="sharing" @click="shareImage">이미지로 공유</button>
    <button class="button secondary" type="button" :disabled="sharing" @click="shareLink">링크로 공유</button>
    <p v-if="status" class="hint" role="status">{{ status }}</p>
  </section>
</template>
