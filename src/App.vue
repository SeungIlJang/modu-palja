<script setup>
const BASE = import.meta.env.BASE_URL
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import UpdateBanner from './components/UpdateBanner.vue'

const route = useRoute()
const onResult = computed(() => ['/result', '/saju', '/tojeong'].includes(route.path))
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <router-link to="/" class="brand">
        <img :src="`${BASE}assets/app-mark.svg`" alt="" width="34" height="34">
        <span>모두의 팔자<small>아이고내팔자야</small></span>
      </router-link>
    </header>
    <main>
      <UpdateBanner />
      <router-view />
    </main>
    <nav class="bottom-nav" aria-label="주요 메뉴">
      <router-link to="/" :class="{ active: route.path === '/' || onResult }"><span aria-hidden="true">▤</span>내 팔자</router-link>
      <router-link to="/people" active-class="active"><span aria-hidden="true">♙</span>저장한 사람</router-link>
      <router-link to="/settings" active-class="active"><span aria-hidden="true">⚙</span>설정</router-link>
    </nav>
  </div>
</template>
