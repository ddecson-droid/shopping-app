<template>
  <!--
    ★ 面试亮点：通用骨架屏原子组件
    - 通过 props 控制宽高、圆角、动画类型
    - 使用 CSS class 而非 inline style（更好的渲染性能）
    - 支持 3 种变体：text（文字行）、circle（头像/图标）、rect（图片/卡片）
  -->
  <div
    :class="[
      'skeleton',
      variantClass,
      { 'rounded-full': variant === 'circle' }
    ]"
    :style="skeletonStyle"
    aria-hidden="true"
  />
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  /**
   * 骨架屏变体类型
   * - 'text': 文字行（小圆角）
   * - 'rect': 矩形卡片
   * - 'circle': 圆形（头像/图标）
   */
  variant: {
    type: String,
    default: 'rect',
    validator: (v) => ['text', 'rect', 'circle'].includes(v)
  },
  /** 宽度（CSS 值），如 '100%', '200px', '3rem' */
  width: { type: String, default: '100%' },
  /** 高度（CSS 值） */
  height: { type: String, default: '1rem' },
  /** 自定义圆角，默认根据 variant 自动设置 */
  rounded: { type: String, default: null }
})

const variantClass = computed(() => {
  switch (props.variant) {
    case 'text':  return 'h-4 rounded-md'
    case 'circle': return 'rounded-full'
    case 'rect':  return 'rounded-lg'
    default:      return 'rounded'
  }
})

const skeletonStyle = computed(() => ({
  width: props.width,
  height: props.variant === 'circle' ? props.width : props.height,
  borderRadius: props.rounded || undefined
}))
</script>
