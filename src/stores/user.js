/**
 * 用户 Store — Pinia 状态管理
 *
 * 管理用户登录状态、个人信息、Token 持久化
 * ★ 面试亮点：登录成功后自动跳回之前被拦截的页面（配合路由守卫）
 */

import { defineStore } from 'pinia'
import { storage } from '@/utils/storage'

export const useUserStore = defineStore('user', {
  persist: {
    key: 'user',
    storage: window.localStorage,
    // 只持久化 token 和基本信息，不持久化临时状态
    pick: ['token', 'userInfo']
  },

  state: () => ({
    token: null,
    userInfo: null,       // { id, nickname, avatar, phone }
    isLoggedIn: false,    // 派生自 token，不持久化
    showLoginModal: false // 登录弹窗显示状态
  }),

  getters: {
    /**
     * 用户昵称（未登录显示默认值）
     */
    displayName: (state) => {
      return state.userInfo?.nickname || '未登录'
    },

    /**
     * 用户头像（未登录显示默认头像）
     */
    avatarUrl: (state) => {
      return state.userInfo?.avatar || ''
    }
  },

  actions: {
    /**
     * 设置登录状态
     * ★ 面试亮点：登录成功后触发 redirect 跳转
     *
     * @param {string} token    - JWT Token
     * @param {Object} userInfo - 用户信息
     * @param {string} [redirect] - 登录成功后跳转路径（来自路由守卫的 query 参数）
     */
    async login(token, userInfo, redirect = null) {
      this.token = token
      this.userInfo = userInfo
      this.isLoggedIn = true
      this.showLoginModal = false

      // 登录成功后跳转
      if (redirect) {
        const { default: router } = await import('@/router')
        router.replace(redirect)
      }
    },

    /**
     * 退出登录
     */
    logout() {
      this.token = null
      this.userInfo = null
      this.isLoggedIn = false
      // 退出时清空购物车？根据产品需求决定，这里保留购物车数据
    },

    /**
     * 打开登录弹窗
     */
    openLoginModal() {
      this.showLoginModal = true
    },

    /**
     * 关闭登录弹窗
     */
    closeLoginModal() {
      this.showLoginModal = false
    },

    /**
     * 刷新时从 localStorage 恢复登录状态
     * 在 App.vue 的 onMounted 中调用
     */
    restoreSession() {
      if (this.token) {
        this.isLoggedIn = true
      }
    }
  }
})
