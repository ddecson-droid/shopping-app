<template>
  <!--
    ★ 面试亮点：购物车页面
    - 顶部编辑/完成模式切换
    - 全选/取消全选 + 反选
    - 底部合计 + 结算按钮
    - 路由守卫拦截（结算按钮 → 检查登录态 → 弹出登录弹窗）
    - 空购物车引导
    - LocalStorage 自动同步（Pinia persist 插件）
  -->
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-2xl mx-auto px-4 py-6 pb-24">
      <!-- ================================================================
           页面标题栏
           ================================================================ -->
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-xl font-bold text-gray-900">
          购物车
          <span v-if="cartItems.length > 0" class="text-base font-normal text-gray-400 ml-1">
            ({{ cartItems.length }})
          </span>
        </h1>
        <button
          v-if="cartItems.length > 0"
          class="text-sm text-gray-500 hover:text-red-500 transition-colors"
          @click="handleClear"
        >
          {{ editMode ? '清空' : '管理' }}
        </button>
      </div>

      <!-- ================================================================
           库存不足全局警告
           ================================================================ -->
      <div
        v-if="stockWarnings.length > 0"
        class="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-2"
      >
        <svg class="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
        </svg>
        <p class="text-sm text-orange-700">
          有 {{ stockWarnings.length }} 件商品库存不足，数量已自动调整为最大可购数
        </p>
      </div>

      <!-- ================================================================
           全选栏
           ================================================================ -->
      <div
        v-if="cartItems.length > 0"
        class="flex items-center gap-3 p-3 bg-white rounded-xl mb-3 border border-gray-100"
      >
        <button
          class="flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
          :class="isAllSelected
            ? 'bg-brand-primary border-brand-primary'
            : 'border-gray-300'"
          @click="toggleSelectAll()"
        >
          <svg v-if="isAllSelected" class="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </button>
        <span class="text-sm text-gray-600 flex-1">
          全选
          <span class="text-gray-400 text-xs">(已选 {{ checkedCount }} 件)</span>
        </span>
        <button
          v-if="checkedCount > 0"
          class="text-xs text-red-400 hover:text-red-600 transition-colors"
          @click="removeChecked"
        >
          删除选中
        </button>
      </div>

      <!-- ================================================================
           商品列表
           ================================================================ -->
      <div v-if="cartItems.length > 0" class="space-y-3">
        <CartItem
          v-for="item in cartItems"
          :key="item.key"
          :item="item"
          @toggle-check="toggleItemCheck"
          @remove="handleRemove"
          @update-count="handleUpdateCount"
        />
      </div>

      <!-- ================================================================
           空购物车
           ================================================================ -->
      <div
        v-else
        class="flex flex-col items-center justify-center py-20 text-center"
      >
        <svg class="w-24 h-24 text-gray-200 mb-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1">
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
        <h2 class="text-lg font-medium text-gray-500 mb-2">购物车是空的</h2>
        <p class="text-sm text-gray-400 mb-6">快去挑选心仪的商品吧</p>
        <router-link
          to="/"
          class="px-8 py-2.5 bg-brand-primary text-white rounded-full font-medium
                 hover:bg-brand-primary/90 transition-colors shadow-lg shadow-brand-primary/20"
        >
          去逛逛
        </router-link>
      </div>
    </div>

    <!-- ================================================================
         底部结算栏（有商品时显示）
         ================================================================ -->
    <div
      v-if="cartItems.length > 0"
      class="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md
             border-t border-gray-100 px-4 py-3"
    >
      <div class="max-w-2xl mx-auto flex items-center justify-between gap-4">
        <!-- 合计 -->
        <div class="flex flex-col">
          <span class="text-xs text-gray-400">
            合计
            <span v-if="checkedCount > 0">({{ checkedCount }} 件)</span>
          </span>
          <span class="text-xl font-bold text-brand-accent">
            {{ formatPrice(totalAmount) }}
          </span>
        </div>

        <!-- 结算按钮 -->
        <button
          :class="[
            'px-8 py-3 rounded-xl font-bold text-sm transition-all duration-200',
            checkedCount > 0
              ? 'bg-brand-primary text-white hover:bg-brand-primary/90 shadow-lg shadow-brand-primary/20 active:scale-95'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          ]"
          :disabled="checkedCount === 0"
          @click="goToCheckout"
        >
          {{ checkedCount > 0 ? `去结算` : '请选择商品' }}
        </button>
      </div>
    </div>

    <!-- ================================================================
         登录弹窗（路由守卫触发）
         ================================================================ -->
    <LoginModal
      ref="loginModalRef"
      :redirect-path="redirectPath"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCart } from '@/composables/useCart'
import { useUserStore } from '@/stores/user'
import { formatPrice } from '@/utils/format'
import CartItem from '@/components/organisms/CartItem.vue'
import LoginModal from '@/components/organisms/LoginModal.vue'

// ---- 依赖 ----------------------------------------------------------------
const router = useRouter()
const userStore = useUserStore()
const {
  cartItems,
  itemCount,
  totalAmount,
  isAllSelected,
  stockWarnings,
  toggleItemCheck,
  toggleSelectAll,
  removeFromCart,
  updateItemCount,
  clearAll
} = useCart()

// ---- 状态 -----------------------------------------------------------------
const editMode = ref(false)
const loginModalRef = ref(null)
const redirectPath = ref('')

// ---- Computed -------------------------------------------------------------
const checkedCount = computed(() => cartItems.value.filter((i) => i.checked).length)

// ---- 方法 -----------------------------------------------------------------

function handleUpdateCount(key, count) {
  updateItemCount(key, count)
}

function handleRemove(key) {
  removeFromCart(key)
}

function removeChecked() {
  clearAll(true) // 只清空已勾选的
}

function handleClear() {
  if (editMode.value) {
    // 清空整个购物车
    if (cartItems.value.length > 0 && confirm('确定要清空购物车吗？')) {
      clearAll(false)
    }
    editMode.value = false
  } else {
    editMode.value = true
  }
}

/**
 * ★ 面试亮点：结算按钮 — 路由守卫式登录拦截
 * 1. 检查是否有勾选商品
 * 2. 检查是否有库存不足的商品
 * 3. 检查是否已登录 → 未登录弹出登录弹窗
 * 4. 登录成功后自动跳转到结算页
 */
function goToCheckout() {
  if (checkedCount.value === 0) return

  // 检查是否有库存不足的已勾选商品
  const hasStockIssue = cartItems.value.some(
    (item) => item.checked && item.count > item.stock
  )
  if (hasStockIssue) {
    alert('部分商品库存不足，请调整数量后再结算')
    return
  }

  // 登录检查
  if (!userStore.isLoggedIn) {
    redirectPath.value = '/checkout'
    loginModalRef.value?.open()
    return
  }

  router.push('/checkout')
}
</script>
