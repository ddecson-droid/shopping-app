/**
 * 商品 Store — Pinia 状态管理
 *
 * 管理首页商品列表、分类、筛选条件等全局状态
 * 配合无限滚动：缓存已加载的商品数据，避免返回时重新请求
 */

import { defineStore } from 'pinia'
import { fetchProducts, fetchCategories } from '@/mock/products'

export const useProductStore = defineStore('product', {
  state: () => ({
    // 商品列表（累加模式，支持无限滚动）
    list: [],
    // 分类列表
    categories: [],
    // 当前筛选条件
    filters: {
      category: 'all',
      sortBy: 'default',   // default | price_asc | price_desc | sales | rating
      keyword: ''
    },
    // 分页信息
    pagination: {
      page: 1,
      pageSize: 10,
      total: 0,
      hasMore: false
    },
    // 加载状态
    loading: false,
    // 是否首次加载（用于判断显示骨架屏还是空状态）
    isFirstLoad: true,
    // 错误信息
    error: null
  }),

  getters: {
    /**
     * 是否有更多商品可加载
     */
    canLoadMore: (state) => state.pagination.hasMore && !state.loading
  },

  actions: {
    /**
     * 获取商品列表（分页 / 无限滚动）
     * @param {boolean} [reset=false] - 是否重置列表（切换分类时传 true）
     */
    async fetchProductList(reset = false) {
      if (this.loading) return // 防止重复请求

      this.loading = true
      this.error = null

      if (reset) {
        this.list = []
        this.pagination.page = 1
        this.isFirstLoad = true
      }

      try {
        const res = await fetchProducts({
          page: this.pagination.page,
          pageSize: this.pagination.pageSize,
          category: this.filters.category
        })

        if (res.code === 0) {
          // 累加模式 — 无限滚动不替换，追加
          this.list = reset ? res.data.list : [...this.list, ...res.data.list]
          this.pagination.total = res.data.total
          this.pagination.hasMore = res.data.hasMore
          this.pagination.page += 1
        }
      } catch (err) {
        this.error = err.message
        console.error('[Product] 获取商品列表失败:', err)
      } finally {
        this.loading = false
        this.isFirstLoad = false
      }
    },

    /**
     * 获取分类列表
     */
    async fetchCategoryList() {
      if (this.categories.length > 0) return // 已缓存，不重复请求

      try {
        const res = await fetchCategories()
        if (res.code === 0) {
          this.categories = res.data
        }
      } catch (err) {
        console.error('[Product] 获取分类失败:', err)
      }
    },

    /**
     * 设置筛选条件并重新加载
     */
    setFilter(filterKey, value) {
      this.filters[filterKey] = value
      this.fetchProductList(true)
    }
  }
})
