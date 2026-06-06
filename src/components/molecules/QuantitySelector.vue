<template>
  <!--
    ★ 面试亮点：数量选择器
    - 完整的边界条件处理：最小 1 / 最大库存 / 最大 99
    - 按钮 disabled 状态由库存实时决定
    - 使用 CSS transition 实现按钮 active 缩放反馈
  -->
  <div class="inline-flex items-center border border-gray-200 rounded-lg overflow-hidden">
    <!-- 减少按钮 -->
    <button
      :class="[
        'w-9 h-9 flex items-center justify-center text-lg transition-colors select-none',
        quantity <= 1
          ? 'text-gray-300 cursor-not-allowed bg-gray-50'
          : 'text-gray-600 hover:bg-gray-100 active:bg-gray-200'
      ]"
      :disabled="quantity <= 1"
      @click="decrease"
      aria-label="减少数量"
    >
      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </button>

    <!-- 数量显示 -->
    <div class="w-11 h-9 flex items-center justify-center text-sm font-medium text-gray-900 bg-white border-x border-gray-200 select-none">
      {{ quantity }}
    </div>

    <!-- 增加按钮 -->
    <button
      :class="[
        'w-9 h-9 flex items-center justify-center text-lg transition-colors select-none',
        quantity >= maxStock || quantity >= 99
          ? 'text-gray-300 cursor-not-allowed bg-gray-50'
          : 'text-gray-600 hover:bg-gray-100 active:bg-gray-200'
      ]"
      :disabled="quantity >= maxStock || quantity >= 99"
      @click="increase"
      aria-label="增加数量"
    >
      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'

// ---- Props & Emits ---------------------------------------------------------
const props = defineProps({
  /** 当前数量 */
  quantity: { type: Number, required: true },
  /** 最大库存（上限） */
  maxStock: { type: Number, default: 99 }
})

const emit = defineEmits(['update:quantity'])

// ---- 方法 -----------------------------------------------------------------

/**
 * 减少 1
 * ★ 边界条件：quantity <= 1 时按钮 disabled，不执行
 */
function decrease() {
  if (props.quantity <= 1) return
  emit('update:quantity', props.quantity - 1)
}

/**
 * 增加 1
 * ★ 边界条件：不能超过库存上限，也不能超过 99
 */
function increase() {
  const max = Math.min(props.maxStock, 99)
  if (props.quantity >= max) return
  emit('update:quantity', props.quantity + 1)
}
</script>
