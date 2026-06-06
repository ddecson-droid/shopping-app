// useThrottle — 节流组合式函数
// ★ 面试亮点：
// 1. 同样是大厂面试高频手写题的工程落地
// 2. 使用时间戳版（首次立即执行），提供 leading/trailing 选项
//
// 使用场景：无限滚动加载更多、滚动事件监听
//
// @param {import('vue').Ref|Function} source - 响应式值或 getter 函数
// @param {number} interval - 节流间隔（毫秒）
// @param {Object} [options]
// @param {boolean} [options.leading=true]  - 首次是否立即执行
// @param {boolean} [options.trailing=true] - 最后一次是否延迟执行
// @returns {import('vue').Ref}

import { ref, watch, onUnmounted } from 'vue'
export function useThrottle(source, interval = 200, options = {}) {
  const { leading = true, trailing = true } = options

  const throttledValue = ref(
    typeof source === 'function' ? source() : source.value
  )
  let lastTime = leading ? 0 : Date.now()
  let trailingTimer = null

  const update = (val) => {
    const now = Date.now()
    const elapsed = now - lastTime

    if (elapsed >= interval) {
      // 达到节流间隔 → 立即更新
      if (trailingTimer) {
        clearTimeout(trailingTimer)
        trailingTimer = null
      }
      lastTime = now
      throttledValue.value = val
    } else if (trailing) {
      // 未到间隔 → 设置 trailing 定时器，保证最后一次更新不丢失
      if (trailingTimer) clearTimeout(trailingTimer)
      trailingTimer = setTimeout(() => {
        lastTime = Date.now()
        throttledValue.value = val
        trailingTimer = null
      }, interval - elapsed)
    }
  }

  if (typeof source === 'function') {
    watch(source, update, { immediate: true })
  } else {
    watch(source, update, { immediate: true })
  }

  // 清理
  onUnmounted(() => {
    if (trailingTimer) {
      clearTimeout(trailingTimer)
      trailingTimer = null
    }
  })

  return throttledValue
}
