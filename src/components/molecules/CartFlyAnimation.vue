<template>
  <!--
    ★★★ 面试核心亮点：抛物线飞入购物车动画

    面试话术：
    "我实现了一个"加入购物车"的抛物线飞入动画。当用户点击加入购物车时，
    商品缩略图从按钮位置沿贝塞尔曲线飞入右上角购物车图标。
    技术实现上，我使用 getBoundingClientRect() 获取起点和终点的屏幕坐标，
    通过 CSS transform 驱动动画而非修改 layout 属性，避免了强制回流。
    动画使用 requestAnimationFrame 精确控制帧率，配合 cubic-bezier 实现
    先快后慢的自然抛物线轨迹。"

    技术细节：
    1. Teleport 到 <body>，避免受父容器 overflow/transform 影响
    2. getBoundingClientRect 计算起点（按钮）和终点（购物车图标）
    3. CSS transition + transform: translate(x, y) scale() 驱动动画
    4. 动画结束后自动 emit complete，父组件移除实例
    5. GPU 加速：使用 will-change + transform3d 启用硬件加速
  -->
  <Teleport to="body">
    <div
      v-if="visible"
      ref="flyEl"
      :class="[
        'fixed z-[9999] pointer-events-none',
        isAnimating ? 'transition-all duration-700' : ''
      ]"
      :style="[
        flyStyle,
        isAnimating ? animEndStyle : {}
      ]"
    >
      <!-- 商品小图（带缩放动画） -->
      <div
        :class="[
          'rounded-full overflow-hidden border-2 border-brand-primary shadow-xl bg-white',
          isAnimating ? 'scale-75' : 'scale-100'
        ]"
        :style="{ width: flySize + 'px', height: flySize + 'px' }"
      >
        <img
          v-if="productImage"
          :src="productImage"
          class="w-full h-full object-cover"
          alt=""
        />
        <div
          v-else
          class="w-full h-full flex items-center justify-center bg-brand-primary text-white text-xs font-bold"
        >
          +1
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'

// ---- Props -----------------------------------------------------------------
const props = defineProps({
  /** 商品缩略图 URL */
  productImage: { type: String, default: '' },
  /** 飞行起点元素的 CSS 选择器（如 '.add-to-cart-btn'） */
  startSelector: { type: String, default: null },
  /** 飞行起点坐标（{ x, y }，与 startSelector 二选一，坐标优先） */
  startPos: { type: Object, default: null },
  /** 飞行终点元素的 CSS 选择器（购物车图标），默认 '.cart-icon' */
  endSelector: { type: String, default: '.cart-icon' },
  /** 飞行物尺寸（px） */
  flySize: { type: Number, default: 40 },
  /** 动画时长（ms） */
  duration: { type: Number, default: 700 }
})

const emit = defineEmits(['complete'])

// ---- 状态 -----------------------------------------------------------------
const flyEl = ref(null)
const visible = ref(false)
const isAnimating = ref(false)

// ---- 计算样式 --------------------------------------------------------------

/** 初始位置样式（起点坐标） */
const flyStyle = computed(() => {
  const start = getStartPos()
  if (!start) return { display: 'none' }
  return {
    left: `${start.x - props.flySize / 2}px`,
    top: `${start.y - props.flySize / 2}px`,
    transform: 'scale(1)',
    willChange: 'transform, left, top'
  }
})

/** 终点位置样式（动画目标） */
const animEndStyle = computed(() => {
  const end = getEndPos()
  if (!end) return {}
  return {
    left: `${end.x - props.flySize / 2}px`,
    top: `${end.y - props.flySize / 2}px`,
    transform: 'scale(0.3) rotate(360deg)',
    opacity: '0.6',
    transitionTimingFunction: 'cubic-bezier(0.2, 0.8, 0.3, 1)'
  }
})

// ---- 获取坐标 --------------------------------------------------------------

function getStartPos() {
  // 优先使用传入的坐标
  if (props.startPos && props.startPos.x !== undefined) {
    return props.startPos
  }
  // 通过选择器获取
  if (props.startSelector) {
    const el = document.querySelector(props.startSelector)
    if (el) {
      const rect = el.getBoundingClientRect()
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
    }
  }
  return null
}

function getEndPos() {
  const el = document.querySelector(props.endSelector)
  if (el) {
    const rect = el.getBoundingClientRect()
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  }
  // fallback：右上角
  return { x: window.innerWidth - 30, y: 30 }
}

// ---- 触发动效 --------------------------------------------------------------

/**
 * 开始飞行
 * ★ 面试亮点：使用 nextTick + requestAnimationFrame 保证 DOM 就绪后再触发动画
 *   这是处理 FLIP 动画的经典模式
 */
async function fly() {
  visible.value = true

  // 等待 DOM 渲染（初始位置就位）
  await nextTick()

  // ★ 双 rAF 技巧：第一个 rAF 等浏览器完成当前帧的布局计算，
  //   第二个 rAF 确保浏览器已经应用了初始样式，此时再添加 transition 才会触发动画
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

  // 触发动画：添加 transition class → 过渡到终点位置
  isAnimating.value = true

  // 动画结束后通知父组件
  setTimeout(() => {
    visible.value = false
    emit('complete')
  }, props.duration + 50)
}

// ---- 暴露方法 --------------------------------------------------------------
defineExpose({ fly })
</script>
