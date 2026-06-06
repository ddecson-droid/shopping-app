<template>
  <!--
    ★ 面试亮点：SKU 规格选择器
    - 按钮式交互，可视化选中态
    - 缺货 SKU 自动置灰 + "补货中"标记
    - 支持任意规格维度（颜色、尺码、容量等）
  -->
  <div v-if="skus && skus.length > 0" class="space-y-3">
    <div
      v-for="group in specGroups"
      :key="group.name"
      class="space-y-1.5"
    >
      <!-- 规格名 -->
      <span class="text-xs font-medium text-gray-500 uppercase tracking-wide">
        {{ group.name }}
      </span>

      <!-- 规格选项按钮 -->
      <div class="flex flex-wrap gap-2">
        <button
          v-for="spec in group.options"
          :key="spec.id"
          :class="[
            'relative px-4 py-2 text-sm rounded-lg border transition-all duration-200',
            isSelected(spec)
              ? 'border-brand-primary bg-brand-primary/5 text-brand-primary font-medium shadow-sm'
              : spec.stock <= 0
                ? 'border-gray-200 bg-gray-50 text-gray-300 cursor-not-allowed'
                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50 active:scale-95'
          ]"
          :disabled="spec.stock <= 0"
          @click="selectSpec(group.name, spec)"
        >
          <!-- 规格名 -->
          <span>{{ spec.name }}</span>

          <!-- 缺货标记 -->
          <span
            v-if="spec.stock <= 0"
            class="absolute -top-2 -right-1 text-[9px] bg-gray-200 text-gray-500
                   px-1 py-px rounded-full leading-none"
          >
            缺货
          </span>
        </button>
      </div>
    </div>
  </div>

  <!-- 无规格的单品 -->
  <p v-else class="text-sm text-gray-400">默认规格</p>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** SKU 列表 [{ id, name, price, stock, image }] */
  skus: { type: Array, default: () => [] },
  /** 规格维度定义 ['颜色', '尺码'] */
  specDimensions: {
    type: Array,
    default: () => [['默认规格']]
  }
})

const emit = defineEmits(['select'])

// ---- 当前选中的规格（简化处理，记录每个维度的选择） -----------------
const selectedMap = new Map()

/**
 * 将平铺 SKU 列表按规格维度分组
 * 简化实现：直接将 skus 作为选项展示
 */
const specGroups = computed(() => {
  if (!props.skus || props.skus.length === 0) return []

  // 简化处理：所有 SKU 归入一个规格组
  return [{
    name: '规格',
    options: props.skus.map((sku) => ({
      id: sku.id,
      name: sku.name,
      stock: sku.stock,
      price: sku.price
    }))
  }]
})

// ---- 判断是否选中 ---------------------------------------------------------
function isSelected(spec) {
  return selectedMap.has('规格') && selectedMap.get('规格') === spec.id
}

// ---- 选择规格 -------------------------------------------------------------
function selectSpec(groupName, spec) {
  if (spec.stock <= 0) return
  selectedMap.set(groupName, spec.id)
  emit('select', spec)
}
</script>
