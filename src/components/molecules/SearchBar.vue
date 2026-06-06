<template>
  <!--
    ★ 面试亮点：集成了 useDebounce 的搜索框
    - 用户输入停止 300ms 后才 emit 搜索关键词
    - 自带清除按钮
    - 聚焦时边框高亮过渡动画（品牌色 ring）
  -->
  <div class="relative w-full">
    <!-- 搜索图标 -->
    <svg
      class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
      viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35" />
    </svg>

    <!-- 输入框 -->
    <input
      ref="inputRef"
      v-model="inputText"
      type="text"
      :placeholder="placeholder"
      class="w-full pl-9 pr-9 py-2.5 bg-gray-100 rounded-xl
             text-sm text-gray-900 placeholder-gray-400
             border border-transparent
             focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary
             transition-all duration-200"
      @focus="onFocus"
      @blur="onBlur"
    />

    <!-- 清除按钮（有内容时显示） -->
    <button
      v-if="inputText"
      class="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4
             flex items-center justify-center
             text-gray-400 hover:text-gray-600 transition-colors"
      @click="clearInput"
      aria-label="清除搜索"
    >
      <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
      </svg>
    </button>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useDebounce } from '@/composables/useDebounce'

// ---- Props & Emits -------------------------------------------------------
const props = defineProps({
  /** 占位提示文字 */
  placeholder: { type: String, default: '搜索商品...' },
  /** 防抖延迟（毫秒），默认 300 */
  debounceDelay: { type: Number, default: 300 }
})

const emit = defineEmits(['search', 'focus', 'blur'])

// ---- 响应式状态 ----------------------------------------------------------
const inputText = ref('')
const isFocused = ref(false)

// ★ 核心：防抖后的搜索关键词
const debouncedText = useDebounce(inputText, props.debounceDelay)

// 监听防抖值变化 → emit search
watch(debouncedText, (val) => {
  emit('search', val)
})

// ---- 方法 -----------------------------------------------------------------
function clearInput() {
  inputText.value = ''
}

function onFocus() {
  isFocused.value = true
  emit('focus')
}

function onBlur() {
  isFocused.value = false
  emit('blur')
}
</script>
