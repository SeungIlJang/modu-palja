<script setup>
// 앱 안에서도 늘 같은 공개 주소를 열도록 사이트 주소로 연다.
const privacyUrl = `${__SITE_URL__}privacy.html`
import { DEFAULT_SETTINGS, store } from '../stores/people.js'
import VersionLine from '../components/VersionLine.vue'
import { ref } from 'vue'
import { askPermission, canNotify } from '../services/dailyNotify.js'

const s = store.settings

// 아침 알림: 켤 때 알림 권한을 묻는다. 허용하지 않으면 다시 끈다.
const notifyAvailable = canNotify()
const notifyMessage = ref('')
const hours = [6, 7, 8, 9, 10, 12]
async function toggleNotify(event) {
  notifyMessage.value = ''
  if (!event.target.checked) return (s.notify = false)
  const granted = await askPermission().catch(() => false)
  s.notify = granted
  event.target.checked = granted
  if (!granted) notifyMessage.value = '알림이 허용되지 않았어요. 기기 설정 > 앱 > 모두의 팔자 > 알림에서 켤 수 있어요.'
}
const resetCalculation = () => Object.assign(store.settings, {
  dst: DEFAULT_SETTINGS.dst, solarCorrection: DEFAULT_SETTINGS.solarCorrection,
  equationOfTime: DEFAULT_SETTINGS.equationOfTime, zi: DEFAULT_SETTINGS.zi
})
</script>

<template>
  <div class="page">
    <div class="page-heading">
      <span class="eyebrow">내가 편한 화면</span>
      <h1>설정</h1>
    </div>

    <section class="card settings-card">
      <h2>글자 크기</h2>
      <div class="segmented">
        <label v-for="[value, label] in [['normal', '보통'], ['large', '크게'], ['xlarge', '아주 크게']]" :key="value"><input v-model="s.size" type="radio" :value="value"><span>{{ label }}</span></label>
      </div>
      <p class="preview-text">이 크기로 풀이가 보여요. 甲 갑 · 큰 나무</p>
    </section>

    <section class="card settings-card">
      <h2>화면</h2>
      <div class="segmented">
        <label v-for="[value, label] in [['light', '밝게'], ['dark', '어둡게'], ['system', '기기 설정']]" :key="value"><input v-model="s.theme" type="radio" :value="value"><span>{{ label }}</span></label>
      </div>
      <label class="toggle-row"><span><b>움직임 줄이기</b><small>화면 전환 효과를 끕니다.</small></span><input v-model="s.reducedMotion" type="checkbox" role="switch"></label>
    </section>

    <section class="card settings-card">
      <h2>아침 알림</h2>
      <template v-if="notifyAvailable">
        <label class="toggle-row"><span><b>오늘의 운세 알림</b><small>매일 아침 지금 보는 사람의 오늘 운세 한 줄을 알려 드려요. 알림에는 이름과 생년월일이 나오지 않아요.</small></span><input :checked="s.notify" type="checkbox" role="switch" @change="toggleNotify"></label>
        <label v-if="s.notify" class="field-label">알림 시각
          <select v-model.number="s.notifyHour"><option v-for="h in hours" :key="h" :value="h">{{ h < 12 ? '오전' : '오후' }} {{ h % 12 === 0 ? 12 : h % 12 }}시</option></select>
        </label>
        <p v-if="notifyMessage" class="hint" role="status">{{ notifyMessage }}</p>
      </template>
      <p v-else class="hint">아침 알림은 앱에서 켤 수 있어요.</p>
    </section>

    <section class="card settings-card">
      <h2>계산 옵션</h2>
      <p class="hint">명리 전통마다 다르게 보는 부분이에요. 바꾸면 모든 사람의 결과에 바로 적용돼요.</p>
      <label class="toggle-row"><span><b>서머타임 보정</b><small>1948~1960년, 1987~1988년 여름에는 시계가 1시간 빨랐어요. 그 시기 시각을 표준시로 바로잡아요.</small></span><input v-model="s.dst" type="checkbox" role="switch"></label>
      <label class="toggle-row"><span><b>태어난 곳 기준 태양시</b><small>한국 시계는 동경 135° 기준이라, 서울은 해가 약 32분 늦게 떠요. 태어난 곳의 해 기준 시각으로 시주를 봐요.</small></span><input v-model="s.solarCorrection" type="checkbox" role="switch"></label>
      <label class="toggle-row"><span><b>균시차까지 보정</b><small>해시계 시각까지 맞춰요. 계절에 따라 ±16분 정도 더 움직여요.</small></span><input v-model="s.equationOfTime" type="checkbox" role="switch" :disabled="!s.solarCorrection"></label>
      <fieldset class="option-group">
        <legend><b>밤 11시~자정에 태어났다면</b></legend>
        <label class="radio-row"><input v-model="s.zi" type="radio" value="split"><span><b>야자시로 보기</b><small>일주는 그날로, 시주만 다음 날 자시로 봐요. (기본)</small></span></label>
        <label class="radio-row"><input v-model="s.zi" type="radio" value="nextDay"><span><b>밤 11시부터 다음 날</b><small>자시가 시작되는 밤 11시에 날이 바뀐다고 봐요.</small></span></label>
      </fieldset>
      <button type="button" class="button secondary" @click="resetCalculation">계산 옵션 기본값으로</button>
    </section>

    <section class="card settings-card">
      <h2>자료와 라이선스</h2>
      <p>만세력은 천문 계산으로 만들고 한국천문연구원 자료로 대조했어요. 사용한 자료와 오픈소스의 출처는 아래에 있어요.</p>
      <router-link class="text-link" to="/licenses">사용한 자료 보기 →</router-link>
      <a class="text-link" :href="privacyUrl" target="_blank" rel="noopener">개인정보처리방침 →</a>
    </section>

    <p class="footnote">이 앱은 전통 문화를 재미로 살펴보는 오락용 서비스예요. 운세는 과학적 근거가 있는 예측이 아니며, 중요한 결정을 대신하지 않아요. 입력한 정보는 이 기기에만 저장돼요.</p>
    <VersionLine />
  </div>
</template>
