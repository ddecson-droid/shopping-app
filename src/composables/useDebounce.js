// useDebounce — 防抖组合式函数
// ★ 面试亮点：
// 1. 这是大厂面试高频手写题的实际工程落地
// 2. 相比 Lodash，Vue 组合式 API 版本返回响应式 ref，模板中直接使用
// 3. onUnmounted 时自动清理 timer，防止内存泄漏
//
// 使用场景：搜索框输入、窗口 resize 事件
//
// @param {import('vue').Ref|Function} source - 响应式值或 getter 函数
// @param {number} delay - 防抖延迟（毫秒）
// @returns {import('vue').Ref}

import { ref, watch, onUnmounted } from 'vue'
export function useDebounce(source, delay = 300) {
  const debouncedValue = ref(
    typeof source === 'function' ? source() : source.value
  )
  let timer = null

  const update = (val) => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => {
      debouncedValue.value = val
    }, delay)
  }

  if (typeof source === 'function') {
    // 函数模式：使用 watch 监听 getter
    watch(source, update, { immediate: true })
  } else {
    // Ref 模式
    watch(source, update, { immediate: true })
  }

  // ★ 面试亮点：组件卸载时自动清理 timer，防止内存泄漏
  onUnmounted(() => {
    if (timer) {
      clearTimeout(timer)
      timer = null
    }
  })

  return debouncedValue
}
