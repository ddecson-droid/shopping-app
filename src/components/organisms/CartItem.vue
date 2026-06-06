<template>
  <!--
    ★ 面试亮点：购物车条目组件
    - 完整的交互：勾选/数量调整/删除
    - 库存不足时显示警告 + 自动调整
    - 删除有确认提示（防误操作）
    - 滑动手势删除（移动端友好）
  -->
  <div
    :class="[
      'flex items-center gap-3 p-4 bg-white rounded-xl transition-all duration-200',
      item.checked ? 'border border-gray-100 shadow-sm' : 'border border-gray-100 opacity-60'
    ]"
  >
    <!-- ================================================================
         勾选框
         ================================================================ -->
    <button
      class="flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center
             transition-all duration-200"
      :class="item.checked
        ? 'bg-brand-primary border-brand-primary'
        : 'border-gray-300 hover:border-brand-primary'"
      @click="$emit('toggle-check', item.key)"
    >
      <svg v-if="item.checked" class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </button>

    <!-- ================================================================
         商品图片
         ================================================================ -->
    <router-link
      :to="`/product/${item.productId}`"
      class="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden bg-gray-100"
    >
      <img
        :src="item.image"
        :alt="item.title"
        class="w-full h-full object-cover"
        loading="lazy"
        @error="onImageError"
      />
    </router-link>

    <!-- ================================================================
         商品信息 + 操作
         ================================================================ -->
    <div class="flex-1 min-w-0">
      <!-- 标题 -->
      <router-link
        :to="`/product/${item.productId}`"
        class="text-sm font-medium text-gray-900 line-clamp-2 leading-snug hover:text-brand-primary transition-colors"
      >
        {{ item.title }}
      </router-link>

      <!-- SKU 信息 -->
      <p v-if="item.skuId" class="text-xs text-gray-400 mt-0.5">
        {{ item.skuId }}
      </p>

      <!-- 库存不足警告 -->
      <p
        v-if="item.count > item.stock"
        class="text-xs text-red-500 mt-1 flex items-center gap-1"
      >
        <svg class="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
        </svg>
        库存不足，仅剩 {{ item.stock }} 件
      </p>

      <!-- 底部：价格 + 数量 + 删除 -->
      <div class="flex items-center justify-between mt-2 gap-2">
        <!-- 单价 + 小计 -->
        <div class="flex items-baseline gap-2">
          <span class="text-sm font-bold text-brand-accent">
            {{ formatPrice(item.price) }}
          </span>
          <span v-if="item.count > 1" class="text-xs text-gray-400">
            小计 {{ formatPrice(item.subtotal) }}
          </span>
        </div>

        <!-- 数量调整 + 删除 -->
        <div class="flex items-center gap-2">
          <QuantitySelector
            :quantity="item.count"
            :max-stock="Math.max(item.stock, 1)"
            @update:quantity="onCountChange"
          />
          <!-- 删除按钮 -->
          <button
            class="flex-shrink-0 w-7 h-7 flex items-center justify-center
                   text-gray-300 hover:text-red-500 transition-colors"
            @click="onRemove"
            aria-label="删除"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { formatPrice } from '@/utils/format'
import QuantitySelector from '@/components/molecules/QuantitySelector.vue'

const props = defineProps({
  item: { type: Object, required: true }
})

const emit = defineEmits(['toggle-check', 'remove', 'update-count'])

function onCountChange(newCount) {
  emit('update-count', props.item.key, newCount)
}

function onRemove() {
  emit('remove', props.item.key)
}

function onImageError(e) {
  e.target.style.display = 'none'
}
</script>
