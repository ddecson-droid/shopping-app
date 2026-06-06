<template>
  <!--
    ★ 面试亮点：商品信息区
    - 组装 BadgeTag、StarRating、PriceDisplay 等子组件
    - 描述文本可折叠/展开
    - 售罄状态全局覆盖
  -->
  <div class="space-y-4">
    <!-- ================================================================
         标签徽章
         ================================================================ -->
    <div v-if="product.tags && product.tags.length > 0" class="flex flex-wrap gap-1">
      <BadgeTag
        v-for="tag in product.tags"
        :key="tag"
        :color="getTagColor(tag)"
        size="md"
      >
        {{ tag }}
      </BadgeTag>
      <!-- 售罄标签 -->
      <BadgeTag v-if="product.stock <= 0" color="hot" size="md">已售罄</BadgeTag>
    </div>

    <!-- ================================================================
         标题
         ================================================================ -->
    <h1 class="text-xl md:text-2xl font-bold text-gray-900 leading-snug">
      {{ product.title }}
    </h1>

    <!-- ================================================================
         价格
         ================================================================ -->
    <div class="flex items-center gap-2">
      <PriceDisplay
        :price="currentPrice"
        :original-price="product.originalPrice"
        size="lg"
        :highlight="product.stock > 0"
      />
    </div>

    <!-- ================================================================
         评分 + 销量
         ================================================================ -->
    <div class="flex items-center gap-3">
      <StarRating :rating="product.rating" size="md" :show-value="true" />
      <span class="text-sm text-gray-400">
        已售 {{ formatSales(product.sales) }}
      </span>
    </div>

    <!-- ================================================================
         商品描述
         ================================================================ -->
    <div class="border-t border-gray-100 pt-4">
      <button
        class="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        @click="showFullDesc = !showFullDesc"
      >
        <span class="font-medium">商品描述</span>
        <svg
          :class="['w-4 h-4 transition-transform', showFullDesc ? 'rotate-180' : '']"
          viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      <transition name="expand">
        <p v-if="showFullDesc" class="mt-3 text-sm text-gray-600 leading-relaxed whitespace-pre-line">
          {{ product.description || '暂无商品描述' }}
        </p>
      </transition>
    </div>

    <!-- ================================================================
         库存信息
         ================================================================ -->
    <div class="flex items-center gap-2 text-sm">
      <span class="text-gray-400">库存：</span>
      <span
        :class="product.stock > 10 ? 'text-green-600' : product.stock > 0 ? 'text-orange-500' : 'text-red-500'"
        class="font-medium"
      >
        {{ product.stock > 0 ? `${product.stock} 件` : '暂时缺货' }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { formatSales } from '@/utils/format'
import BadgeTag from '@/components/atoms/BadgeTag.vue'
import StarRating from '@/components/atoms/StarRating.vue'
import PriceDisplay from '@/components/molecules/PriceDisplay.vue'

const props = defineProps({
  product: {
    type: Object,
    required: true
  },
  /** 当前选中的 SKU（含 price），不传则使用 product.price */
  selectedSku: { type: Object, default: null }
})

// ---- 状态 -----------------------------------------------------------------
const showFullDesc = ref(false)

// ---- Computed -------------------------------------------------------------
const currentPrice = computed(() => {
  return props.selectedSku?.price ?? props.product.price
})

// ---- 工具方法 -------------------------------------------------------------
function getTagColor(tag) {
  const map = {
    '热卖': 'hot', '新品': 'new', '限时优惠': 'limited',
    '品质好物': 'default', '居家好物': 'default'
  }
  return map[tag] || 'default'
}
</script>

<style scoped>
.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}
.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
}
.expand-enter-to,
.expand-leave-from {
  max-height: 500px;
}
</style>
