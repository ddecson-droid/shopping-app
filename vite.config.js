import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  // ★ GitHub Pages 部署：base 设为仓库名，如 '/shopping-app/'
  //    如果是用户主页仓库 (username.github.io) 则设为 '/'
  base: '/shopping-app/',
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 3000,
    open: true,
    // HMR 配置 — 确保文件修改后浏览器自动热更新
    hmr: {
      overlay: true  // 报错时浏览器显示错误遮罩
    },
    // 监听文件变化（Windows + WSL 兼容）
    watch: {
      usePolling: false
    }
  }
})
