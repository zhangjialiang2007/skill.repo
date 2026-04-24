import { createRouter, createWebHistory } from 'vue-router'
import { setupRouteGuards } from './guard'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/Home/index.vue')
  },
  {
    path: '__ROUTE_PATH__',
    name: '__ROUTE_NAME__',
    component: () => import('@/views/3d/3d-container.vue')
  },
  {
    path: '/404',
    name: 'not-found',
    component: () => import('@/views/Error/404.vue')
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL || '/'),
  routes
})

setupRouteGuards(router)

export default router
