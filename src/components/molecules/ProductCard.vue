<template>
  <!--
    ★ 面试亮点：商品卡片分子组件
    - 图片懒加载（loading="lazy" + 加载失败 fallback）
    - 库存感知：售罄商品显示遮罩 + "已售罄"标签，禁用加入购物车
    - @click 跳转详情页（编程式导航 + 路由传参）
    - 标签徽章复用 BadgeTag 原子组件
  -->
  <div
    class="group bg-white rounded-xl overflow-hidden shadow-sm
           hover:shadow-md hover:-translate-y-1
           transition-all duration-300 cursor-pointer
           relative"
    @click="goToDetail"
  >
    <!-- ================================================================
         图片区域
         ================================================================ -->
    <div class="relative aspect-square overflow-hidden bg-gray-100">
      <!-- 商品图片（原生 loading="lazy"） -->
      <img
        :src="product.image"
        :alt="product.title"
        loading="lazy"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        @error="onImageError"
      />

      <!-- 图片加载失败 fallback -->
      <div
        v-if="imageFailed"
        class="absolute inset-0 flex items-center justify-center bg-gray-100"
      >
        <svg class="w-12 h-12 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </div>

      <!-- ★ 售罄遮罩 -->
      <div
        v-if="product.stock <= 0"
        class="absolute inset-0 bg-black/40 flex items-center justify-center"
      >
        <span class="text-white font-bold text-lg tracking-wider bg-black/50 px-4 py-1.5 rounded-full">
          已售罄
        </span>
      </div>

      <!-- 折扣角标 -->
      <div
        v-if="product.discount > 0 && product.stock > 0"
        class="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold
               px-1.5 py-0.5 rounded-md leading-none"
      >
        -{{ product.discount }}%
      </div>
    </div>

    <!-- ================================================================
         信息区域
         ================================================================ -->
    <div class="p-3 space-y-1.5">
      <!-- 标签徽章 -->
      <div v-if="product.tags && product.tags.length > 0" class="flex flex-wrap gap-1">
        <BadgeTag
          v-for="tag in product.tags"
          :key="tag"
          :color="getTagColor(tag)"
          size="sm"
        >
          {{ tag }}
        </BadgeTag>
      </div>

      <!-- 商品标题（最多 2 行） -->
      <h3 class="text-sm font-medium text-gray-900 line-clamp-2 leading-snug min-h-[2.5rem]">
        {{ product.title }}
      </h3>

      <!-- 评分 -->
      <StarRating :rating="product.rating" size="sm" :show-value="true" />

      <!-- 价格行 -->
      <div class="flex items-baseline gap-1.5 pt-1">
        <span class="text-lg font-bold text-brand-accent">
          {{ formatPrice(product.price) }}
        </span>
        <span v-if="product.originalPrice > product.price" class="text-xs text-gray-400 line-through">
          {{ formatPrice(product.originalPrice) }}
        </span>
      </div>

      <!-- 销量 -->
      <p class="text-[11px] text-gray-400">
        已售 {{ formatSales(product.sales) }}
      </p>
    </div>

    <!-- ================================================================
         加入购物车按钮（hover 时显示）
         ================================================================ -->
    <button
      v-if="product.stock > 0"
      class="absolute bottom-3 right-3 w-8 h-8
             bg-brand-primary text-white rounded-full
             flex items-center justify-center
             opacity-0 group-hover:opacity-100
             transform translate-y-2 group-hover:translate-y-0
             transition-all duration-300
             hover:bg-brand-primary/90 active:scale-90
             shadow-lg z-10"
      :title="isInCartCheck ? '已在购物车中' : '加入购物车'"
      @click.stop="handleAddToCart"
    >
      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCart } from '@/composables/useCart'
import { formatPrice, formatSales } from '@/utils/format'
import BadgeTag from '@/components/atoms/BadgeTag.vue'
import StarRating from '@/components/atoms/StarRating.vue'

// ---- Props ----------------------------------------------------------------
const props = defineProps({
  product: {
    type: Object,
    required: true,
    validator: (p) => p.id && p.title && typeof p.price === 'number'
  }
})

// ---- 响应式 ---------------------------------------------------------------
const router = useRouter()
const { addToCart, isInCart } = useCart()
const imageFailed = ref(false)

// ---- Computed -------------------------------------------------------------
const isInCartCheck = computed(() => isInCart(props.product.id))

// ---- 方法 -----------------------------------------------------------------

/** 跳转商品详情 */
function goToDetail() {
  router.push({ name: 'ProductDetail', params: { id: props.product.id } })
}

/** 加入购物车 */
function handleAddToCart() {
  if (props.product.stock <= 0) return

  const result = addToCart({ ...props.product, productId: props.product.id })
  if (result.success) {
    // ★ 面试亮点：加入购物车后触发微交互 — 按钮短暂变绿对勾
    //   这个动画在此组件内部自闭环，不依赖外部状态
    //   (动画代码将在 Step 3 中完善)
  }
}

/** 图片加载失败 fallback */
function onImageError() {
  imageFailed.value = true
}

/** 标签 → 颜色映射（可扩展为常量文件） */
function getTagColor(tag) {
  const map = {
    '热卖': 'hot',
    '新品': 'new',
    '限时优惠': 'limited',
    '品质好物': 'default',
    '居家好物': 'default'
  }
  return map[tag] || 'default'
}
</script>
