<template>
  <!--
    ★ 面试亮点：轮播 Banner 有机体组件
    - 纯 Vue + CSS 实现，零第三方轮播库依赖（包体积优化）
    - 自动播放 + hover 暂停 + 触摸滑动
    - 底部指示器（可点击跳转）
    - transform + transition 实现平滑动画
    - 面试可阐述："我没有直接用 Swiper 等第三方库，而是基于 Vue 的
      transition 和 CSS transform 手写了一套轻量轮播，打包体积仅 ~2KB"
  -->
  <div
    class="relative w-full overflow-hidden rounded-2xl bg-gray-100"
    :style="{ aspectRatio: aspectRatio }"
    @mouseenter="pauseAutoPlay"
    @mouseleave="resumeAutoPlay"
    @touchstart="onTouchStart"
    @touchend="onTouchEnd"
  >
    <!-- ================================================================
         轮播轨道
         ================================================================ -->
    <div
      class="flex h-full transition-transform duration-500 ease-out will-change-transform"
      :style="{ transform: `translateX(-${currentIndex * 100}%)` }"
    >
      <div
        v-for="(banner, index) in banners"
        :key="index"
        class="w-full h-full flex-shrink-0 relative cursor-pointer"
        :style="{ backgroundColor: banner.bgColor || '#f3f4f6' }"
        @click="onBannerClick(banner)"
      >
        <!-- Banner 图片 -->
        <img
          v-if="banner.image"
          :src="banner.image"
          :alt="banner.title"
          class="w-full h-full object-cover"
          loading="eager"
        />

        <!-- 文字叠加层（可选） -->
        <div
          v-if="banner.title"
          class="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/60 to-transparent"
        >
          <h2 class="text-white text-xl font-bold mb-1">{{ banner.title }}</h2>
          <p v-if="banner.subtitle" class="text-white/80 text-sm">{{ banner.subtitle }}</p>
        </div>
      </div>
    </div>

    <!-- ================================================================
         左右箭头（大屏幕才显示）
         ================================================================ -->
    <button
      class="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2
             w-9 h-9 bg-white/80 backdrop-blur-sm rounded-full
             items-center justify-center shadow-md
             hover:bg-white transition-colors"
      @click="prev"
      aria-label="上一张"
    >
      <svg class="w-4 h-4 text-gray-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <polyline points="15 18 9 12 15 6" />
      </svg>
    </button>
    <button
      class="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2
             w-9 h-9 bg-white/80 backdrop-blur-sm rounded-full
             items-center justify-center shadow-md
             hover:bg-white transition-colors"
      @click="next"
      aria-label="下一张"
    >
      <svg class="w-4 h-4 text-gray-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </button>

    <!-- ================================================================
         底部指示器圆点
         ================================================================ -->
    <div class="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
      <button
        v-for="(banner, index) in banners"
        :key="`dot-${index}`"
        :class="[
          'w-2 h-2 rounded-full transition-all duration-300',
          index === currentIndex
            ? 'bg-white w-6 shadow-md'
            : 'bg-white/50 hover:bg-white/75'
        ]"
        :aria-label="`切换到第 ${index + 1} 张`"
        @click="goTo(index)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'

// ---- Props ----------------------------------------------------------------
const props = defineProps({
  /** Banner 数据 [{ image, title?, subtitle?, bgColor?, link? }] */
  banners: {
    type: Array,
    required: true,
    default: () => []
  },
  /** 宽高比，如 '2.5 / 1'、'16 / 9' */
  aspectRatio: { type: String, default: '2.5 / 1' },
  /** 自动播放间隔（毫秒），0 = 不自动播放 */
  autoPlayInterval: { type: Number, default: 5000 }
})

const emit = defineEmits(['banner-click'])

// ---- 状态 -----------------------------------------------------------------
const currentIndex = ref(0)
const touchStartX = ref(0)
let autoTimer = null

// ---- Computed -------------------------------------------------------------
const bannerCount = computed(() => props.banners.length)

// ---- 方法 -----------------------------------------------------------------
function next() {
  currentIndex.value = (currentIndex.value + 1) % bannerCount.value
}

function prev() {
  currentIndex.value = (currentIndex.value - 1 + bannerCount.value) % bannerCount.value
}

function goTo(index) {
  currentIndex.value = index
  // 手动点击指示器时重置自动播放计时器
  resetAutoTimer()
}

function onBannerClick(banner) {
  emit('banner-click', banner)
}

// ---- 自动播放 --------------------------------------------------------------
function startAutoPlay() {
  if (props.autoPlayInterval <= 0 || bannerCount.value <= 1) return
  autoTimer = setInterval(next, props.autoPlayInterval)
}

function pauseAutoPlay() {
  if (autoTimer) clearInterval(autoTimer)
}

function resumeAutoPlay() {
  if (autoTimer) clearInterval(autoTimer)
  startAutoPlay()
}

function resetAutoTimer() {
  pauseAutoPlay()
  startAutoPlay()
}

// ---- 触摸滑动 --------------------------------------------------------------
function onTouchStart(e) {
  touchStartX.value = e.touches[0].clientX
  pauseAutoPlay()
}

function onTouchEnd(e) {
  const deltaX = touchStartX.value - e.changedTouches[0].clientX
  const threshold = 50 // 滑动超过 50px 视为切换

  if (deltaX > threshold) {
    next()
  } else if (deltaX < -threshold) {
    prev()
  }
  resumeAutoPlay()
}

// ---- 生命周期 --------------------------------------------------------------
onMounted(() => {
  startAutoPlay()
})

onUnmounted(() => {
  if (autoTimer) clearInterval(autoTimer)
})
</script>
