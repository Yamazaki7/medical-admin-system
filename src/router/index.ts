import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/store/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    name: 'Layout',
    component: () => import('@/views/layout/index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '首页', icon: 'HomeFilled' }
      },
      {
        path: '/patient',
        name: 'Patient',
        component: () => import('@/views/patient/index.vue'),
        meta: { title: '患者管理', icon: 'User' }
      },
      {
        path: '/doctor',
        name: 'Doctor',
        component: () => import('@/views/doctor/index.vue'),
        meta: { title: '医生管理', icon: 'Avatar' }
      },
      {
        path: '/department',
        name: 'Department',
        component: () => import('@/views/department/index.vue'),
        meta: { title: '科室管理', icon: 'OfficeBuilding' }
      },
      {
        path: '/registration',
        name: 'Registration',
        component: () => import('@/views/registration/index.vue'),
        meta: { title: '挂号管理', icon: 'Tickets' }
      },
      {
        path: '/medical-record',
        name: 'MedicalRecord',
        component: () => import('@/views/medical-record/index.vue'),
        meta: { title: '病历管理', icon: 'Document' }
      },
      {
        path: '/subtitle',
        name: 'Subtitle',
        component: () => import('@/views/subtitle/index.vue'),
        meta: { title: '字幕工具', icon: 'VideoCamera' }
      },
      {
        path: '/customer',
        name: 'Customer',
        component: () => import('@/views/customer/index.vue'),
        meta: { title: '客服管理', icon: 'Service' }
      },
      {
        path: '/registration-form',
        name: 'RegistrationForm',
        component: () => import('@/views/registration-form/index.vue'),
        meta: { title: '患者登记', icon: 'EditPen' }
      },
      {
        path: '/system/user',
        name: 'SystemUser',
        component: () => import('@/views/system/user/index.vue'),
        meta: { title: '用户管理', icon: 'UserFilled' }
      },
      {
        path: '/system/role',
        name: 'SystemRole',
        component: () => import('@/views/system/role/index.vue'),
        meta: { title: '角色管理', icon: 'Stamp' }
      },
      {
        path: '/system/permission',
        name: 'SystemPermission',
        component: () => import('@/views/system/permission/index.vue'),
        meta: { title: '权限管理', icon: 'Key' }
      },
      {
        path: '/medicine',
        name: 'Medicine',
        component: () => import('@/views/medicine/index.vue'),
        meta: { title: '药品管理', icon: 'FirstAidKit' }
      },
      {
        path: '/billing',
        name: 'Billing',
        component: () => import('@/views/billing/index.vue'),
        meta: { title: '收费管理', icon: 'Money' }
      },
      {
        path: '/schedule',
        name: 'Schedule',
        component: () => import('@/views/schedule/index.vue'),
        meta: { title: '排班管理', icon: 'Calendar' }
      },
      {
        path: '/hospitalization',
        name: 'Hospitalization',
        component: () => import('@/views/hospitalization/index.vue'),
        meta: { title: '住院管理', icon: 'House' }
      },
      {
        path: '/checkup',
        name: 'Checkup',
        component: () => import('@/views/checkup/index.vue'),
        meta: { title: '体检管理', icon: 'DocumentChecked' }
      },
      {
        path: '/message',
        name: 'Message',
        component: () => import('@/views/message/index.vue'),
        meta: { title: '消息中心', icon: 'Bell' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  // 设置页面标题
  document.title = `${to.meta.title || '医疗管理系统'} - 医疗后台管理系统`

  // 如果是登录页面，已登录则跳转首页
  if (to.path === '/login') {
    if (userStore.checkAuth()) {
      next('/dashboard')
    } else {
      next()
    }
    return
  }

  // 未登录跳转登录页
  if (!userStore.checkAuth()) {
    next('/login')
    return
  }

  // 检查权限
  const userRole = userStore.user?.role
  const userPermissions = userStore.user?.permissions || []

  // 管理员拥有所有权限
  if (userRole === 'admin' || userPermissions.includes('*')) {
    next()
    return
  }

  // 检查路由权限
  const pathCode = to.path.replace('/', '').replace('system/', '')
  if (to.path === '/dashboard' || userPermissions.includes(pathCode)) {
    next()
    return
  }

  // 无权限跳转首页
  next('/dashboard')
})

export default router
