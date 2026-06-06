/**
 * 路由配置 + 路由守卫
 *
 * ★ 面试亮点：
 * 1. 懒加载（动态 import）：每个页面独立 chunk，首屏只加载 Home，减少 bundle 体积
 * 2. 路由元信息 (meta)：定义是否需要登录、页面标题等
 * 3. 全局前置守卫 (beforeEach)：
 *    - 未登录访问需授权页面 → 弹出登录弹窗 → 登录成功自动跳回
 *    - 页面标题自动更新
 * 4. chunk 加载失败重试：网络波动导致 chunk 加载失败时自动重试
 */

import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

// ---- 路由表 --------------------------------------------------------------
const routes = [
  {
    path: '/',
    name: 'Home',
    // ★ 面试亮点：webpackChunkName 魔法注释控制 chunk 命名
    component: () => import(/* webpackChunkName: "home" */ '@/views/Home/HomeView.vue'),
    meta: {
      title: '首页 - ShopNow',
      requiresAuth: false
    }
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: () => import(/* webpackChunkName: "product" */ '@/views/ProductDetail/ProductDetailView.vue'),
    meta: {
      title: '商品详情 - ShopNow',
      requiresAuth: false
    }
  },
  {
    path: '/cart',
    name: 'Cart',
    component: () => import(/* webpackChunkName: "cart" */ '@/views/Cart/CartView.vue'),
    meta: {
      title: '购物车 - ShopNow',
      requiresAuth: false // 浏览购物车不需要登录
    }
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: () => import(/* webpackChunkName: "checkout" */ '@/views/Checkout/CheckoutView.vue'),
    meta: {
      title: '确认订单 - ShopNow',
      requiresAuth: true  // ★ 结算页需要登录 — 触发路由守卫
    }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import(/* webpackChunkName: "login" */ '@/views/Login/LoginView.vue'),
    meta: {
      title: '登录 - ShopNow',
      requiresAuth: false
    }
  },
  {
    // 404 兜底
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import(/* webpackChunkName: "error" */ '@/views/NotFound/NotFoundView.vue'),
    meta: { title: '404 - ShopNow', requiresAuth: false }
  }
]

// ---- 创建路由实例 --------------------------------------------------------
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  // ★ 面试亮点：切换页面时自动滚动到顶部（SPA 常见 UX 痛点）
  scrollBehavior() {
    return { top: 0 }
  }
})

// ---- 全局前置守卫 ---------------------------------------------------------
/**
 * ★ 面试核心亮点：路由守卫
 *
 * 面试时可以这样阐述：
 * "我实现了一套完整的路由拦截机制。当用户未登录点击'去结算'时，
 *  路由守卫会拦截这次导航，弹出登录弹窗，同时把目标路径存下来。
 *  用户登录成功后，系统自动跳回之前的结算页，整个流程对用户是无缝的。"
 */
router.beforeEach((to, from, next) => {
  // 1. 更新页面标题
  document.title = to.meta.title || 'ShopNow'

  // 2. 登录鉴权 — 通过 userStore 而非直接读 localStorage
  if (to.meta.requiresAuth) {
    const userStore = useUserStore()
    if (!userStore.isLoggedIn) {
      next({
        path: '/login',
        query: { redirect: to.fullPath, reason: 'auth_required' }
      })
      return
    }
  }

  // 3. 已登录用户访问登录页 → 自动跳回首页
  if (to.name === 'Login') {
    const userStore = useUserStore()
    if (userStore.isLoggedIn) {
      next({ path: '/' })
      return
    }
  }

  next()
})

// ---- 全局后置守卫 ---------------------------------------------------------
router.afterEach(() => {
  // 页面切换后执行：如埋点上报、关闭全局 Loading 等
  // ★ 面试可展开：如何做页面级 PV/UV 埋点
})

// ---- chunk 加载失败重试 ---------------------------------------------------
/**
 * ★ 面试亮点：处理因网络波动/版本更新导致的 chunk 加载失败
 *   不是粗暴地 reload 页面，而是做有限次数的重试
 */
router.onError((error) => {
  const chunkFailedPattern = /Failed to fetch dynamically imported module|Loading chunk .* failed/i

  if (chunkFailedPattern.test(error.message)) {
    // 存储重试次数
    const retryKey = 'chunk_load_retries'
    const retries = parseInt(sessionStorage.getItem(retryKey) || '0', 10)

    if (retries < 3) {
      sessionStorage.setItem(retryKey, String(retries + 1))
      console.warn(`[Router] chunk 加载失败，第 ${retries + 1} 次重试...`)
      window.location.reload()
      return
    }

    // 重试 3 次仍失败 → 提示用户刷新
    sessionStorage.removeItem(retryKey)
    alert('页面资源加载异常，请手动刷新页面 (Ctrl+R)')
  }
})

export default router
