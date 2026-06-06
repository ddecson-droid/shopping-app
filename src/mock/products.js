/**
 * Mock 商品数据
 *
 * ★ 面试亮点：
 * 1. 数据设计符合真实电商业务：包含 SPU/SKU 层级、多规格、库存、折扣
 * 2. 使用工厂函数 createProduct 保证数据结构的一致性
 * 3. 图片使用本地 SVG 占位图（零网络请求，秒加载）
 * 4. 数据量适中（10+ 条），足够验证无限滚动/分页逻辑
 *
 * 数据结构说明：
 * - id: 商品 SPU ID（Standard Product Unit，标准化产品单元）
 * - skus: SKU 列表（Stock Keeping Unit，库存量单位），不同规格对应不同 SKU
 * - category: 分类（用于后续 Step 3 的高级筛选功能）
 * - rating: 评分 (0~5)
 * - sales: 累计销量
 */

/**
 * 商品工厂函数 — 保证数据结构一致
 */

// ---- 本地 SVG 占位图生成器 -----------------------------------------------
// ★ 零网络请求，秒加载 — 替代 picsum.photos（国外 CDN 国内慢/被墙）
const CATEGORY_COLORS = {
  electronics: '#4F46E5', // 靛蓝
  clothing:    '#EC4899', // 粉红
  home:        '#10B981', // 翠绿
  food:        '#F59E0B', // 琥珀
  bags:        '#8B5CF6', // 紫色
  other:       '#6B7280'  // 灰色
}

const CATEGORY_ICONS = {
  electronics: '📱',
  clothing:    '👕',
  home:        '🏠',
  food:        '🍵',
  bags:        '👜',
  other:       '📦'
}

/**
 * 生成彩色 SVG 占位图 data URI
 * @param {string} text - 显示的图标/文字
 * @param {string} bgColor - 背景色 hex
 * @param {number} width
 * @param {number} height
 */
function makePlaceholder(text, bgColor, width = 400, height = 400) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${bgColor}" />
  <rect width="${width}" height="${height}" fill="url(#g)" opacity="0.15" />
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="white" />
      <stop offset="100%" stop-color="black" />
    </linearGradient>
  </defs>
  <text x="${width/2}" y="${height/2}" text-anchor="middle" dominant-baseline="central" font-size="${width*0.3}px">${text}</text>
</svg>`
  return 'data:image/svg+xml,' + encodeURIComponent(svg)
}

/**
 * 为商品生成配套的占位图（主图 + 详情图 ×3）
 */
function makeImages(id, category) {
  const color = CATEGORY_COLORS[category] || CATEGORY_COLORS.other
  const icon = CATEGORY_ICONS[category] || CATEGORY_ICONS.other
  const main = makePlaceholder(icon, color, 400, 400)
  // 详情图用不同尺寸和细微色差来区分
  const details = [
    makePlaceholder(icon, color, 600, 600),
    makePlaceholder(`${icon}✨`, color, 600, 600),
    makePlaceholder(`${icon}📋`, color, 600, 600)
  ]
  return { main, details }
}

function createProduct({
  id,
  title,
  description,
  category,
  price,
  originalPrice,
  image,
  images = [],
  stock,
  rating,
  sales,
  tags = [],
  skus = null
}) {
  // ★ 自动生成本地 SVG 占位图（零网络请求）
  const { main: autoMain, details: autoDetails } = makeImages(id, category)
  const finalImage = image || autoMain
  const finalImages = images.length > 0 ? images : [finalImage, ...autoDetails]

  return {
    id: String(id),
    title,
    description,
    category,
    price,
    originalPrice,
    discount: originalPrice ? Number(((1 - price / originalPrice) * 100).toFixed(0)) : 0,
    image: finalImage,
    images: finalImages,
    stock,
    rating,
    sales,
    tags,
    isNew: tags.includes('新品'),
    isHot: sales > 5000,
    skus: skus || [
      {
        id: `${id}_default`,
        name: '默认规格',
        price,
        stock,
        image: finalImage
      }
    ],
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 3600 * 1000).toISOString()
  }
}

// ---- Mock 商品列表 --------------------------------------------------------
export const mockProducts = [
  createProduct({
    id: 1,
    title: '2024 夏季新款轻薄速干运动T恤 男女同款',
    description: '采用 COOLMAX 科技面料，吸湿排汗，保持全天干爽。经典圆领设计，简约百搭。',
    category: 'clothing',
    price: 129,
    originalPrice: 259,
    images: [
    ],
    stock: 200,
    rating: 4.7,
    sales: 8921,
    tags: ['热卖', '新品']
  }),

  createProduct({
    id: 2,
    title: '极简主义真皮双肩背包 15.6寸电脑包',
    description: '头层牛皮材质，YKK 拉链，大容量多隔层设计，可放 15.6 寸笔记本。',
    category: 'bags',
    price: 399,
    originalPrice: 699,
    images: [
    ],
    stock: 85,
    rating: 4.9,
    sales: 3201,
    tags: ['品质好物']
  }),

  createProduct({
    id: 3,
    title: '无线蓝牙降噪耳机 40dB 深度降噪 60h 超长续航',
    description: 'ANC 主动降噪，40dB 降噪深度，蓝牙 5.3，60 小时超长续航，支持快充。',
    category: 'electronics',
    price: 299,
    originalPrice: 499,
    images: [
    ],
    stock: 150,
    rating: 4.6,
    sales: 15620,
    tags: ['热卖', '限时优惠']
  }),

  createProduct({
    id: 4,
    title: '北欧简约风格台灯 LED 护眼阅读灯 三档调光',
    description: '无频闪 LED，三档色温调节，触摸开关，可弯折灯臂，适合书桌/床头使用。',
    category: 'home',
    price: 169,
    originalPrice: 229,
    stock: 300,
    rating: 4.5,
    sales: 4500,
    tags: ['居家好物']
  }),

  createProduct({
    id: 5,
    title: '日本进口陶瓷手冲咖啡壶套装 包含滤杯+分享壶+手冲壶',
    description: '高岭土陶瓷材质，V60 锥形滤杯设计，均匀萃取，全套入门装备。',
    category: 'home',
    price: 259,
    originalPrice: 399,
    stock: 50,
    rating: 4.8,
    sales: 2100,
    tags: ['品质好物', '新品']
  }),

  createProduct({
    id: 6,
    title: 'AirDot Pro 真无线蓝牙耳机 低延迟游戏模式',
    description: '13mm 大动圈单元，蓝牙 5.3，游戏模式 45ms 低延迟，IPX5 防水。',
    category: 'electronics',
    price: 159,
    originalPrice: 199,
    stock: 0, // ★ 售罄状态 — 用于测试边界条件
    rating: 4.3,
    sales: 23000,
    tags: ['热卖']
  }),

  createProduct({
    id: 7,
    title: '有机绿茶礼盒装 明前特级龙井 200g',
    description: '2024 年明前采摘，一芽一叶，手工炒制，礼盒包装，送礼自饮皆宜。',
    category: 'food',
    price: 188,
    originalPrice: 288,
    stock: 120,
    rating: 4.9,
    sales: 9800,
    tags: ['品质好物', '限时优惠']
  }),

  createProduct({
    id: 8,
    title: '透气网面运动跑鞋 超轻缓震 男女同款',
    description: '飞织透气鞋面，EVA 缓震中底，橡胶大底防滑耐磨，适合日常跑步健身。',
    category: 'clothing',
    price: 299,
    originalPrice: 499,
    stock: 180,
    rating: 4.4,
    sales: 6700,
    tags: ['新品']
  }),

  createProduct({
    id: 9,
    title: '大容量便携充电宝 20000mAh 支持 65W 快充',
    description: '20000mAh 大容量，支持 PD 65W 双向快充，可充笔记本电脑，LED 电量显示。',
    category: 'electronics',
    price: 179,
    originalPrice: 249,
    stock: 250,
    rating: 4.7,
    sales: 12000,
    tags: ['热卖', '限时优惠']
  }),

  createProduct({
    id: 10,
    title: '日式简约纯棉四件套 床笠款 1.8m 床',
    description: '100% 新疆长绒棉，60 支高支高密，亲肤透气不起球，床笠款防滑设计。',
    category: 'home',
    price: 359,
    originalPrice: 599,
    stock: 60,
    rating: 4.8,
    sales: 3400,
    tags: ['品质好物']
  }),

  createProduct({
    id: 11,
    title: '智能手表 GT4 运动款 1.43寸 AMOLED 屏',
    description: '1.43 寸 AMOLED 高清屏，100+ 运动模式，血氧心率监测，14 天超长续航。',
    category: 'electronics',
    price: 899,
    originalPrice: 1199,
    stock: 35,
    rating: 4.6,
    sales: 18000,
    tags: ['热卖', '新品']
  }),

  createProduct({
    id: 12,
    title: '便携折叠防晒遮阳伞 超轻 99g UV 防护 UPF50+',
    description: '99g 超轻重量，折叠后仅 18cm，黑胶涂层 UPF50+ 防晒，晴雨两用。',
    category: 'other',
    price: 89,
    originalPrice: 139,
    stock: 500,
    rating: 4.4,
    sales: 25000,
    tags: ['热卖', '限时优惠']
  })
]

// ---- 分类数据 ------------------------------------------------------------
export const mockCategories = [
  { id: 'all', name: '全部', icon: '📦' },
  { id: 'electronics', name: '数码电子', icon: '📱' },
  { id: 'clothing', name: '服饰鞋包', icon: '👕' },
  { id: 'home', name: '居家生活', icon: '🏠' },
  { id: 'food', name: '食品茶饮', icon: '🍵' },
  { id: 'bags', name: '箱包配饰', icon: '👜' },
  { id: 'other', name: '其他', icon: '✨' }
]

// ---- Mock API 工具函数 ---------------------------------------------------
/**
 * 模拟网络延迟
 * ★ 面试亮点：用于测试骨架屏、Loading 状态等 UI 表现
 */
export function simulateDelay(ms = 800) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * 模拟分页获取商品列表
 * @param {Object} params
 * @param {number} params.page     - 页码（从 1 开始）
 * @param {number} params.pageSize - 每页数量
 * @param {string} [params.category] - 分类筛选
 */
export async function fetchProducts({ page = 1, pageSize = 10, category = 'all' } = {}) {
  await simulateDelay(200) // 短暂延迟，展示骨架屏过渡

  let list = mockProducts

  // 分类筛选
  if (category && category !== 'all') {
    list = list.filter((p) => p.category === category)
  }

  // 分页
  const start = (page - 1) * pageSize
  const end = start + pageSize
  const items = list.slice(start, end)

  return {
    code: 0,
    data: {
      list: items,
      total: list.length,
      page,
      pageSize,
      hasMore: end < list.length
    }
  }
}

/**
 * 根据 ID 获取商品详情
 */
export async function fetchProductById(id) {
  await simulateDelay(0)
  const product = mockProducts.find((p) => p.id === String(id))
  if (!product) {
    return { code: 404, message: '商品不存在' }
  }
  return { code: 0, data: product }
}

/**
 * 获取分类列表
 */
export async function fetchCategories() {
  await simulateDelay(0)
  return { code: 0, data: mockCategories }
}

/**
 * 查询库存（批量）
 * ★ 面试亮点：模拟真实电商的库存查询接口
 */
export async function fetchStockBatch(productIds) {
  await simulateDelay(300)
  const result = {}
  productIds.forEach((id) => {
    const product = mockProducts.find((p) => p.id === String(id))
    result[id] = product ? product.stock : 0
  })
  return { code: 0, data: result }
}
