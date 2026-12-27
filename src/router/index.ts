import { refreshSession } from '@/api/http'
import i18n from '@/locales'
import { getRefreshToken, hasRole, hasValidToken } from '@/utils/session'
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    public?: boolean
    title?: string
    menu?: string
  }
}

const routes: RouteRecordRaw[] = [
  { path: '/login', name: 'Login', component: () => import('@/views/auth/LoginView.vue'), meta: { public: true } },
  {
    path: '/',
    redirect: '/dashboard',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: 'dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: { title: 'menu.dashboard', menu: '/dashboard' }
      },
      {
        path: 'patient/categories',
        component: () => import('@/views/patient/MedicalCategoriesView.vue'),
        meta: { title: 'menu.medicalCategories', menu: '/patient/categories' }
      },
      {
        path: 'patient/cases',
        component: () => import('@/views/patient/MedicalCasesView.vue'),
        meta: { title: 'menu.medicalCases', menu: '/patient/cases' }
      },
      {
        path: 'patient/cases/create',
        component: () => import('@/views/patient/CreateMedicalCaseView.vue'),
        meta: { title: 'menu.createCase', menu: '/patient/cases' }
      },
      {
        path: 'patient/cases/:id',
        component: () => import('@/views/patient/MedicalCaseDetailView.vue'),
        props: true,
        meta: { title: 'menu.caseDetail', menu: '/patient/cases' }
      },
      {
        path: 'patient/cases/:id/edit',
        component: () => import('@/views/patient/EditMedicalCaseView.vue'),
        props: true,
        meta: { title: 'menu.editCase', menu: '/patient/cases' }
      },
      {
        path: 'exam/executions',
        component: () => import('@/views/exam/ExamExecutionsView.vue'),
        meta: { title: 'menu.examExecutions', menu: '/exam/executions' }
      },
      {
        path: 'user/list',
        component: () => import('@/views/user/UserListView.vue'),
        meta: { title: 'menu.userList', menu: '/user/list' }
      },
      {
        path: 'user/permissions',
        component: () => import('@/views/user/UserPermissionsView.vue'),
        meta: { title: 'menu.userPermissions', menu: '/user/permissions' }
      }
    ]
  },
  { path: '/403', component: () => import('@/views/error/403View.vue'), meta: { public: true } },
  { path: '/404', component: () => import('@/views/error/404View.vue'), meta: { public: true } },
  { path: '/:pathMatch(.*)*', redirect: '/404' }
]

const router = createRouter({ history: createWebHistory(), routes })

const ensureSession = async () => {
  if (hasValidToken()) return true
  if (!getRefreshToken()) return false
  return refreshSession().then(hasValidToken, () => false)
}

router.beforeEach(async to => {
  if (to.meta.public) return to.name === 'Login' && hasValidToken() ? '/' : true
  if (!(await ensureSession())) return { name: 'Login', query: { redirect: to.fullPath } }
  return hasRole('ROLE_ADMIN') || '/403'
})

router.afterEach(to => {
  const title = to.meta.title && i18n.global.t(to.meta.title)
  document.title = title ? `${title} | AIDE Admin` : 'AIDE Admin Portal'
})

export default router
