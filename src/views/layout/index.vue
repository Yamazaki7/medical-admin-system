<template>
  <el-container class="layout-container">
    <el-aside :width="isCollapse ? '64px' : '220px'" class="layout-aside">
      <div class="logo">
        <span v-if="!isCollapse">医疗管理系统</span>
        <span v-else>医疗</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :router="false"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        @select="handleMenuSelect"
      >
        <template v-for="menu in menus" :key="menu.path">
          <el-sub-menu v-if="menu.children && menu.children.length" :index="menu.path">
            <template #title>
              <el-icon><component :is="menu.icon" /></el-icon>
              <span>{{ menu.name }}</span>
            </template>
            <el-menu-item v-for="child in menu.children" :key="child.path" :index="child.path">
              <el-icon><component :is="child.icon" /></el-icon>
              <span>{{ child.name }}</span>
            </el-menu-item>
          </el-sub-menu>
          <el-menu-item v-else :index="menu.path">
            <el-icon><component :is="menu.icon" /></el-icon>
            <span>{{ menu.name }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="layout-header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="isCollapse = !isCollapse">
            <component :is="isCollapse ? 'Expand' : 'Fold'" />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-for="item in breadcrumbs" :key="item.path">{{ item.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <el-avatar :size="32" :src="user?.avatar" />
              <span class="username">{{ user?.name }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <div class="tabs-container">
        <el-tabs
          v-model="activeTab"
          type="card"
          closable
          @tab-change="handleTabChange"
          @tab-remove="handleTabRemove"
        >
          <el-tab-pane
            v-for="tab in tabs"
            :key="tab.path"
            :label="tab.title"
            :name="tab.path"
            :closable="tab.closable"
          >
            <template #label>
              <span class="tab-label">
                <el-icon v-if="tab.icon"><component :is="tab.icon" /></el-icon>
                {{ tab.title }}
              </span>
            </template>
          </el-tab-pane>
        </el-tabs>
        <el-dropdown @command="handleTabsCommand" class="tabs-dropdown">
          <el-button type="primary" size="small">
            <el-icon><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="closeOther">关闭其他</el-dropdown-item>
              <el-dropdown-item command="closeRight">关闭右侧</el-dropdown-item>
              <el-dropdown-item command="closeAll">关闭所有</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
      <el-main class="layout-main">
        <RouterView />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { useTabStore } from '@/store/tabs'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const tabStore = useTabStore()

const isCollapse = ref(false)
const user = computed(() => userStore.user)
const menus = computed(() => userStore.menus)
const tabs = computed(() => tabStore.tabs)
const activeTab = computed({
  get: () => tabStore.activeTab,
  set: (val) => tabStore.setActiveTab(val)
})

const activeMenu = computed(() => route.path)

const breadcrumbs = computed(() => {
  const matched = route.matched.filter(item => item.meta.title)
  return matched.map(item => ({ path: item.path, title: item.meta.title as string }))
})

// 监听路由变化，自动添加标签页
watch(
  () => route.path,
  (path) => {
    const matched = route.matched.find(r => r.path === path)
    if (matched && matched.meta.title) {
      tabStore.addTab({
        path: matched.path,
        title: matched.meta.title as string,
        icon: matched.meta.icon as string,
        closable: matched.path !== '/dashboard'
      })
    }
  },
  { immediate: true }
)

const handleMenuSelect = (path: string) => {
  router.push(path)
}

const handleTabChange = (path: string) => {
  router.push(path)
}

const handleTabRemove = (path: string) => {
  const newPath = tabStore.removeTab(path)
  if (newPath !== route.path) {
    router.push(newPath)
  }
}

const handleTabsCommand = (command: string) => {
  switch (command) {
    case 'closeOther':
      tabStore.closeOtherTabs(route.path)
      break
    case 'closeRight':
      tabStore.closeRightTabs(route.path)
      break
    case 'closeAll':
      tabStore.closeAllTabs()
      router.push('/dashboard')
      break
  }
}

const handleCommand = (command: string) => {
  if (command === 'logout') {
    userStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.layout-aside {
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  transition: width 0.3s;
  overflow: hidden;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
}

.logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  color: #fff;
  font-size: 18px;
  font-weight: bold;
  background: rgba(255, 255, 255, 0.05);
  white-space: nowrap;
  overflow: hidden;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.el-menu {
  border-right: none;
  background-color: transparent !important;
}

.el-menu :deep(.el-menu-item),
.el-menu :deep(.el-sub-menu__title) {
  margin: 4px 8px;
  border-radius: 8px;
  transition: all 0.3s;
}

.el-menu :deep(.el-menu-item:hover),
.el-menu :deep(.el-sub-menu__title:hover) {
  background: rgba(255, 255, 255, 0.1) !important;
}

.el-menu :deep(.el-menu-item.is-active) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  color: #fff !important;
}

.layout-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 21, 41, 0.06);
  padding: 0 20px;
  height: 56px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  color: #666;
  transition: color 0.3s;
}

.collapse-btn:hover {
  color: #409eff;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 5px 10px;
  border-radius: 8px;
  transition: background 0.3s;
}

.user-info:hover {
  background: #f5f7fa;
}

.username {
  color: #333;
  font-weight: 500;
}

.tabs-container {
  display: flex;
  align-items: center;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  padding: 0 15px;
  height: 40px;
}

.tabs-container :deep(.el-tabs) {
  flex: 1;
  height: 40px;
}

.tabs-container :deep(.el-tabs__header) {
  margin: 0;
  height: 40px;
}

.tabs-container :deep(.el-tabs__nav-wrap) {
  height: 40px;
}

.tabs-container :deep(.el-tabs__item) {
  height: 32px;
  line-height: 32px;
  border-radius: 6px 6px 0 0 !important;
  margin-right: 4px;
  transition: all 0.3s;
}

.tabs-container :deep(.el-tabs__item.is-active) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #fff !important;
}

.tabs-container :deep(.el-tabs__item .el-icon-close) {
  color: inherit;
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
}

.tabs-dropdown {
  margin-left: 10px;
}

.layout-main {
  background: #f5f7fa;
  padding: 20px;
  overflow-y: auto;
  min-height: calc(100vh - 96px);
}
</style>
