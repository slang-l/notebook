import type { RouteRecordRaw } from 'vue-router'
import AppLayout from '@/app/layouts/AppLayout.vue'

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/workspace',
  },
  {
    path: '/',
    component: AppLayout,
    children: [
      {
        path: 'workspace',
        name: 'workspace',
        component: () => import('@/pages/workspace/WorkspacePage.vue'),
      },
      {
        path: 'workspace/page/:pageId',
        name: 'workspace-page',
        component: () => import('@/pages/workspace/WorkspacePage.vue'),
      },
      {
        path: 'settings',
        name: 'settings',
        component: () => import('@/pages/settings/SettingsPage.vue'),
      },
      {
        path: 'trash',
        name: 'trash',
        component: () => import('@/pages/trash/TrashPage.vue'),
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/workspace',
  },
]
