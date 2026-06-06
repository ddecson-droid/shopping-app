<template>
  <!--
    ★ 面试亮点：首页视图 — 组件编排层
    - 只负责组合和布局，业务逻辑在 Store/Composable 中
    - 模板清晰可读：Banner → 搜索 → 分类 → 商品列表
    - 布局由 App.vue 的 DefaultLayout 全局提供
  -->
    <div class="max-w-7xl mx-auto px-4 pb-8">
      <!-- ================================================================
           Step 1: Banner 轮播
           ================================================================ -->
      <section class="mt-4 mb-6">
        <BannerCarousel
          :banners="bannerData"
          aspect-ratio="2.5 / 1"
          :auto-play-interval="4000"
          @banner-click="handleBannerClick"
        />
      </section>

      <!-- ================================================================
           Step 2: 搜索栏（桌面端常驻，移动端在 Header 中折叠）
           ================================================================ -->
      <section class="mb-5 hidden md:block">
        <SearchBar
          placeholder="搜索你想要的商品..."
          :debounce-delay="300"
          @search="handleSearch"
        />
      </section>

      <!-- ================================================================
           Step 3: 分类导航
           ================================================================ -->
      <section class="-mx-4 mb-6">
        <CategoryNav @category-change="handleCategoryChange" />
      </section>

      <!-- ================================================================
           Step 4: 商品网格（骨架屏 + 无限滚动）
           ================================================================ -->
      <section>
        <ProductGrid ref="productGridRef" />
      </section>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProductStore } from '@/stores/product'
import BannerCarousel from '@/components/organisms/BannerCarousel.vue'
import CategoryNav from '@/components/organisms/CategoryNav.vue'
import SearchBar from '@/components/molecules/SearchBar.vue'
import ProductGrid from '@/components/organisms/ProductGrid.vue'

// ---- 依赖 ----------------------------------------------------------------
const router = useRouter()
const productStore = useProductStore()

// ---- Refs ----------------------------------------------------------------
const productGridRef = ref(null)

// ---- Banner 数据 ---------------------------------------------------------
/**
 * ★ 面试亮点：Banner 数据使用静态配置 + Mock 图片
 *   正式环境中会从后端 CMS/运营平台获取，支持动态配置
 *   这里使用 picsum 占位图模拟运营 Banner
 */
const bannerData = [
  {
    id: 1,
    
    title: '夏日焕新季',
    subtitle: '全场低至 5 折 · 限时特惠',
    bgColor: '#fef2f2',
    link: '/product/1'
  },
  {
    id: 2,
    
    title: '数码好物节',
    subtitle: '蓝牙耳机 · 智能手表 满减特惠',
    bgColor: '#eff6ff',
    link: '/product/3'
  },
  {
    id: 3,
    
    title: '品质生活馆',
    subtitle: '居家好物 · 匠心之选',
    bgColor: '#f0fdf4',
    link: '/product/4'
  }
]

// ---- 事件处理 ------------------------------------------------------------

/** 搜索关键词 */
function handleSearch(keyword) {
  if (keyword && keyword.trim()) {
    productStore.setFilter('keyword', keyword.trim())
  }
}

/** 分类切换 */
function handleCategoryChange(catId) {
  // CategoryNav 内部已调用 productStore.setFilter
  // 此处可以做额外的埋点/统计
  console.log('[Home] 分类切换:', catId)
}

/** Banner 点击 — 跳转商品详情或活动页 */
function handleBannerClick(banner) {
  if (banner.link) {
    router.push(banner.link)
  }
}

/** 全局搜索事件（来自 AppHeader 移动端搜索） */
function onGlobalSearch(e) {
  if (e.detail) {
    handleSearch(e.detail)
  }
}

// ---- 生命周期 -------------------------------------------------------------
onMounted(async () => {
  // 监听全局搜索事件
  window.addEventListener('global-search', onGlobalSearch)

  // ★ 首次加载：获取分类和第一页商品
  //   确保分类数据先到（导航先渲染），商品数据后到（骨架屏 → 商品列表过渡）
  await productStore.fetchCategoryList()
  await productStore.fetchProductList(true)
})

onUnmounted(() => {
  window.removeEventListener('global-search', onGlobalSearch)
})
</script>
