import { defineStore } from 'pinia'

export interface TabItem {
  path: string
  title: string
  icon?: string
  closable?: boolean
}

interface TabState {
  tabs: TabItem[]
  activeTab: string
}

export const useTabStore = defineStore('tab', {
  state: (): TabState => ({
    tabs: [
      { path: '/dashboard', title: '首页', icon: 'HomeFilled', closable: false }
    ],
    activeTab: '/dashboard'
  }),

  actions: {
    addTab(tab: TabItem) {
      const exists = this.tabs.find(t => t.path === tab.path)
      if (!exists) {
        this.tabs.push({ ...tab, closable: tab.closable !== false })
      }
      this.activeTab = tab.path
    },

    removeTab(path: string) {
      const index = this.tabs.findIndex(t => t.path === path)
      if (index > -1 && this.tabs[index].closable !== false) {
        this.tabs.splice(index, 1)
        if (this.activeTab === path) {
          const lastTab = this.tabs[this.tabs.length - 1]
          this.activeTab = lastTab?.path || '/dashboard'
        }
      }
      return this.activeTab
    },

    setActiveTab(path: string) {
      this.activeTab = path
    },

    closeOtherTabs(path: string) {
      this.tabs = this.tabs.filter(t => t.path === path || t.closable === false)
      this.activeTab = path
    },

    closeAllTabs() {
      this.tabs = this.tabs.filter(t => t.closable === false)
      this.activeTab = '/dashboard'
    },

    closeRightTabs(path: string) {
      const index = this.tabs.findIndex(t => t.path === path)
      if (index > -1) {
        this.tabs = this.tabs.filter((t, i) => i <= index || t.closable === false)
      }
    }
  }
})
