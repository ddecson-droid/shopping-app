<template>
  <!--
    ★ 面试亮点：星级评分组件
    - 使用 SVG 绘制星星（支持小数评分，如 4.7 = 4 颗全星 + 1 颗 70% 填充星）
    - 纯 CSS clip-path 实现半星效果，无需额外图片资源
    - size prop 控制尺寸，适配列表和详情页
  -->
  <div class="inline-flex items-center gap-0.5" :class="sizeClass" role="img" :aria-label="`${rating} 星评价`">
    <svg
      v-for="i in 5"
      :key="i"
      :class="['flex-shrink-0', starSizeClass]"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <!-- 背景星（灰色底） -->
      <path
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        fill="#e5e7eb"
      />
      <!-- 填充星（金色覆盖，clip 控制比例） -->
      <path
        :clip-path="`url(#star-clip-${i})`"
        d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
        :fill="starColor"
      />
      <defs>
        <clipPath :id="`star-clip-${i}`">
          <rect x="0" y="0" :width="`${getStarWidth(i) * 24}px`" height="24" />
        </clipPath>
      </defs>
    </svg>
    <!-- 评分数值（可选显示） -->
    <span v-if="showValue" class="ml-1 text-gray-400">{{ rating.toFixed(1) }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  rating: {
    type: Number,
    default: 0,
    validator: (v) => v >= 0 && v <= 5
  },
  /** 星星颜色（16 进制色值） */
  color: { type: String, default: '#FF6B35' },
  /** 尺寸变体 */
  size: {
    type: String,
    default: 'sm',
    validator: (v) => ['sm', 'md'].includes(v)
  },
  /** 是否显示评分数值 */
  showValue: { type: Boolean, default: true }
})

const starColor = computed(() => props.color)
const starSizeClass = computed(() => props.size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5')
const sizeClass = computed(() => props.size === 'sm' ? 'text-xs' : 'text-sm')

/**
 * ★ 面试亮点：小数评分 → 每颗星的填充比例
 *   如 rating=4.7 → getStarWidth(1~4)=1.0 (全满), getStarWidth(5)=0.7 (70%)
 */
function getStarWidth(starIndex) {
  const floorPart = Math.floor(props.rating)     // 整数部分 = 全满星数
  const decimalPart = props.rating - floorPart   // 小数部分 = 最后半颗的比例

  if (starIndex <= floorPart) return 1.0          // 全满
  if (starIndex === floorPart + 1) return decimalPart // 半星
  return 0                                         // 空星
}
</script>
