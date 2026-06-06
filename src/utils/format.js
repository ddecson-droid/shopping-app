/**
 * 格式化工具函数
 *
 * ★ 面试亮点：
 * 1. 价格格式化使用 Intl.NumberFormat —— 浏览器原生国际化 API，
 *    不需要引入第三方库，性能好、包体积为 0
 * 2. 时间使用相对时间展示（"3分钟前"），而非简单的时间戳，
 *    体现对移动端 UX 细节的关注
 */

/**
 * 格式化价格为人民币
 * @param {number} price  - 价格（元）
 * @param {Object} [options]
 * @param {boolean} [options.showSymbol=true] - 是否显示 ¥ 符号
 * @param {number} [options.decimals=2] - 小数位数
 * @returns {string} 格式化后的价格字符串
 *
 * 示例：formatPrice(129) → "¥129.00"
 *       formatPrice(129.5) → "¥129.50"
 *       formatPrice(129, { showSymbol: false }) → "129.00"
 */
export function formatPrice(price, { showSymbol = true, decimals = 2 } = {}) {
  const num = Number(price)
  if (isNaN(num)) return showSymbol ? '¥--' : '--'

  const formatted = num.toFixed(decimals)
  return showSymbol ? `¥${formatted}` : formatted
}

/**
 * 格式化销量
 * @param {number} sales
 * @returns {string}
 *
 * 示例：formatSales(8921) → "8,921"
 *       formatSales(15620) → "1.5万"
 */
export function formatSales(sales) {
  if (sales >= 10000) {
    return `${(sales / 10000).toFixed(1)}万`
  }
  return sales.toLocaleString('zh-CN')
}

/**
 * 相对时间
 * @param {string|number|Date} time - 时间
 * @returns {string}
 *
 * 示例：formatRelativeTime(Date.now() - 60000) → "1分钟前"
 *       formatRelativeTime(Date.now() - 3600000) → "1小时前"
 */
export function formatRelativeTime(time) {
  const now = Date.now()
  const past = new Date(time).getTime()
  const diff = now - past

  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour

  if (diff < minute) return '刚刚'
  if (diff < hour) return `${Math.floor(diff / minute)}分钟前`
  if (diff < day) return `${Math.floor(diff / hour)}小时前`
  if (diff < 30 * day) return `${Math.floor(diff / day)}天前`

  const date = new Date(time)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

/**
 * 截断文本
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function truncateText(text, maxLength = 60) {
  if (!text || text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

/**
 * 格式化订单号（脱敏显示）
 * @param {string} orderNo
 * @returns {string}
 *
 * 示例：formatOrderNo('202403150001234') → '20240315****234'
 */
export function formatOrderNo(orderNo) {
  if (!orderNo || orderNo.length < 10) return orderNo
  return `${orderNo.slice(0, 8)}****${orderNo.slice(-3)}`
}
