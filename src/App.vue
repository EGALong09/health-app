<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";

/**
 * Vue Router 过渡动画
 * 通过 <router-view v-slot> 拿到当前路由组件 Component，
 * 包裹在 <Transition> 中实现页面切换动画。
 * transitionName 由路由守卫动态设定：
 *   - 进入带 meta.transition 的子页面 → "slide-left"（新页面从右侧滑入）
 *   - 从子页面返回 → "slide-right"（当前页面向右侧滑出）
 */
const transitionName = ref("");
const router = useRouter();

router.beforeEach((to, from) => {
  if (to.meta.transition) {
    // 进入子页面：从右滑入
    transitionName.value = "slide-left";
  } else if (from.meta.transition) {
    // 离开子页面（返回）：向右滑出
    transitionName.value = "slide-right";
  } else {
    // Tab 之间切换不加动画
    transitionName.value = "";
  }
});
</script>

<template>
  <router-view v-slot="{ Component }">
    <Transition :name="transitionName">
      <component :is="Component" />
    </Transition>
  </router-view>
</template>

<style>
/* 全局样式 */
html,
body,
#app {
  height: 100%;
  width: 100%;
  margin: 0;
  padding: 0;
  background-color: #f7f8fa;
}

/* ---- 页面滑动过渡动画 ---- */

/*
  CSS Transition 配合 Vue <Transition> 组件
  slide-left：新页面从右侧 (100%) 滑入，旧页面向左 (-30%) 推出
  slide-right：新页面从左侧 (-30%) 滑入，旧页面向右 (100%) 推出
  使用 position: fixed 防止新旧页面叠在一起时出现横向滚动条
*/
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: transform 0.3s ease;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 200;
  background-color: #f5f6fa;
}

/* slide-left：进入子页面 */
.slide-left-enter-from {
  transform: translateX(100%);
}
.slide-left-leave-to {
  transform: translateX(-30%);
}

/* slide-right：返回上级页面 */
.slide-right-enter-from {
  transform: translateX(-30%);
}
.slide-right-leave-to {
  transform: translateX(100%);
}
</style>
