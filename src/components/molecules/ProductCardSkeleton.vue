<template>
  <!--
    ★ 面试亮点：商品卡片骨架屏
    - 完美复刻 ProductCard 的布局尺寸，数据到达后无缝切换
    - 复用 SkeletonBase 原子组件，遵循 DRY 原则
    - 使用 Tailwind aspect-square 保证图片区与真实卡片等高等宽
  -->
  <div class="bg-white rounded-xl overflow-hidden shadow-sm">
    <!-- 图片骨架 -->
    <div class="aspect-square">
      <SkeletonBase variant="rect" width="100%" height="100%" rounded="0" />
    </div>

    <!-- 信息骨架 -->
    <div class="p-3 space-y-2.5">
      <!-- 标签行 -->
      <div class="flex gap-1">
        <SkeletonBase variant="text" width="36px" height="16px" />
        <SkeletonBase variant="text" width="28px" height="16px" />
      </div>

      <!-- 标题（两行） -->
      <div class="space-y-1.5">
        <SkeletonBase variant="text" width="100%" height="14px" />
        <SkeletonBase variant="text" width="65%" height="14px" />
      </div>

      <!-- 评分 -->
      <SkeletonBase variant="text" width="90px" height="12px" />

      <!-- 价格 -->
      <SkeletonBase variant="text" width="72px" height="20px" />

      <!-- 销量 -->
      <SkeletonBase variant="text" width="48px" height="11px" />
    </div>
  </div>
</template>

<script setup>
import SkeletonBase from '@/components/atoms/SkeletonBase.vue'
</script>
