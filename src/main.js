import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'
import router from './router'
import './assets/styles/main.css'

const app = createApp(App)

// ★ 面试亮点：Pinia 持久化插件 — 一行代码实现整个 Store 层的 localStorage 自动同步
//    pinia-plugin-persistedstate 底层做的事：
//    1. 序列化 state → JSON.stringify
//    2. 监听 store.$subscribe，每次变更自动写入 localStorage
//    3. 应用启动时自动 hydrate（水合）恢复状态
//    4. 支持选择性持久化（某些敏感字段可以不存）
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

app.use(pinia)
app.use(router)
app.mount('#app')
