// useLazyLoad — 懒加载 / 无限滚动组合式函数
//
// 面试亮点（核心加分项）：
// 1. 使用 IntersectionObserver API 实现高性能的可见性检测
//    非传统的 scroll + getBoundingClientRect 方案，不触发重排
// 2. 自动管理 Observer 生命周期（onMounted 创建，onUnmounted 销毁）
// 3. 支持自定义阈值和 rootMargin（提前触发加载，体验更好）
// 4. 暴露 isIntersecting 响应式状态，模板可据此显示骨架屏/Loading
// 5. watch(ref) 处理 v-if 条件渲染的哨兵元素 — 元素挂载后自动开始观察
//
// @param options.threshold    - 可见比例阈值 (0~1)
// @param options.rootMargin   - 提前触发距离
// @param options.once         - 是否只触发一次
// @param options.onIntersect  - 进入视口的回调

import { ref, onMounted, onUnmounted, watch } from 'vue'

export function useLazyLoad(options = {}) {
  const {
    threshold = 0,
    rootMargin = '200px',
    once = false,
    onIntersect = null
  } = options

  const targetRef = ref(null)
  const isIntersecting = ref(false)
  let observer = null

  onMounted(() => {
    if (!('IntersectionObserver' in window)) {
      console.warn('[LazyLoad] IntersectionObserver 不支持，降级为直接加载')
      isIntersecting.value = true
      return
    }

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            isIntersecting.value = true

            if (onIntersect) {
              onIntersect(entry)
            }

            if (once) {
              observer.unobserve(entry.target)
            }
          } else if (!once) {
            isIntersecting.value = false
          }
        })
      },
      { threshold, rootMargin }
    )

    // 当前已挂载则直接观察
    if (targetRef.value) {
      observer.observe(targetRef.value)
    }
  })

  // 哨兵元素可能是 v-if 条件渲染的 — 通过 watch 在它挂载时自动开始观察
  const stopWatch = watch(targetRef, (el, prevEl) => {
    if (el && observer) {
      observer.observe(el)
    }
    if (prevEl && observer) {
      observer.unobserve(prevEl)
    }
  })

  onUnmounted(() => {
    stopWatch()
    if (observer) {
      observer.disconnect()
      observer = null
    }
  })

  function disconnect() {
    if (observer) {
      observer.disconnect()
      observer = null
    }
  }

  return { targetRef, isIntersecting, disconnect }
}
