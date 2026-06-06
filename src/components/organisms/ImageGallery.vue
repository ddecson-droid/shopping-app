<template>
  <!--
    ★ 面试亮点：商品图片画廊
    - 主图大图 + 底部缩略图导航
    - 缩略图高亮选中态
    - 主图切换淡入淡出过渡
    - 缩略图横向滚动（鼠标滚轮重定向）
  -->
  <div class="space-y-3">
    <!-- ================================================================
         主图展示区
         ================================================================ -->
    <div class="relative aspect-square bg-gray-50 rounded-xl overflow-hidden">
      <transition name="img-fade" mode="out-in">
        <img
          :key="activeIndex"
          :src="currentImage"
          :alt="alt"
          class="w-full h-full object-cover cursor-zoom-in"
          @click="onMainImageClick"
        />
      </transition>

      <!-- 无图 fallback -->
      <div
        v-if="images.length === 0"
        class="absolute inset-0 flex items-center justify-center text-gray-300"
      >
        <svg class="w-16 h-16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
      </div>

      <!-- 图片计数指示器 -->
      <div
        v-if="images.length > 1"
        class="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white
               text-xs px-2 py-1 rounded-full"
      >
        {{ activeIndex + 1 }} / {{ images.length }}
      </div>
    </div>

    <!-- ================================================================
         缩略图导航条
         ================================================================ -->
    <div
      v-if="images.length > 1"
      ref="thumbScrollRef"
      class="flex gap-2 overflow-x-auto scrollbar-hide pb-1"
      @wheel.prevent="onWheelScroll"
    >
      <button
        v-for="(img, index) in images"
        :key="index"
        :class="[
          'flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200',
          activeIndex === index
            ? 'border-brand-primary shadow-sm shadow-brand-primary/25'
            : 'border-transparent opacity-60 hover:opacity-100 hover:border-gray-300'
        ]"
        @click="activeIndex = index"
      >
        <img
          :src="img"
          :alt="`${alt} - 图片 ${index + 1}`"
          class="w-full h-full object-cover"
          loading="lazy"
        />
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  /** 图片 URL 数组 */
  images: { type: Array, default: () => [] },
  /** alt 文本 */
  alt: { type: String, default: '商品图片' }
})

const emit = defineEmits(['click'])

// ---- 状态 -----------------------------------------------------------------
const activeIndex = ref(0)
const thumbScrollRef = ref(null)

// ---- Computed -------------------------------------------------------------
const currentImage = computed(() => {
  return props.images[activeIndex.value] || ''
})

// ---- 方法 -----------------------------------------------------------------

function onMainImageClick() {
  emit('click', { index: activeIndex.value, image: currentImage.value })
}

/** 鼠标滚轮 → 缩略图横向滚动 */
function onWheelScroll(e) {
  if (thumbScrollRef.value) {
    thumbScrollRef.value.scrollLeft += e.deltaY
  }
}
</script>

<style scoped>
/* 主图淡入淡出 */
.img-fade-enter-active,
.img-fade-leave-active {
  transition: opacity 0.3s ease;
}
.img-fade-enter-from,
.img-fade-leave-to {
  opacity: 0;
}

/* 隐藏滚动条 */
.scrollbar-hide {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}
</style>
