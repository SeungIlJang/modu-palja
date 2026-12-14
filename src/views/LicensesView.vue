<script setup>
// Shown inside the app, so that the store app never navigates away from its own pages.
const items = [
  { name: 'Vue, vue-router, Vite', license: 'MIT', use: '화면' },
  { name: 'Capacitor', license: 'MIT', use: '앱 껍데기' },
  { name: 'Noto Sans KR, Noto Serif KR', license: 'SIL Open Font License 1.1', use: '글꼴' },
  { name: 'lunar-javascript (寿星天文历)', license: 'MIT', use: '절기·합삭 천문 계산 (만세력 표를 만들 때만 사용)' },
  { name: 'IANA tz 데이터베이스', license: '퍼블릭 도메인', use: '한국 표준시와 서머타임 기간' },
  { name: '한국천문연구원 음양력·24절기 자료', license: '공공데이터 (이용허락범위 제한 없음)', use: '만세력 대조' }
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
    </section>
    <p class="footnote">아이콘, 그림, 공유 카드 배경은 이 앱에서 직접 그렸어요. 풀이 문장은 이 앱이 새로 쓴 글이에요.</p>
  </div>
</template>
