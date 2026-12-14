<script setup>
const BASE = import.meta.env.BASE_URL
// Shown inside the app, so that the store app never navigates away from its own pages.
const items = [
  { name: 'Vue, vue-router, Vite', license: 'MIT', use: '화면' },
  { name: 'Capacitor', license: 'MIT', use: '앱 껍데기' },
  { name: 'Capacitor App · Share · Filesystem 플러그인', license: 'MIT', use: '뒤로 가기, 공유' },
  { name: '@capgo/capacitor-updater', license: 'MPL-2.0 (고치지 않고 사용, 소스: github.com/Cap-go/capacitor-updater)', use: '앱 업데이트' },
  { name: '@capacitor-community/admob', license: 'MIT', use: '보상형 광고' },
  { name: 'Noto Sans KR, Noto Serif KR', license: 'SIL Open Font License 1.1', use: '글꼴 (이 앱이 쓰는 글자만 추림)', links: [['Noto Sans KR 라이선스 원문', 'licenses/Noto-Sans-KR-OFL.txt'], ['Noto Serif KR 라이선스 원문', 'licenses/Noto-Serif-KR-OFL.txt']] },
  { name: '『滴天髓』 (위키문헌)', license: '퍼블릭 도메인', use: '사주 풀이 원문 14구절' },
  { name: 'lunar-javascript (寿星天文历)', license: 'MIT', use: '절기·합삭 천문 계산 (만세력 표를 만들 때만 사용)' },
  { name: 'IANA tz 데이터베이스', license: '퍼블릭 도메인', use: '한국 표준시와 서머타임 기간' },
  { name: '한국천문연구원 음양력·24절기 자료', license: '공공데이터 (이용허락범위 제한 없음)', use: '만세력 대조' },
  { name: '『土亭秘訣』 필사본 (국립중앙도서관 소장, 위키미디어 공용)', license: '공유 저작물 (저작권 만료)', use: '토정비결 원문 27괘, 수표 대조' },
  { name: '한국민족문화대백과사전 「토정비결」', license: '사실 정보만 참고', use: '작괘 규칙' }
]
</script>

<template>
  <div class="page">
    <div class="page-heading">
      <router-link class="back" to="/settings">← 설정</router-link>
      <span class="eyebrow">출처와 라이선스</span>
      <h1>사용한 자료</h1>
    </div>
    <section v-for="item in items" :key="item.name" class="card settings-card">
      <h2>{{ item.name }}</h2>
      <p><small>{{ item.license }}</small></p>
      <p>{{ item.use }}</p>
      <p v-for="[label, path] in item.links ?? []" :key="path"><a class="text-link" :href="BASE + path" target="_blank" rel="noopener">{{ label }} →</a></p>
    </section>
    <p class="footnote">아이콘, 그림, 공유 카드 배경은 이 앱에서 직접 그렸어요. 풀이 문장은 이 앱이 새로 쓴 글이에요.</p>
  </div>
</template>
