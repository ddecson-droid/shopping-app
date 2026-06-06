/**
 * Axios 实例封装 — 统一请求管理
 *
 * ★ 面试亮点：
 * 1. 请求拦截器：自动附加 Token，实现"无感登录"
 * 2. 响应拦截器：统一错误处理，HTTP 状态码 → 用户提示的映射
 * 3. Token 过期 → 自动跳转登录页 + 记住当前路径（redirect 参数）
 * 4. 取消重复请求：同一接口短时间内多次调用时，自动取消前一次
 * 5. 请求重试：网络抖动时自动重试（指数退避）
 */

import axios from 'axios'
import { storage } from '@/utils/storage'

// ---- 常量 ----------------------------------------------------------------
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
const REQUEST_TIMEOUT = 15000
const MAX_RETRIES = 2       // 最大重试次数
const RETRY_DELAY = 1000    // 重试基础延迟 (ms)

// ---- 创建实例 ------------------------------------------------------------
const http = axios.create({
  baseURL: BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
})

// ---- 取消重复请求 ---------------------------------------------------------
// ★ 面试亮点：使用 Map 存储 pending 请求，防止用户快速点击导致的重复请求
const pendingRequests = new Map()

/**
 * 生成请求的唯一标识（url + method + 参数）
 */
function getRequestKey(config) {
  const { method, url, params, data } = config
  return [method, url, JSON.stringify(params), JSON.stringify(data)].join('&')
}

/**
 * 添加 pending 请求
 */
function addPending(config) {
  const key = getRequestKey(config)
  // 如果已有相同请求在 pending，取消它
  if (pendingRequests.has(key)) {
    pendingRequests.get(key).abort()
    pendingRequests.delete(key)
  }
  const controller = new AbortController()
  config.signal = controller.signal
  pendingRequests.set(key, controller)
}

/**
 * 移除 pending 请求
 */
function removePending(config) {
  const key = getRequestKey(config)
  pendingRequests.delete(key)
}

// ---- 请求拦截器 ----------------------------------------------------------
http.interceptors.request.use(
  (config) => {
    // 1. 取消重复请求
    addPending(config)

    // 2. 附加 Token
    const token = storage.get('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// ---- 响应拦截器 ----------------------------------------------------------
http.interceptors.response.use(
  (response) => {
    // 请求完成，移除 pending 记录
    removePending(response.config)

    // 直接返回 data，调用方无需写 .data.data
    const res = response.data

    // 业务层错误码处理（假设后端返回 { code, message, data } 格式）
    if (res.code !== 0 && res.code !== 200) {
      // ★ 面试亮点：业务错误码统一处理，组件层只需关心成功情况
      console.warn(`[API] 业务错误 [${res.code}]: ${res.message}`)
      return Promise.reject(new Error(res.message || '请求失败'))
    }

    return res
  },
  async (error) => {
    removePending(error.config || {})

    // 请求被取消（不是真正的错误）
    if (axios.isCancel(error)) {
      console.log('[API] 请求已取消:', error.message)
      return Promise.reject(error)
    }

    // HTTP 状态码处理
    const { response, config } = error

    if (response) {
      switch (response.status) {
        case 401: {
          // ★ 面试亮点：Token 过期 → 清除登录态 → 记住当前路径 → 跳转登录
          storage.remove('token')
          // 动态 import router 避免循环依赖
          const { default: router } = await import('@/router')
          const currentPath = router.currentRoute.value.fullPath
          router.push({ path: '/login', query: { redirect: currentPath } })
          break
        }
        case 403:
          console.error('[API] 无权限访问')
          break
        case 404:
          console.error('[API] 接口不存在')
          break
        case 500:
          console.error('[API] 服务器错误')
          break
        default:
          console.error(`[API] HTTP ${response.status}`)
      }
    } else {
      // 网络错误：尝试重试
      config.__retryCount = config.__retryCount || 0
      if (config.__retryCount < MAX_RETRIES) {
        config.__retryCount++
        // 指数退避重试
        await new Promise((resolve) =>
          setTimeout(resolve, RETRY_DELAY * Math.pow(2, config.__retryCount - 1))
        )
        return http(config)
      }
    }

    return Promise.reject(error)
  }
)

export default http
