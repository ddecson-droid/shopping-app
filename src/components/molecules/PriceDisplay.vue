<template>
  <!--
    ★ 面试亮点：价格展示组件
    - 支持 sm/md/lg 三档尺寸，适配列表页/详情页/结算页
    - 自动计算折扣百分比
    - 使用品牌色系（accent 翠绿用于价格）
  -->
  <div :class="['flex items-baseline', size === 'lg' ? 'gap-3' : 'gap-1.5']">
    <!-- 现价 -->
    <span :class="[priceClass, { 'text-brand-accent': highlight }]">
      {{ formatPrice(price, { showSymbol: true }) }}
    </span>

    <!-- 原价（划线） -->
    <span
      v-if="originalPrice && originalPrice > price"
      :class="[originalPriceClass, 'text-gray-400 line-through']"
    >
      {{ formatPrice(originalPrice, { showSymbol: true }) }}
    </span>

    <!-- 折扣标签 -->
    <span
      v-if="discountPercent > 0 && showDiscountBadge"
      class="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold
             leading-none bg-red-50 text-red-500 border border-red-200"
    >
      -{{ discountPercent }}%
    </span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { formatPrice } from '@/utils/format'

const props = defineProps({
  /** 现价 */
  price: { type: Number, required: true },
  /** 原价（划线价） */
  originalPrice: { type: Number, default: null },
  /** 尺寸变体 */
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md', 'lg'].includes(v)
  },
  /** 是否高亮价格（绿色） */
  highlight: { type: Boolean, default: true },
  /** 是否显示折扣角标 */
  showDiscountBadge: { type: Boolean, default: true }
})

// 折扣百分比（自动计算）
const discountPercent = computed(() => {
  if (!props.originalPrice || props.originalPrice <= props.price) return 0
  return Math.round((1 - props.price / props.originalPrice) * 100)
})

const priceClass = computed(() => {
  const map = { sm: 'text-base font-bold', md: 'text-xl font-bold', lg: 'text-3xl font-bold' }
  return map[props.size]
})

const originalPriceClass = computed(() => {
  const map = { sm: 'text-xs', md: 'text-sm', lg: 'text-lg' }
  return map[props.size]
})
</script>
