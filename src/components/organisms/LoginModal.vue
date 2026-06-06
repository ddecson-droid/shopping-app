<template>
  <!--
    ★ 面试亮点：登录弹窗 — 路由守卫的 UI 载体
    - Teleport 到 body，避免 z-index 层级问题
    - 点击遮罩关闭 / ESC 关闭
    - 登录成功后自动跳回目标页面（redirectPath）
    - 防止背景滚动（打开时 body overflow: hidden）
  -->
  <Teleport to="body">
    <transition name="modal-fade">
      <div
        v-if="visible"
        class="fixed inset-0 z-[9998] flex items-center justify-center p-4"
        @click.self="close"
        @keydown.escape="close"
      >
        <!-- 遮罩 -->
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" />

        <!-- 弹窗主体 -->
        <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 z-10">
          <!-- 关闭按钮 -->
          <button
            class="absolute top-4 right-4 w-7 h-7 flex items-center justify-center
                   text-gray-300 hover:text-gray-600 transition-colors"
            @click="close"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          <!-- 标题 -->
          <h2 class="text-xl font-bold text-gray-900 mb-6 text-center">
            登录后即可结算
          </h2>

          <!-- 简化登录表单 -->
          <form class="space-y-4" @submit.prevent="handleLogin">
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">手机号 / 邮箱</label>
              <input
                v-model="account"
                type="text"
                placeholder="请输入手机号或邮箱"
                class="w-full px-4 py-2.5 bg-gray-50 rounded-xl text-sm
                       border border-gray-200 focus:border-brand-primary focus:ring-2
                       focus:ring-brand-primary/20 transition-all outline-none"
              />
            </div>

            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">密码</label>
              <input
                v-model="password"
                type="password"
                placeholder="请输入密码"
                class="w-full px-4 py-2.5 bg-gray-50 rounded-xl text-sm
                       border border-gray-200 focus:border-brand-primary focus:ring-2
                       focus:ring-brand-primary/20 transition-all outline-none"
              />
            </div>

            <!-- 错误提示 -->
            <p v-if="loginError" class="text-xs text-red-500">{{ loginError }}</p>

            <!-- 登录按钮 -->
            <button
              type="submit"
              :disabled="loading"
              class="w-full py-3 bg-brand-primary text-white rounded-xl font-bold
                     hover:bg-brand-primary/90 transition-colors active:scale-[0.98]
                     disabled:opacity-60 disabled:cursor-wait"
            >
              {{ loading ? '登录中...' : '立即登录' }}
            </button>

            <!-- 提示 -->
            <p class="text-xs text-gray-400 text-center">
              此为 Demo 演示，输入任意账号密码即可登录
            </p>
          </form>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useUserStore } from '@/stores/user'

// ---- Props ----------------------------------------------------------------
const props = defineProps({
  /** 登录成功后跳转路径 */
  redirectPath: { type: String, default: '/' }
})

// ---- 依赖 ----------------------------------------------------------------
const userStore = useUserStore()

// ---- 状态 -----------------------------------------------------------------
const visible = ref(false)
const loading = ref(false)
const account = ref('')
const password = ref('')
const loginError = ref('')

// ---- 方法 -----------------------------------------------------------------

function open() {
  visible.value = true
  // 阻止背景滚动
  document.body.style.overflow = 'hidden'
}

function close() {
  visible.value = false
  document.body.style.overflow = ''
  // 重置表单
  loginError.value = ''
}

/**
 * 登录处理
 * ★ 面试亮点：登录成功后自动跳转回之前被拦截的页面
 */
async function handleLogin() {
  if (!account.value.trim()) {
    loginError.value = '请输入账号'
    return
  }
  if (!password.value.trim()) {
    loginError.value = '请输入密码'
    return
  }

  loading.value = true
  loginError.value = ''

  try {
    // Mock 登录 — 模拟 800ms 网络延迟
    await new Promise((resolve) => setTimeout(resolve, 800))

    // 模拟用户数据
    const mockUser = {
      id: 'user_' + Date.now(),
      nickname: account.value.split('@')[0] || '用户' + Date.now().toString(36).slice(-4),
      avatar: '',
      phone: account.value.includes('1') ? account.value : '138****0000'
    }
    const mockToken = 'token_' + Date.now() + '_' + Math.random().toString(36).slice(2)

    // 登录
    await userStore.login(mockToken, mockUser, props.redirectPath)
    close()
  } catch (err) {
    loginError.value = '登录失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

// 暴露 open/close 方法
defineExpose({ open, close })

// 监听 visible 确保清理
watch(visible, (val) => {
  if (!val) {
    document.body.style.overflow = ''
  }
})
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}
.modal-fade-enter-active > div:last-child,
.modal-fade-leave-active > div:last-child {
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
.modal-fade-enter-from > div:last-child,
.modal-fade-leave-to > div:last-child {
  transform: scale(0.95) translateY(8px);
}
</style>
