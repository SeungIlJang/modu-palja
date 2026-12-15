import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { store } from '../stores/people.js'

// 움직임 줄이기를 켰으면(앱 설정이나 기기 설정) 미끄러지듯 내려가지 않고 바로 간다.
const calmScroll = () => document.documentElement.dataset.reduceMotion === 'yes' || matchMedia('(prefers-reduced-motion: reduce)').matches

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  // '/#topic'처럼 칸 이름이 붙으면 그 칸으로 내려간다(위쪽 머리글에 가리지 않게 조금 띄운다).
  scrollBehavior: (to, from, saved) => saved ?? (to.hash ? { el: to.hash, top: 80, behavior: calmScroll() ? 'auto' : 'smooth' } : { top: 0 }),
  routes: [
    { path: '/', component: HomeView },
    { path: '/result', component: () => import('../views/ResultView.vue'), meta: { needsResult: true } },
    { path: '/saju', component: () => import('../views/SajuView.vue'), meta: { needsResult: true } },
    { path: '/today', component: () => import('../views/DailyView.vue'), meta: { needsResult: true } },
    { path: '/tojeong', component: () => import('../views/TojeongView.vue'), meta: { needsResult: true } },
    { path: '/shared/:code', component: () => import('../views/SharedView.vue') },
    { path: '/people', component: () => import('../views/PeopleView.vue') },
    { path: '/compat', component: () => import('../views/CompatView.vue') },
    { path: '/settings', component: () => import('../views/SettingsView.vue') },
    { path: '/licenses', component: () => import('../views/LicensesView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})
// Result screens need birth details; without them, start at the input.
router.beforeEach(to => (to.meta.needsResult && !store.current ? '/' : true))
export default router
