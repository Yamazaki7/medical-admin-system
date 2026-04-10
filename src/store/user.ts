import { defineStore } from 'pinia'
import { login, getMenus } from '@/api'
import type { User, MenuItem } from '@/types'

interface UserState {
  token: string
  user: User | null
  menus: MenuItem[]
}

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    token: localStorage.getItem('token') || '',
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    menus: JSON.parse(localStorage.getItem('menus') || '[]')
  }),

  actions: {
    async loginAction(username: string, password: string) {
      const res = await login({ username, password })
      if (res.code === 200) {
        this.token = res.data.token
        this.user = res.data.user
        localStorage.setItem('token', res.data.token)
        localStorage.setItem('user', JSON.stringify(res.data.user))

        // 获取菜单
        const menuRes = await getMenus(res.data.user.role)
        if (menuRes.code === 200) {
          this.menus = menuRes.data
          localStorage.setItem('menus', JSON.stringify(menuRes.data))
        }
        return true
      }
      return false
    },

    logout() {
      this.token = ''
      this.user = null
      this.menus = []
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('menus')
    },

    checkAuth() {
      return !!this.token && !!this.user
    }
  }
})
