/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        // 品牌色系 — 面试亮点：Design Token 化管理
        brand: {
          primary: '#FF6B35',   // 主色调（活力橙）
          secondary: '#004E89', // 辅助色（深蓝）
          accent: '#1A936F',    // 强调色（翠绿，用于价格/促销）
          danger: '#E63946',    // 错误/警告
          muted: '#6B7280'      // 弱化文字
        }
      },
      animation: {
        // 骨架屏闪烁动画
        'shimmer': 'shimmer 1.5s ease-in-out infinite',
        // 加入购物车抛物线动画
        'cart-bounce': 'cartBounce 0.6s cubic-bezier(0.68, -0.55, 0.27, 1.55)'
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' }
        },
        cartBounce: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.3)' },
          '100%': { transform: 'scale(1)' }
        }
      }
    }
  },
  plugins: []
}
