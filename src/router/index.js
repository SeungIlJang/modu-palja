import { createRouter, createWebHashHistory } from 'vue-router'
export default createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/', component: () => import('../views/HomeView.vue') },
    { path: '/loading', component: () => import('../views/LoadingView.vue') },
    { path: '/result', component: () => import('../views/ResultView.vue') },
    { path: '/saju', component: () => import('../views/SajuView.vue') },
    { path: '/tojeong', component: () => import('../views/TojeongView.vue') },
    { path: '/people', component: () => import('../views/PeopleView.vue') },
    { path: '/settings', component: () => import('../views/SettingsView.vue') },
    { path: '/share', component: () => import('../views/ShareView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})
