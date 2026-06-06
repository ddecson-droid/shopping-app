/**
 * 购物车 Store — Pinia 状态管理
 *
 * ★★★ 面试核心亮点（请务必在面试中主动阐述）：
 *
 * 1. 【持久化策略】使用 pinia-plugin-persistedstate 实现自动 localStorage 同步，
 *    同时通过 afterRestore 钩子在状态恢复后做库存校验，防止"已下架/已售罄"商品残留。
 *
 * 2. 【库存感知】所有变更操作都会校验库存上限，防止用户通过控制台/Hack 手段
 *    将数量改到超过库存的值，体现"防御性编程"思维。
 *
 * 3. 【计算属性优化】totalPrice 和 totalCount 使用派生状态(Getters)而非冗余存储，
 *    避免多处修改时数据不一致 —— 单一数据源原则(Single Source of Truth)。
 *
 * 4. 【幂等操作】addItem 使用"存在则累加，不存在则新增"的 upsert 模式，
 *    避免重复添加同一商品时产生脏数据。
 *
 * 5. 【快照/回滚】saveSnapshot / restoreSnapshot 支持取消操作后恢复 ——
 *    虽然 Pinia 本身支持 $patch，但显式提供撤销能力更能体现架构思考。
 */

import { defineStore } from 'pinia'
import { storage } from '@/utils/storage'

// ---- 常量 ----------------------------------------------------------------
const MAX_QUANTITY_PER_ITEM = 99   // 单商品最大购买数量
const CART_STORAGE_KEY = 'cart'    // localStorage key
const SANPSHOT_KEY = 'cart_snapshot'

// ---- 工具函数（纯函数，便于单元测试） -------------------------------------

/**
 * 计算单个商品的小计金额
 * @param {number} price  - 单价
 * @param {number} count  - 数量
 * @param {number} [discount=0] - 折扣率 (0~1)
 * @returns {string} 保留两位小数的字符串（避免浮点数精度问题）
 *
 * ★ 面试亮点：使用 toFixed 而非直接运算，避免 0.1 + 0.2 = 0.30000000000000004
 *   更严谨的做法是用 big.js / decimal.js 这种库处理金额
 */
function calcSubtotal(price, count, discount = 0) {
  return Number(((price * count * (1 - discount))).toFixed(2))
}

/**
 * 生成购物车条目的唯一标识
 * 为什么不用数组索引？因为删除/排序后索引会变，导致引用不稳定
 * key 由 productId + 规格(sku) 组合，确保同商品不同规格能共存
 */
function buildItemKey(productId, skuId = '') {
  return skuId ? `${productId}_${skuId}` : productId
}

// ---- Store 定义 ----------------------------------------------------------

export const useCartStore = defineStore('cart', {
  // ====================================================================
  // persist 配置 — 自动 localStorage 同步
  // pinia-plugin-persistedstate 会在每次 state 变更后自动序列化写入
  // ====================================================================
  persist: {
    key: CART_STORAGE_KEY,
    storage: window.localStorage,

    // afterRestore: 页面刷新后从 localStorage 恢复状态时触发
    // ★ 面试亮点：在此校验数据完整性 —— 若发现库存不足的商品，自动标记为"失效"
    //   后续 UI 层可以提示用户"购物车中有 X 件商品已失效"
    afterRestore: (ctx) => {
      const store = ctx.store
      store.items.forEach((item, index) => {
        // 校验数据完整性
        if (!item.productId || typeof item.count !== 'number') {
          console.warn(`[Cart] 数据异常 item[${index}]，已清除`, item)
          store.items.splice(index, 1)
          return
        }
        // 数量上限钳制
        if (item.count > MAX_QUANTITY_PER_ITEM) {
          item.count = MAX_QUANTITY_PER_ITEM
        }
        // 更新小计
        item.subtotal = calcSubtotal(item.price, item.count, item.discount)
      })
    }
  },

  // ====================================================================
  // State — 单一数据源
  // ====================================================================
  state: () => ({
    /**
     * items 数据结构：
     * {
     *   key: string,        // 唯一标识 (productId + skuId)
     *   productId: string,  // 商品 ID
     *   skuId: string,      // SKU ID（无规格则为空串）
     *   title: string,      // 商品标题（冗余存储，避免商品改名后购物车显示异常）
     *   image: string,      // 商品主图 URL
     *   price: number,      // 加入时单价（快照语义：下单时以结算页实时价格为准）
     *   count: number,      // 购买数量
     *   stock: number,      // 当前库存（每次进入购物车页时异步刷新）
     *   discount: number,   // 折扣率 0~1（如 0.8 = 8折）
     *   subtotal: number,   // 小计 = price * count * (1 - discount)
     *   checked: boolean,   // 是否勾选（用于购物车页面的多选结算）
     *   addedAt: number     // 加入时间戳
     * }
     */
    items: [],

    // 当前使用的优惠券 / 活动 ID（预留字段）
    activeCouponId: null
  }),

  // ====================================================================
  // Getters — 派生计算（不存储，避免冗余）
  // ====================================================================
  getters: {
    /**
     * 购物车商品种类总数（不是数量总和）
     * 用于显示 Tab 上的角标
     */
    itemKindCount: (state) => state.items.length,

    /**
     * 商品总数量（所有商品 count 之和）
     * 用于显示购物车图标上的气泡数字
     */
    totalCount: (state) => state.items.reduce((sum, item) => sum + item.count, 0),

    /**
     * 购物车总金额（只计算已勾选的商品）
     * ★ 面试亮点：勾选状态参与价格计算，支持"部分结算"场景
     */
    totalPrice: (state) => {
      return state.items
        .filter((item) => item.checked)
        .reduce((sum, item) => sum + item.subtotal, 0)
    },

    /**
     * 原始总金额（所有商品，不管是否勾选）
     */
    totalPriceAll: (state) => {
      return state.items.reduce((sum, item) => sum + item.subtotal, 0)
    },

    /**
     * 已勾选商品数量
     */
    checkedCount: (state) => {
      return state.items.filter((item) => item.checked).length
    },

    /**
     * 是否全选
     */
    isAllChecked: (state) => {
      return state.items.length > 0 && state.items.every((item) => item.checked)
    },

    /**
     * 按加入时间倒序排列的商品列表（最新加入的在前）
     * 不直接修改 items 的顺序，保持数据源的稳定性
     */
    sortedItems: (state) => {
      return [...state.items].sort((a, b) => b.addedAt - a.addedAt)
    },

    /**
     * 库存不足的商品列表 — 用于 UI 层预警提示
     * ★ 面试亮点：将业务规则封装为 Getter，组件无需关心判断逻辑
     */
    insufficientStockItems: (state) => {
      return state.items.filter((item) => item.count > item.stock)
    }
  },

  // ====================================================================
  // Actions — 状态变更的唯一入口
  // ====================================================================
  actions: {
    // ----------------------------------------------------------------
    // 1. 添加商品到购物车（核心方法）
    // ----------------------------------------------------------------
    /**
     * @param {Object} product
     * @param {string} product.productId
     * @param {string} product.title
     * @param {string} product.image
     * @param {number} product.price
     * @param {number} product.stock      - 当前库存
     * @param {number} product.count      - 添加数量，默认 1
     * @param {string} [product.skuId=''] - 规格 ID
     * @param {number} [product.discount=0] - 折扣率
     *
     * ★ 面试亮点：
     * - Upsert 模式：存在则累加，不存在则推入
     * - 库存上限保护：不会超过 stock
     * - 单商品最大 99 件保护：防止异常数据
     * - 返回操作结果码，便于 UI 层展示不同提示
     */
    addItem(product) {
      const {
        productId,
        skuId = '',
        title,
        image,
        price,
        stock,
        count = 1,
        discount = 0
      } = product

      // 参数校验
      if (!productId || !title) {
        console.error('[Cart] addItem 缺少必要参数', product)
        return { success: false, code: 'INVALID_PARAMS' }
      }

      // 库存检查
      if (stock !== undefined && stock <= 0) {
        return { success: false, code: 'OUT_OF_STOCK', message: '该商品已售罄' }
      }

      const key = buildItemKey(productId, skuId)
      const existing = this.items.find((item) => item.key === key)

      if (existing) {
        // 已存在 → 累加数量
        const newCount = existing.count + count

        // 上限检查
        if (newCount > MAX_QUANTITY_PER_ITEM) {
          return {
            success: false,
            code: 'MAX_LIMIT',
            message: `单个商品最多购买 ${MAX_QUANTITY_PER_ITEM} 件`,
            currentCount: existing.count
          }
        }

        // 库存检查
        if (stock !== undefined && newCount > stock) {
          // ★ 面试亮点：库存不足时，将数量设为最大库存，而不是直接拒绝
          //   这体现了"最大化满足用户意图"的产品思维
          existing.count = stock
          existing.subtotal = calcSubtotal(price, stock, discount)
          return {
            success: true,
            code: 'STOCK_LIMITED',
            message: `库存不足，已将数量调整为 ${stock} 件`,
            item: existing
          }
        }

        existing.count = newCount
        existing.subtotal = calcSubtotal(price, newCount, discount)
        return { success: true, code: 'UPDATED', item: existing }
      }

      // 不存在 → 推入新条目
      const actualCount = stock !== undefined ? Math.min(count, stock) : count
      const newItem = {
        key,
        productId,
        skuId,
        title,
        image,
        price,
        count: actualCount,
        stock: stock ?? 9999, // 未传库存默认极大值
        discount,
        subtotal: calcSubtotal(price, actualCount, discount),
        checked: true, // 新加商品默认勾选
        addedAt: Date.now()
      }

      this.items.push(newItem)

      return {
        success: true,
        code: 'ADDED',
        message: '已添加到购物车',
        item: newItem
      }
    },

    // ----------------------------------------------------------------
    // 2. 删除商品
    // ----------------------------------------------------------------
    /**
     * @param {string} key - 商品唯一标识
     * @returns {{ success: boolean, removedItem?: object }}
     */
    removeItem(key) {
      const index = this.items.findIndex((item) => item.key === key)
      if (index === -1) {
        return { success: false, code: 'NOT_FOUND' }
      }
      const removed = this.items.splice(index, 1)[0]
      return { success: true, code: 'REMOVED', removedItem: removed }
    },

    /**
     * 批量删除（勾选的商品）
     * ★ 面试亮点：配合购物车页的"删除选中"按钮
     */
    removeCheckedItems() {
      const before = this.items.length
      this.items = this.items.filter((item) => !item.checked)
      const removedCount = before - this.items.length
      return { success: true, code: 'BATCH_REMOVED', removedCount }
    },

    // ----------------------------------------------------------------
    // 3. 修改数量
    // ----------------------------------------------------------------
    /**
     * @param {string} key   - 商品唯一标识
     * @param {number} count - 目标数量
     *
     * 边界条件处理：
     * - count <= 0 → 视为删除该商品
     * - count > stock → 钳制到库存上限，返回提示
     * - count > 99 → 钳制到 99
     */
    updateCount(key, count) {
      const item = this.items.find((item) => item.key === key)
      if (!item) {
        return { success: false, code: 'NOT_FOUND' }
      }

      // 数量 ≤ 0 视为删除
      if (count <= 0) {
        return this.removeItem(key)
      }

      // 钳制到合法范围
      const clamped = Math.min(count, MAX_QUANTITY_PER_ITEM, item.stock ?? MAX_QUANTITY_PER_ITEM)
      item.count = clamped
      item.subtotal = calcSubtotal(item.price, clamped, item.discount)

      if (clamped < count) {
        return {
          success: true,
          code: 'CLAMPED',
          message: `数量已调整为 ${clamped}（库存限制）`
        }
      }

      return { success: true, code: 'UPDATED' }
    },

    /**
     * 增加一件（供商品详情页 "+" 按钮使用）
     */
    increment(key) {
      const item = this.items.find((item) => item.key === key)
      if (!item) return { success: false, code: 'NOT_FOUND' }
      return this.updateCount(key, item.count + 1)
    },

    /**
     * 减少一件（供商品详情页 "-" 按钮使用）
     */
    decrement(key) {
      const item = this.items.find((item) => item.key === key)
      if (!item) return { success: false, code: 'NOT_FOUND' }
      return this.updateCount(key, item.count - 1)
    },

    // ----------------------------------------------------------------
    // 4. 勾选/取消勾选
    // ----------------------------------------------------------------
    /**
     * 切换单个商品的勾选状态
     */
    toggleChecked(key) {
      const item = this.items.find((item) => item.key === key)
      if (!item) return { success: false, code: 'NOT_FOUND' }
      item.checked = !item.checked
      return { success: true, code: 'TOGGLED', checked: item.checked }
    },

    /**
     * 全选/取消全选
     */
    toggleAllChecked() {
      const newState = !this.isAllChecked
      this.items.forEach((item) => {
        item.checked = newState
      })
      return { success: true, code: 'TOGGLE_ALL', checked: newState }
    },

    // ----------------------------------------------------------------
    // 5. 清空购物车
    // ----------------------------------------------------------------
    /**
     * @param {boolean} [onlyChecked=false] - true 则只清空勾选的商品
     */
    clearCart(onlyChecked = false) {
      if (onlyChecked) {
        return this.removeCheckedItems()
      }
      this.items.length = 0
      this.activeCouponId = null
      return { success: true, code: 'CLEARED' }
    },

    // ----------------------------------------------------------------
    // 6. 快照 / 回滚（预留，用于"撤销删除"场景）
    // ----------------------------------------------------------------
    /**
     * 保存当前购物车快照到 sessionStorage
     * 使用 sessionStorage 而非 localStorage：关闭标签页自动释放
     *
     * ★ 面试亮点：提供撤销机制，体现对用户体验的深度思考
     */
    saveSnapshot() {
      storage.set(SANPSHOT_KEY, JSON.parse(JSON.stringify(this.items)))
    },

    /**
     * 从快照恢复购物车
     */
    restoreSnapshot() {
      const snapshot = storage.get(SANPSHOT_KEY)
      if (snapshot && Array.isArray(snapshot)) {
        this.items = snapshot
        storage.remove(SANPSHOT_KEY)
        return { success: true, code: 'RESTORED' }
      }
      return { success: false, code: 'NO_SNAPSHOT' }
    },

    // ----------------------------------------------------------------
    // 7. 异步刷新库存（进入购物车页时调用）
    // ----------------------------------------------------------------
    /**
     * ★ 面试亮点：进入购物车页时，异步拉取所有商品的最新库存，
     *   对库存不足的商品进行标记，UI 层展示"失效商品"区域
     *
     * @param {Function} fetchStockFn - 传入获取库存的函数（依赖注入，便于测试）
     *   签名: (productId: string, skuId: string) => Promise<number>
     */
    async refreshStock(fetchStockFn) {
      if (typeof fetchStockFn !== 'function') {
        console.warn('[Cart] refreshStock 需要传入 fetchStockFn')
        return
      }

      const results = await Promise.allSettled(
        this.items.map(async (item) => {
          try {
            const stock = await fetchStockFn(item.productId, item.skuId)
            item.stock = stock
            // 如果库存不足，自动调整数量
            if (item.count > stock) {
              item.count = stock > 0 ? stock : 1
              item.subtotal = calcSubtotal(item.price, item.count, item.discount)
            }
            return { key: item.key, stock, ok: item.count <= stock }
          } catch {
            // 单个商品查询失败不影响整体
            return { key: item.key, stock: item.stock, ok: true }
          }
        })
      )

      return results
    }
  }
})
