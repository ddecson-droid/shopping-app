<template>
  <!--
    ★ 面试亮点：商品详情页 — 完整的交互闭环
    - 路由参数驱动数据加载（/product/:id）
    - 骨架屏过渡 → 数据加载完成
    - 底栏粘性固定（sticky bottom bar）
    - 加入购物车 → 抛物线飞入动画 → Header 角标更新
  -->
  <div class="min-h-screen bg-white">
    <!-- ================================================================
         加载态：骨架屏
         ================================================================ -->
    <template v-if="loading">
      <div class="max-w-5xl mx-auto px-4 py-6">
        <div class="grid md:grid-cols-2 gap-8">
          <!-- 图片骨架 -->
          <div class="aspect-square bg-gray-100 rounded-xl skeleton" />
          <!-- 信息骨架 -->
          <div class="space-y-4">
            <div class="flex gap-2">
              <div class="skeleton w-12 h-6 rounded" />
              <div class="skeleton w-12 h-6 rounded" />
            </div>
            <div class="skeleton w-full h-7 rounded" />
            <div class="skeleton w-3/4 h-7 rounded" />
            <div class="skeleton w-32 h-9 rounded" />
            <div class="skeleton w-48 h-5 rounded" />
            <div class="space-y-2 pt-4">
              <div class="skeleton w-full h-4 rounded" />
              <div class="skeleton w-5/6 h-4 rounded" />
              <div class="skeleton w-2/3 h-4 rounded" />
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ================================================================
         错误态
         ================================================================ -->
    <template v-else-if="error">
      <div class="max-w-5xl mx-auto px-4 py-20 text-center">
        <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
        <p class="text-gray-500 mb-4">{{ error }}</p>
        <router-link to="/" class="text-brand-primary hover:underline">← 返回首页</router-link>
      </div>
    </template>

    <!-- ================================================================
         正常内容
         ================================================================ -->
    <template v-else-if="product">
      <div class="max-w-5xl mx-auto px-4 py-6 pb-24">
        <!-- 返回按钮 -->
        <router-link
          to="/"
          class="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 mb-4 transition-colors"
        >
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          返回首页
        </router-link>

        <!-- 主体：图片 + 信息 两栏布局 -->
        <div class="grid md:grid-cols-2 gap-8">
          <!-- 左栏：图片画廊 -->
          <ImageGallery
            :images="product.images"
            :alt="product.title"
          />

          <!-- 右栏：商品信息 -->
          <div class="space-y-6">
            <ProductInfo
              :product="product"
              :selected-sku="selectedSku"
            />

            <!-- 规格选择 -->
            <SkuSelector
              :skus="product.skus"
              @select="onSkuSelect"
            />

            <div class="h-px bg-gray-100" />

            <!-- 数量选择 -->
            <div class="flex items-center gap-3">
              <span class="text-sm text-gray-500">数量</span>
              <QuantitySelector
                :quantity="quantity"
                :max-stock="currentStock"
                @update:quantity="quantity = $event"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- ================================================================
           底部固定购买栏
           ================================================================ -->
      <div
        class="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md
               border-t border-gray-100 px-4 py-3
               flex items-center justify-between gap-4"
      >
        <!-- 小计 -->
        <div class="flex flex-col">
          <span class="text-xs text-gray-400">小计</span>
          <span class="text-lg font-bold text-brand-accent">
            {{ formatPrice(currentPrice * quantity) }}
          </span>
        </div>

        <!-- 加入购物车按钮 -->
        <button
          ref="addToCartBtnRef"
          :class="[
            'add-to-cart-btn flex-1 max-w-xs py-3 rounded-xl font-bold text-sm',
            'transition-all duration-200 active:scale-95',
            product.stock > 0
              ? 'bg-brand-primary text-white hover:bg-brand-primary/90 shadow-lg shadow-brand-primary/20'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          ]"
          :disabled="product.stock <= 0"
          @click="handleAddToCart"
        >
          {{ product.stock > 0 ? '加入购物车' : '已售罄' }}
        </button>
      </div>

      <!-- ================================================================
           抛物线飞入动画组件（Teleport 到 body）
           ================================================================ -->
      <CartFlyAnimation
        ref="flyAnimationRef"
        :product-image="product.image"
        start-selector=".add-to-cart-btn"
        end-selector=".cart-icon"
        :fly-size="40"
        :duration="700"
        @complete="onFlyComplete"
      />
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useCart } from '@/composables/useCart'
import { formatPrice } from '@/utils/format'
import { fetchProductById } from '@/mock/products'
import ImageGallery from '@/components/organisms/ImageGallery.vue'
import ProductInfo from '@/components/organisms/ProductInfo.vue'
import SkuSelector from '@/components/molecules/SkuSelector.vue'
import QuantitySelector from '@/components/molecules/QuantitySelector.vue'
import CartFlyAnimation from '@/components/molecules/CartFlyAnimation.vue'

// ---- 路由 -----------------------------------------------------------------
const route = useRoute()

// ---- 依赖 ----------------------------------------------------------------
const { addToCart, isInCart } = useCart()

// ---- 响应式状态 ---------------------------------------------------------
const loading = ref(true)
const error = ref(null)
const product = ref(null)
const selectedSku = ref(null)
const quantity = ref(1)
const addToCartBtnRef = ref(null)
const flyAnimationRef = ref(null)
const justAdded = ref(false)

// ---- Computed -------------------------------------------------------------
const currentPrice = computed(() => selectedSku.value?.price ?? product.value?.price ?? 0)
const currentStock = computed(() => {
  if (selectedSku.value) return selectedSku.value.stock
  return product.value?.stock ?? 0
})

// ---- 加载商品数据 ---------------------------------------------------------
async function loadProduct() {
  loading.value = true
  error.value = null

  try {
    const id = route.params.id
    if (!id) throw new Error('缺少商品 ID')

    const res = await fetchProductById(id)
    if (res.code === 0) {
      product.value = res.data
      document.title = `${res.data.title} - ShopNow`
    } else {
      throw new Error(res.message || '商品不存在')
    }
  } catch (err) {
    error.value = err.message || '加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

// ---- 规格选择 -------------------------------------------------------------
function onSkuSelect(sku) {
  selectedSku.value = sku
  // 切换规格时重置数量
  quantity.value = 1
}

// ---- 加入购物车 -----------------------------------------------------------

/**
 * ★ 面试亮点：加入购物车的完整流程
 * 1. 构造商品数据
 * 2. 调用 addToCart → 更新 Store
 * 3. 触发飞入动画
 * 4. 动画完成后显示"已加入"反馈
 */
async function handleAddToCart() {
  if (!product.value || product.value.stock <= 0) return

  // 1. 加入购物车（Store 更新）
  const result = addToCart({
    ...product.value,
    productId: product.value.id,  // Mock 数据用 id，Store 期望 productId
    price: currentPrice.value,
    count: quantity.value,
    stock: currentStock.value,
    skuId: selectedSku.value?.id || ''
  })

  if (!result.success) return

  // 2. 触发飞入动画
  if (flyAnimationRef.value) {
    flyAnimationRef.value.fly()
  } else {
    // 动画不可用时直接显示已加入状态
    justAdded.value = true
    setTimeout(() => { justAdded.value = false }, 1500)
  }
}

/** 飞入动画完成回调 */
function onFlyComplete() {
  justAdded.value = true
  setTimeout(() => { justAdded.value = false }, 1500)
}

// ---- 生命周期 -------------------------------------------------------------
onMounted(() => {
  loadProduct()
})

// 监听路由参数变化（同页面切换商品时重新加载）
watch(() => route.params.id, () => {
  loadProduct()
})
</script>
