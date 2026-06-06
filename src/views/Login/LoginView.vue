<template>
  <!--
    ★ 面试亮点：登录页面 — 路由守卫的落地页
    - query.redirect 参数记录来源页面，登录成功自动回跳
    - 与 LoginModal 共用相同的登录逻辑
  -->
  <div class="min-h-screen bg-gray-50 flex items-center justify-center px-4">
    <div class="bg-white rounded-2xl shadow-lg w-full max-w-sm p-8">
      <!-- Logo -->
      <router-link to="/" class="flex items-center justify-center gap-1.5 mb-8">
        <div class="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center">
          <span class="text-white font-bold text-lg">S</span>
        </div>
        <span class="text-2xl font-bold text-gray-900">ShopNow</span>
      </router-link>

      <h1 class="text-xl font-bold text-gray-900 mb-6 text-center">登录</h1>

      <form class="space-y-4" @submit.prevent="handleLogin">
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1.5">手机号 / 邮箱</label>
          <input
            v-model="account"
            type="text"
            placeholder="请输入手机号或邮箱"
            class="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm
                   border border-gray-200 focus:border-brand-primary focus:ring-2
                   focus:ring-brand-primary/20 transition-all outline-none"
          />
        </div>

        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1.5">密码</label>
          <input
            v-model="password"
            type="password"
            placeholder="请输入密码"
            class="w-full px-4 py-3 bg-gray-50 rounded-xl text-sm
                   border border-gray-200 focus:border-brand-primary focus:ring-2
                   focus:ring-brand-primary/20 transition-all outline-none"
          />
        </div>

        <p v-if="loginError" class="text-xs text-red-500">{{ loginError }}</p>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3 bg-brand-primary text-white rounded-xl font-bold
                 hover:bg-brand-primary/90 transition-colors active:scale-[0.98]
                 disabled:opacity-60 disabled:cursor-wait"
        >
          {{ loading ? '登录中...' : '登录' }}
        </button>

        <p class="text-xs text-gray-400 text-center pt-2">
          此为 Demo 演示，输入任意账号密码即可登录
        </p>
      </form>

      <!-- 返回首页 -->
      <router-link
        to="/"
        class="block text-center text-sm text-gray-400 hover:text-brand-primary mt-6 transition-colors"
      >
        ← 返回首页继续浏览
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const userStore = useUserStore()

const loading = ref(false)
const account = ref('')
const password = ref('')
const loginError = ref('')

async function handleLogin() {
  if (!account.value.trim()) { loginError.value = '请输入账号'; return }
  if (!password.value.trim()) { loginError.value = '请输入密码'; return }

  loading.value = true
  loginError.value = ''

  try {
    await new Promise((resolve) => setTimeout(resolve, 800))

    const mockUser = {
      id: 'user_' + Date.now(),
      nickname: account.value.split('@')[0] || '用户' + Date.now().toString(36).slice(-4),
      avatar: '',
      phone: account.value.includes('1') ? account.value : '138****0000'
    }
    const mockToken = 'token_' + Date.now()

    // ★ 面试亮点：登录成功后跳回 redirect 参数指定的页面
    const redirect = route.query.redirect || '/'
    await userStore.login(mockToken, mockUser, redirect)
  } catch {
    loginError.value = '登录失败，请稍后重试'
  } finally {
    loading.value = false
  }
}
</script>
