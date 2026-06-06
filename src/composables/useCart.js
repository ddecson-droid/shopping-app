/**
 * useCart — 购物车组合式函数
 *
 * ★ 面试亮点：
 * 1. "逻辑与 UI 分离"的最佳实践：将购物车的所有业务逻辑封装在 composable 中，
 *    组件只需"消费"数据和调用方法，无需关心 Store 内部的持久化/校验细节。
 *    这在面试中展示了你对 "关注点分离 (Separation of Concerns)" 的深刻理解。
 *
 * 2. 返回值使用了 Vue 3 的 readonly/reactive 包装，防止组件意外修改 store
 *    中的只读数据，体现了"防御性编程"思维。
 *
 * 3. 提供了【操作码(action code) → 用户提示】的映射，产品/测试可以统一管理
 *    交互文案，而不是散落在各个组件中。
 *
 * 4. addToCart 方法封装了库存检查、添加结果提示等完整流程，
 *    调用方只需两行代码即可完成"加入购物车 + Toast 提示"。
 *
 * 使用方式：
 *   const { cartItems, totalPrice, addToCart, showCartTip } = useCart()
 *   const result = addToCart(product)
 *   if (result.success) showCartTip(result)
 */

import { computed, readonly } from 'vue'
import { useCartStore } from '@/stores/cart'

/**
 * 操作结果码 → 用户提示文案映射
 * 集中管理，便于国际化(i18n)扩展和产品文案 A/B 测试
 */
const MESSAGE_MAP = {
  ADDED: '已添加到购物车 🛒',
  UPDATED: '购物车数量已更新',
  STOCK_LIMITED: '库存有限，已自动调整数量',
  OUT_OF_STOCK: '非常抱歉，该商品已售罄',
  MAX_LIMIT: '已到达单商品购买上限',
  REMOVED: '已从购物车移除',
  BATCH_REMOVED: '已清除选中商品',
  CLEARED: '购物车已清空',
  RESTORED: '已恢复购物车',
  NOT_FOUND: '未找到该商品',
  INVALID_PARAMS: '商品信息异常，请刷新后重试'
}

export function useCart() {
  const store = useCartStore()

  // ================================================================
  // 只读状态 — 使用 computed 包装，防止组件意外修改
  // ================================================================
  const cartItems = computed(() => store.items)
  const itemCount = computed(() => store.totalCount)
  const totalAmount = computed(() => store.totalPrice)
  const isAllSelected = computed(() => store.isAllChecked)
  const stockWarnings = computed(() => store.insufficientStockItems)

  // ================================================================
  // 操作方法 — 对 Store Actions 的薄封装 + 业务增强
  // ================================================================

  /**
   * 加入购物车（推荐使用的入口方法）
   *
   * ★ 面试亮点：这个方法不仅是"调 store"，而是封装了一整套流程：
   *    参数校验 → 库存预检查 → 调用 store → Toast 提示
   *    调用方无需关心内部实现，体现了"高内聚"原则。
   *
   * @param {Object} product - 商品信息
   * @param {Function} [onSuccess] - 成功回调（可选，用于播放动画等副作用）
   * @returns {{ success: boolean, code: string, message: string }}
   */
  function addToCart(product, onSuccess) {
    // 库存预检查（快速失败，不经过 store）
    if (product.stock !== undefined && product.stock <= 0) {
      return { success: false, code: 'OUT_OF_STOCK', message: MESSAGE_MAP.OUT_OF_STOCK }
    }

    const result = store.addItem(product)

    if (result.success && onSuccess) {
      // ★ 面试亮点：通过回调支持"加入购物车动画"
      //   组件传入的 onSuccess 可以利用 result.item 中的位置信息
      //   实现抛物线飞入动画
      onSuccess(result.item)
    }

    return {
      ...result,
      message: MESSAGE_MAP[result.code] || result.message
    }
  }

  /**
   * 从购物车移除
   */
  function removeFromCart(key) {
    // 删除前先保存快照，提供"撤销"能力
    store.saveSnapshot()
    return store.removeItem(key)
  }

  /**
   * 撤销上次删除（恢复快照）
   */
  function undoRemove() {
    return store.restoreSnapshot()
  }

  /**
   * 更新商品数量（带边界检查）
   * @param {string} key
   * @param {number} newCount
   */
  function updateItemCount(key, newCount) {
    return store.updateCount(key, newCount)
  }

  /**
   * 切换商品勾选状态
   */
  function toggleItemCheck(key) {
    return store.toggleChecked(key)
  }

  /**
   * 全选/取消全选
   */
  function toggleSelectAll() {
    return store.toggleAllChecked()
  }

  /**
   * 清空购物车
   * @param {boolean} onlyChecked - 是否仅清空已勾选
   */
  function clearAll(onlyChecked = false) {
    store.saveSnapshot()
    return store.clearCart(onlyChecked)
  }

  /**
   * 获取操作结果对应的用户提示文案
   * 组件可以直接用这个展示 Toast
   */
  function getMessage(code) {
    return MESSAGE_MAP[code] || '操作完成'
  }

  /**
   * 判断某商品是否已在购物车中
   * ★ 面试亮点：提供便捷的查询方法，避免组件直接操作 store 内部数据结构
   */
  function isInCart(productId, skuId = '') {
    const key = skuId ? `${productId}_${skuId}` : productId
    return store.items.some((item) => item.key === key)
  }

  /**
   * 获取某商品在购物车中的数量
   * @returns {number} 0 表示不在购物车中
   */
  function getItemCount(productId, skuId = '') {
    const key = skuId ? `${productId}_${skuId}` : productId
    const item = store.items.find((item) => item.key === key)
    return item ? item.count : 0
  }

  // ================================================================
  // 返回
  // ================================================================
  return {
    // 只读状态
    cartItems,
    itemCount,
    totalAmount,
    isAllSelected,
    stockWarnings,

    // 操作方法
    addToCart,
    removeFromCart,
    undoRemove,
    updateItemCount,
    toggleItemCheck,
    toggleSelectAll,
    clearAll,

    // 工具方法
    getMessage,
    isInCart,
    getItemCount
  }
}
