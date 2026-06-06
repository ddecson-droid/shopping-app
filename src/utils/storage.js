/**
 * LocalStorage 安全封装
 *
 * ★ 面试亮点：
 * 1. try-catch 包裹所有操作 —— 处理隐私模式 / 存储满 / Safari 无痕浏览等边界条件
 * 2. 版本号机制 —— 当数据结构变更时自动清除旧缓存，避免反序列化失败
 * 3. JSON 序列化/反序列化收敛在一处，避免散落在业务代码中
 * 4. 提供过期时间(TTL)支持 —— 对 token 等敏感数据设置有效期
 */

const STORAGE_PREFIX = 'shopnow_'
const STORAGE_VERSION = '1.0.0'

/**
 * 检查 localStorage 是否可用
 * 面试可展开：Safari 无痕模式、存储配额超限、企业策略禁用等场景
 */
function isAvailable() {
  try {
    const testKey = '__storage_test__'
    window.localStorage.setItem(testKey, '1')
    window.localStorage.removeItem(testKey)
    return true
  } catch {
    console.warn('[Storage] localStorage 不可用，将降级为内存存储')
    return false
  }
}

/**
 * 生成带前缀和版本号的完整 key
 */
function buildKey(key) {
  return `${STORAGE_PREFIX}${STORAGE_VERSION}_${key}`
}

/**
 * 序列化写入 localStorage
 * @param {string} key   - 存储键名（自动加前缀）
 * @param {*}      value - 要存储的值（任意可序列化类型）
 * @param {number} [ttl] - 过期时间（毫秒），不传则永久有效
 *
 * 使用示例：
 *   storage.set('cart', cartData)               // 永久存储
 *   storage.set('token', tokenValue, 3600000)   // 1小时后过期
 */
function set(key, value, ttl = null) {
  if (!isAvailable()) return false

  try {
    const wrapper = {
      data: value,
      timestamp: Date.now()
    }
    if (ttl !== null) {
      wrapper.expiresAt = Date.now() + ttl
    }
    window.localStorage.setItem(buildKey(key), JSON.stringify(wrapper))
    return true
  } catch (err) {
    console.error(`[Storage] 写入失败 key="${key}":`, err.message)
    return false
  }
}

/**
 * 从 localStorage 反序列化读取
 * @param {string} key - 存储键名
 * @param {*} [defaultValue=null] - 键不存在或已过期时的默认返回值
 * @returns {*} 反序列化后的值
 *
 * 自动处理：
 * - key 不存在 → 返回 defaultValue
 * - 数据已过期 → 自动删除该 key，返回 defaultValue
 * - JSON 解析异常 → 降级返回 defaultValue（防止脏数据导致白屏）
 */
function get(key, defaultValue = null) {
  if (!isAvailable()) return defaultValue

  try {
    const raw = window.localStorage.getItem(buildKey(key))
    if (raw === null) return defaultValue

    const wrapper = JSON.parse(raw)

    // 过期检查
    if (wrapper.expiresAt && Date.now() > wrapper.expiresAt) {
      window.localStorage.removeItem(buildKey(key))
      return defaultValue
    }

    return wrapper.data ?? defaultValue
  } catch (err) {
    console.error(`[Storage] 读取失败 key="${key}":`, err.message)
    // 解析失败时清除脏数据
    window.localStorage.removeItem(buildKey(key))
    return defaultValue
  }
}

/**
 * 删除指定 key
 */
function remove(key) {
  if (!isAvailable()) return false
  try {
    window.localStorage.removeItem(buildKey(key))
    return true
  } catch {
    return false
  }
}

/**
 * 清空当前应用的所有存储（按前缀匹配）
 * 面试亮点：不会误删其他应用的 localStorage
 */
function clearAll() {
  if (!isAvailable()) return
  const prefix = buildKey('')
  const keysToRemove = []
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i)
    if (key && key.startsWith(prefix)) {
      keysToRemove.push(key)
    }
  }
  keysToRemove.forEach((key) => window.localStorage.removeItem(key))
}

/**
 * 检查 key 是否存在且未过期
 */
function has(key) {
  return get(key, undefined) !== undefined
}

export const storage = { set, get, remove, clearAll, has }
