<template>
  <!--
    ★ 面试亮点：顶部导航栏
    - 固定吸顶（sticky）+ 毛玻璃背景（backdrop-blur）
    - 购物车角标：读取 useCart().itemCount，数量变化时触发弹跳动画
    - Logo + 搜索入口 + 购物车图标 三栏布局
  -->
  <header
    class="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-gray-100"
  >
    <div class="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
      <!-- Logo -->
      <router-link to="/" class="flex-shrink-0 flex items-center gap-1.5 select-none">
        <div class="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center">
          <span class="text-white font-bold text-sm">S</span>
        </div>
        <span class="text-lg font-bold text-gray-900 tracking-tight">ShopNow</span>
      </router-link>

      <!-- 右侧操作区 -->
      <div class="flex items-center gap-3">
        <!--
          搜索入口（移动端显示搜索图标，点击展开搜索栏）
          当前 Step 2 先做图标占位，Step 3+ 实现搜索展开
        -->
        <button
          class="w-9 h-9 flex items-center justify-center rounded-full
                 text-gray-500 hover:bg-gray-100 hover:text-gray-700
                 transition-colors"
          aria-label="搜索"
          @click="$emit('toggle-search')"
        >
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
        </button>

        <!-- 购物车入口 -->
        <router-link
          to="/cart"
          class="cart-icon relative w-9 h-9 flex items-center justify-center rounded-full
                 text-gray-500 hover:bg-gray-100 hover:text-gray-700
                 transition-colors"
          aria-label="购物车"
        >
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>

          <!-- ★ 购物车角标（数量气泡） -->
          <transition name="badge-pop">
            <span
              v-if="itemCount > 0"
              :key="itemCount"
              class="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px]
                     flex items-center justify-center
                     bg-red-500 text-white text-[10px] font-bold
                     rounded-full px-1 leading-none
                     shadow-sm animate-cart-bounce"
            >
              {{ itemCount > 99 ? '99+' : itemCount }}
            </span>
          </transition>
        </router-link>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useCart } from '@/composables/useCart'

defineEmits(['toggle-search'])

const { itemCount } = useCart()

// itemCount 已经是 computed ref
</script>

<style scoped>
/* 角标弹入动画 */
.badge-pop-enter-active {
  animation: popIn 0.3s cubic-bezier(0.68, -0.55, 0.27, 1.55);
}
@keyframes popIn {
  0% { transform: scale(0); }
  100% { transform: scale(1); }
}
</style>
