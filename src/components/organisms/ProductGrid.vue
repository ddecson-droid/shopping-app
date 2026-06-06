<template>
  <!--
    ★ 面试亮点：商品网格 + 无限滚动
    - 骨架屏 → 商品列表 无缝切换（通过 isFirstLoad 判断）
    - IntersectionObserver 哨兵元素驱动无限加载
    - 响应式网格：1列(手机) → 2列(平板) → 3列(桌面)
    - 空状态处理："没有找到相关商品"
  -->
  <section>
    <!-- ================================================================
         商品网格
         ================================================================ -->
    <div
      class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4
             gap-3 md:gap-4"
    >
      <!-- 骨架屏（首次加载中或数据未到达时一直显示） -->
      <ProductCardSkeleton
        v-for="i in skeletonCount"
        v-show="productStore.isFirstLoad"
        :key="'skeleton-' + i"
      />

      <!-- 真实商品卡片 -->
      <ProductCard
        v-for="product in productStore.list"
        :key="product.id"
        :product="product"
      />
    </div>

    <!-- ================================================================
         空状态
         ================================================================ -->
    <div
      v-if="!productStore.isFirstLoad && !productStore.loading && productStore.list.length === 0"
      class="flex flex-col items-center justify-center py-20 text-gray-400"
    >
      <svg class="w-20 h-20 mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
        <circle cx="11" cy="11" r="8" />
        <path d="M21 21l-4.35-4.35" />
      </svg>
      <p class="text-lg font-medium text-gray-500 mb-1">没有找到相关商品</p>
      <p class="text-sm">试试更换分类或搜索关键词</p>
    </div>

    <!-- ================================================================
         加载更多状态
         ================================================================ -->
    <!-- 加载中（非首次） -->
    <div
      v-if="!productStore.isFirstLoad && productStore.loading"
      class="flex items-center justify-center gap-2 py-8 text-gray-400"
    >
      <svg class="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
      <span class="text-sm">加载中...</span>
    </div>

    <!-- 已到底 -->
    <div
      v-if="!productStore.pagination.hasMore && productStore.list.length > 0"
      class="flex items-center justify-center gap-3 py-8 text-gray-300"
    >
      <div class="flex-1 h-px bg-gray-200 max-w-24" />
      <span class="text-xs">已经到底了</span>
      <div class="flex-1 h-px bg-gray-200 max-w-24" />
    </div>

    <!-- 加载失败重试 -->
    <div
      v-if="productStore.error"
      class="flex flex-col items-center justify-center py-8 text-gray-400"
    >
      <p class="text-sm mb-3">加载失败：{{ productStore.error }}</p>
      <button
        class="px-6 py-2 bg-brand-primary text-white text-sm rounded-full
               hover:bg-brand-primary/90 transition-colors"
        @click="retry"
      >
        点击重试
      </button>
    </div>

    <!-- ================================================================
         ★ 核心：IntersectionObserver 哨兵元素
         当此 div 进入视口时，触发加载更多
         ================================================================ -->
    <div
      v-if="productStore.canLoadMore"
      ref="sentinelRef"
      class="h-10"
    />
  </section>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useProductStore } from '@/stores/product'
import { useLazyLoad } from '@/composables/useLazyLoad'
import ProductCard from '@/components/molecules/ProductCard.vue'
import ProductCardSkeleton from '@/components/molecules/ProductCardSkeleton.vue'

// ---- 依赖 ----------------------------------------------------------------
const productStore = useProductStore()

// ---- 哨兵元素 ref ---------------------------------------------------------
const { targetRef: sentinelRef, isIntersecting, disconnect } = useLazyLoad({
  rootMargin: '300px',  // ★ 提前 300px 触发，用户无感知预加载
  threshold: 0
})

// ---- 骨架屏数量（首次加载展示 8 个） ---------------------------------------
const skeletonCount = 8

// ---- 监听哨兵进入视口 → 加载下一页 -----------------------------------------
watch(isIntersecting, (intersecting) => {
  if (intersecting && productStore.canLoadMore) {
    productStore.fetchProductList()  // 不传 reset，累加模式
  }
})

// ---- 当所有数据加载完毕 → 断开 Observer ------------------------------------
watch(() => productStore.pagination.hasMore, (hasMore) => {
  if (!hasMore) {
    disconnect()
  }
})

// ---- 重试 -----------------------------------------------------------------
function retry() {
  productStore.error = null
  productStore.fetchProductList()
}

// ---- 暴露 -----------------------------------------------------------------
defineExpose({ retry })
</script>
