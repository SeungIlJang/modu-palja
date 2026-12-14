<script setup>
const BASE = import.meta.env.BASE_URL
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { displayName, removePerson, showPerson, store } from '../stores/people.js'
import { dateLabel } from '../utils/birthInput.js'
import HanjaText from '../components/HanjaText.vue'

const router = useRouter()
const confirming = ref(null)
const open = id => { if (showPerson(id)) router.push('/result') }
function remove(id) {
  if (confirming.value !== id) return (confirming.value = id)
  removePerson(id)
  confirming.value = null
}
</script>

<template>
  <div class="page">
    <div class="page-heading">
      <span class="eyebrow">사람 보관함</span>
      <h1>저장한 사람</h1>
      <p>가족과 친구의 생년월일을 이 기기에만 보관해요.</p>
    </div>

    <div v-if="!store.people.length" class="card empty-state">
      <img :src="`${BASE}assets/empty-book.svg`" alt="" width="124" height="124">
      <h2>아직 저장한 사람이 없어요</h2>
      <p>결과 화면에서 "이 사람 저장하기"를 누르면 여기에 모여요.</p>
      <router-link class="button primary" to="/">팔자 보러 가기</router-link>
    </div>

    <template v-else>
      <router-link v-if="store.people.length >= 2" class="entry-card" to="/compat">
        <span class="entry-icon" aria-hidden="true"><HanjaText text="合" reading="합" /></span>
        <span><b>두 사람 궁합 보기</b><small>연인·사업·친구·가족 사이를 저장한 사람끼리</small></span>
        <span aria-hidden="true">→</span>
      </router-link>
      <p v-else class="hint">한 사람을 더 저장하면 두 사람의 궁합을 볼 수 있어요.</p>
      <div v-for="person in store.people" :key="person.id" class="card person-row">
        <button type="button" @click="open(person.id)">
          <span class="avatar" aria-hidden="true">{{ displayName(person.input)[0] }}</span>
          <span>
            <b>{{ displayName(person.input) }}</b>
            <small>{{ dateLabel(person.input) }}{{ person.id === store.current?.savedId ? ' · 보는 중' : '' }}</small>
          </span>
          <span aria-hidden="true">→</span>
        </button>
        <button type="button" class="delete-button" :class="{ confirming: confirming === person.id }" :aria-label="`${displayName(person.input)} 삭제`" @click="remove(person.id)">
          {{ confirming === person.id ? '정말 삭제' : '삭제' }}
        </button>
      </div>
      <router-link class="button primary" to="/">새 사람 보기 ＋</router-link>
    </template>
  </div>
</template>
