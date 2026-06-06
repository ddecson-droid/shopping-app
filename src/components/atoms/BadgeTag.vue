<template>
  <!--
    ★ 面试亮点：标签徽章原子组件
    - 通过 color prop 映射不同语义色（热卖=红，新品=蓝，折扣=绿）
    - size 支持 sm/md，适配不同场景（列表卡片 vs 详情页）
    - 使用语义化 Tailwind class，而非硬编码色值
  -->
  <span
    :class="[
      'inline-flex items-center justify-center font-medium tracking-wide',
      sizeClass,
      colorClass
    ]"
  >
    <slot />
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  /**
   * 颜色主题
   * 'hot' — 热卖红色
   * 'new' — 新品蓝色
   * 'discount' — 折扣绿色
   * 'limited' — 限时优惠橙色
   */
  color: {
    type: String,
    default: 'hot',
    validator: (v) => ['hot', 'new', 'discount', 'limited', 'default'].includes(v)
  },
  /** 尺寸 */
  size: {
    type: String,
    default: 'sm',
    validator: (v) => ['sm', 'md'].includes(v)
  }
})

const colorClass = computed(() => {
  const map = {
    hot:      'bg-red-50 text-red-500 border border-red-200',
    new:      'bg-blue-50 text-blue-500 border border-blue-200',
    discount: 'bg-green-50 text-green-500 border border-green-200',
    limited:  'bg-orange-50 text-orange-500 border border-orange-200',
    default:  'bg-gray-50 text-gray-500 border border-gray-200'
  }
  return map[props.color] || map.default
})

const sizeClass = computed(() => {
  return props.size === 'sm'
    ? 'text-[10px] px-1.5 py-0.5 rounded-sm leading-none'
    : 'text-xs px-2 py-0.5 rounded leading-none'
})
</script>
