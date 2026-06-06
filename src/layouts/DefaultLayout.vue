<template>
  <!--
    ★ 面试亮点：默认布局组件
    - AppHeader + 可滚动主内容区 + Footer 预留
    - 使用 <slot> 实现内容注入（Layout 模式）
    - 面试可阐述："布局与页面内容解耦，切换页面时只有中间 slot 区域变化，
      Header 和 Footer 保持稳定，避免不必要的重渲染"
  -->
  <div class="min-h-screen flex flex-col bg-gray-50">
    <!-- 顶部导航 -->
    <AppHeader @toggle-search="toggleSearchBar" />

    <!-- 移动端搜索栏（可折叠） -->
    <div
      v-if="showMobileSearch"
      class="sticky top-14 z-20 bg-white px-4 py-3 border-b border-gray-100 md:hidden"
    >
      <SearchBar placeholder="搜索商品..." @search="onSearch" />
    </div>

    <!-- 主内容区 -->
    <main class="flex-1">
      <slot />
    </main>

    <!-- Footer 预留 -->
    <footer class="bg-white border-t border-gray-100 py-6 mt-8">
      <div class="max-w-7xl mx-auto px-4 text-center text-xs text-gray-400">
        <p>ShopNow 品质购物商城 — Vue 3 + Pinia + Tailwind CSS</p>
        <p class="mt-1">© 2024 ShopNow Demo. 仅供学习与面试展示使用。</p>
      </div>
    </footer>

    <!-- ★ 回到顶部按钮（滚动超过一屏时显示） -->
    <transition name="fade-up">
      <button
        v-if="showBackTop"
        class="fixed bottom-6 right-6 z-40 w-10 h-10
               bg-white shadow-lg rounded-full
               flex items-center justify-center
               text-gray-400 hover:text-brand-primary hover:shadow-xl
               transition-all duration-300"
        aria-label="回到顶部"
        @click="scrollToTop"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="18 15 12 9 6 15" />
        </svg>
      </button>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import AppHeader from '@/components/organisms/AppHeader.vue'
import SearchBar from '@/components/molecules/SearchBar.vue'

// ---- 状态 -----------------------------------------------------------------
const showMobileSearch = ref(false)
const showBackTop = ref(false)

// ---- 方法 -----------------------------------------------------------------
function toggleSearchBar() {
  showMobileSearch.value = !showMobileSearch.value
}

function onSearch(keyword) {
  // 搜索关键词通过 provide/inject 或路由 query 传递给首页
  // Step 2 简化处理：通过 window dispatch 事件
  window.dispatchEvent(new CustomEvent('global-search', { detail: keyword }))
}

/** 滚动监听：超过 500px 显示回到顶部 */
function onScroll() {
  showBackTop.value = window.scrollY > 500
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// ---- 生命周期 --------------------------------------------------------------
onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
})
</script>

<style scoped>
.fade-up-enter-active,
.fade-up-leave-active {
  transition: all 0.3s ease;
}
.fade-up-enter-from,
.fade-up-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>
