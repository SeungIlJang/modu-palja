import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import { store } from '../stores/people.js'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  scrollBehavior: (to, from, saved) => saved ?? { top: 0 },
  routes: [
    { path: '/', component: HomeView },
    { path: '/result', component: () => import('../views/ResultView.vue'), meta: { needsResult: true } },
    { path: '/saju', component: () => import('../views/SajuView.vue'), meta: { needsResult: true } },
    { path: '/tojeong', component: () => import('../views/TojeongView.vue'), meta: { needsResult: true } },
    { path: '/shared/:code', component: () => import('../views/SharedView.vue') },
    { path: '/people', component: () => import('../views/PeopleView.vue') },
    { path: '/settings', component: () => import('../views/SettingsView.vue') },
    { path: '/licenses', component: () => import('../views/LicensesView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})
// Result screens need birth details; without them, start at the input.
router.beforeEach(to => (to.meta.needsResult && !store.current ? '/' : true))
export default router
