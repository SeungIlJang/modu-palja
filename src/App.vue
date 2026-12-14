<script setup>
import { useRoute } from 'vue-router'
const route=useRoute()
</script>
<template>
  <div class="app-shell">
    <header class="topbar"><router-link to="/" class="brand"><img src="/assets/app-mark.svg" alt="" width="34" height="34"><span>모두의 팔자<small>아이고내팔자야</small></span></router-link><router-link v-if="route.path!=='/settings'" to="/settings" class="icon-link" aria-label="설정"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/></svg></router-link></header>
    <main><router-view /></main>
    <nav v-if="route.path!=='/loading'" class="bottom-nav" aria-label="주요 메뉴"><router-link to="/" active-class="active" :class="{active:route.path==='/result'||route.path==='/saju'||route.path==='/tojeong'||route.path==='/share'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5q4-2 9 1 5-3 9-1v14q-5-2-9 1-4-3-9-1Z"/><path d="M12 6v14"/></svg>내 팔자</router-link><router-link to="/people" active-class="active"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21q0-7 8-7t8 7Z"/></svg>저장한 사람</router-link><router-link to="/settings" active-class="active"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M4.9 4.9 7 7m10 10 2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/></svg>설정</router-link></nav>
  </div>
</template>
