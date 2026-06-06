<template>
  <!--
    ★ 面试亮点：全局布局模式
    - DefaultLayout 作为持久层包裹所有路由页面
    - AppHeader 不会随路由切换而销毁重建（性能优化）
    - 路由切换动画在 <slot> 内部由 <transition> 处理
  -->
  <DefaultLayout>
    <router-view v-slot="{ Component, route }">
      <transition name="page-fade">
        <component :is="Component" :key="route.fullPath" />
      </transition>
    </router-view>
  </DefaultLayout>
</template>

<script setup>
import DefaultLayout from '@/layouts/DefaultLayout.vue'
</script>

<style>
/* 页面过渡动画 — 非 scoped，影响 slot 内的 transition */
.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.08s ease, transform 0.08s ease;
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
