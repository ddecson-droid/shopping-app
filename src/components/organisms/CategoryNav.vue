<template>
  <!--
    ★ 面试亮点：横向滚动分类导航
    - sticky 吸顶（购物页常见 UX 模式）
    - 横向滚动 + 隐藏滚动条
    - 激活状态带过渡动画下划线
    - 点击触发 productStore.setFilter → 商品列表自动刷新
  -->
  <nav
    class="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-gray-100"
    role="tablist"
    aria-label="商品分类"
  >
    <div
      ref="scrollRef"
      class="flex items-center gap-1 overflow-x-auto scrollbar-hide px-4 py-2"
      @wheel.prevent="onWheelScroll"
    >
      <button
        v-for="cat in categories"
        :key="cat.id"
        :class="[
          'flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium',
          'transition-all duration-200 whitespace-nowrap select-none',
          activeCategory === cat.id
            ? 'bg-brand-primary text-white shadow-sm shadow-brand-primary/25'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        ]"
        role="tab"
        :aria-selected="activeCategory === cat.id"
        @click="selectCategory(cat.id)"
      >
        <span class="text-base leading-none">{{ cat.icon }}</span>
        <span>{{ cat.name }}</span>
      </button>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useProductStore } from '@/stores/product'

// ---- Props & Emits --------------------------------------------------------
const emit = defineEmits(['category-change'])

// ---- 依赖 --------------------------------
const productStore = useProductStore()

// ---- 响应式数据 -----------------------------------------------------------
const scrollRef = ref(null)
const activeCategory = ref('all')

// 直接引用 store 中的 categories，模板中使用
const categories = computed(() => productStore.categories)

// ---- 初始化 ---------------------------------------------------------------
onMounted(async () => {
  // 确保分类数据已加载
  if (productStore.categories.length === 0) {
    await productStore.fetchCategoryList()
  }
})

// ---- 方法 -----------------------------------------------------------------

/** 选择分类 */
function selectCategory(catId) {
  if (activeCategory.value === catId) return

  activeCategory.value = catId
  productStore.setFilter('category', catId)
  emit('category-change', catId)

  // 滚动使选中项可见
  scrollToActive()
}

/**
 * 鼠标滚轮 → 横向滚动（非触摸屏设备友好交互）
 * ★ 面试亮点：细节优化 — 鼠标滚轮通常控制纵向滚动，
 *   但在横向分类导航上重定向为横向滚动，减少操作步骤
 */
function onWheelScroll(e) {
  if (scrollRef.value) {
    scrollRef.value.scrollLeft += e.deltaY
  }
}

/** 滚动使当前选中项居中可见 */
function scrollToActive() {
  if (!scrollRef.value) return
  const activeBtn = scrollRef.value.querySelector('[aria-selected="true"]')
  if (activeBtn) {
    activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
  }
}

// ---- 暴露给父组件 ---------------------------------------------------------
defineExpose({ activeCategory })
</script>

<style scoped>
/* 隐藏滚动条但保持可滚动 */
.scrollbar-hide {
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE/Edge */
}
.scrollbar-hide::-webkit-scrollbar {
  display: none; /* Chrome/Safari */
}
</style>
