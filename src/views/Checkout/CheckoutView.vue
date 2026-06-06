<template>
  <!--
    ★ 面试亮点：结算/确认订单页面
    - 路由守卫保护（未登录跳转登录页）
    - 展示已勾选商品汇总
    - 显示用户信息（来自 Store）
    - 提交订单 → 清空已购商品 → 跳转成功页
  -->
  <div class="min-h-screen bg-gray-50">
    <div class="max-w-2xl mx-auto px-4 py-6 pb-24">
      <!-- 标题 + 返回 -->
      <div class="flex items-center gap-3 mb-6">
        <button
          class="w-8 h-8 flex items-center justify-center rounded-full
                 bg-white border border-gray-200 text-gray-400 hover:text-gray-600"
          @click="$router.back()"
        >
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <h1 class="text-xl font-bold text-gray-900">确认订单</h1>
      </div>

      <!-- 无商品 -->
      <div v-if="checkedItems.length === 0" class="text-center py-16">
        <p class="text-gray-400 mb-4">没有待结算的商品</p>
        <router-link to="/cart" class="text-brand-primary hover:underline">← 返回购物车</router-link>
      </div>

      <template v-else>
        <!-- ================================================================
             收货地址（Mock）
             ================================================================ -->
        <div class="bg-white rounded-xl p-4 mb-4 border border-gray-100">
          <div class="flex items-center gap-2 mb-2">
            <svg class="w-4 h-4 text-brand-primary" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
            </svg>
            <span class="text-sm font-medium text-gray-700">收货地址</span>
          </div>
          <div class="text-sm text-gray-900">
            <p class="font-medium">{{ userStore.displayName }} <span class="text-gray-400 font-normal">138****0000</span></p>
            <p class="text-gray-500 mt-0.5">广东省深圳市南山区科技园南路 88 号 深圳湾创新大厦</p>
          </div>
        </div>

        <!-- ================================================================
             商品列表
             ================================================================ -->
        <div class="bg-white rounded-xl border border-gray-100 overflow-hidden mb-4">
          <div
            v-for="item in checkedItems"
            :key="item.key"
            class="flex items-center gap-3 p-4 border-b border-gray-50 last:border-b-0"
          >
            <img
              :src="item.image"
              :alt="item.title"
              class="w-16 h-16 rounded-lg object-cover bg-gray-100"
            />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 line-clamp-1">{{ item.title }}</p>
              <p class="text-xs text-gray-400 mt-0.5">× {{ item.count }}</p>
            </div>
            <span class="text-sm font-bold text-brand-accent whitespace-nowrap">
              {{ formatPrice(item.subtotal) }}
            </span>
          </div>
        </div>

        <!-- ================================================================
             费用明细
             ================================================================ -->
        <div class="bg-white rounded-xl p-4 border border-gray-100 space-y-2 mb-4">
          <div class="flex justify-between text-sm text-gray-500">
            <span>商品小计</span>
            <span>{{ formatPrice(totalPriceAll) }}</span>
          </div>
          <div class="flex justify-between text-sm text-gray-500">
            <span>运费</span>
            <span class="text-green-600">免运费</span>
          </div>
          <div class="border-t border-gray-100 pt-2 flex justify-between">
            <span class="font-bold text-gray-900">实付金额</span>
            <span class="text-xl font-bold text-brand-accent">{{ formatPrice(totalPriceAll) }}</span>
          </div>
        </div>

        <!-- ================================================================
             提交订单
             ================================================================ -->
        <div class="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md
                    border-t border-gray-100 px-4 py-3 z-30">
          <div class="max-w-2xl mx-auto flex items-center justify-between gap-4">
            <div class="text-sm text-gray-500">
              共 {{ checkedItems.length }} 件 · <span class="text-brand-accent font-bold">{{ formatPrice(totalPriceAll) }}</span>
            </div>
            <button
              :class="[
                'px-8 py-3 rounded-xl font-bold text-sm transition-all duration-200',
                submitting
                  ? 'bg-gray-300 cursor-wait'
                  : 'bg-brand-primary text-white hover:bg-brand-primary/90 shadow-lg shadow-brand-primary/20 active:scale-95'
              ]"
              :disabled="submitting"
              @click="submitOrder"
            >
              {{ submitting ? '提交中...' : '提交订单' }}
            </button>
          </div>
        </div>

        <!-- ================================================================
             订单成功弹窗
             ================================================================ -->
        <Teleport to="body">
          <transition name="modal-fade">
            <div
              v-if="orderSuccess"
              class="fixed inset-0 z-[9999] flex items-center justify-center p-4"
              @click.self="goHome"
            >
              <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" />
              <div class="relative bg-white rounded-2xl shadow-2xl w-full max-w-xs p-8 text-center z-10">
                <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg class="w-8 h-8 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h2 class="text-lg font-bold text-gray-900 mb-2">下单成功！</h2>
                <p class="text-sm text-gray-500 mb-6">感谢您的购买，我们将尽快发货</p>
                <button
                  class="w-full py-2.5 bg-brand-primary text-white rounded-xl font-bold
                         hover:bg-brand-primary/90 transition-colors"
                  @click="goHome"
                >
                  返回首页
                </button>
              </div>
            </div>
          </transition>
        </Teleport>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCart } from '@/composables/useCart'
import { useUserStore } from '@/stores/user'
import { formatPrice } from '@/utils/format'

const router = useRouter()
const userStore = useUserStore()
const { cartItems, clearAll } = useCart()

// ---- 状态 -----------------------------------------------------------------
const submitting = ref(false)
const orderSuccess = ref(false)

// ---- Computed -------------------------------------------------------------

/** 已勾选的商品 */
const checkedItems = computed(() => {
  return cartItems.value.filter((item) => item.checked)
})

/** 所有已勾选商品的总金额 */
const totalPriceAll = computed(() => {
  return checkedItems.value.reduce((sum, item) => sum + item.subtotal, 0)
})

// ---- 方法 -----------------------------------------------------------------

/**
 * 提交订单
 * ★ 面试亮点：提交订单 → 清空已购商品 → 显示成功提示
 *   真实项目中这里会调用后端接口创建订单
 */
async function submitOrder() {
  if (checkedItems.value.length === 0) return

  submitting.value = true

  try {
    // 模拟网络请求
    await new Promise((resolve) => setTimeout(resolve, 1200))

    // 清空已勾选商品
    clearAll(true)

    // 显示成功弹窗
    orderSuccess.value = true
  } catch {
    alert('提交失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

function goHome() {
  orderSuccess.value = false
  router.push('/')
}
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
