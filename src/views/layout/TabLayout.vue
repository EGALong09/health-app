<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();

// 从路由 meta 中动态获取当前页面标题
const pageTitle = computed(() => {
  return (route.meta.title as string) || "健康";
});

// Tabbar 当前高亮激活项，通过路由 path 匹配
const active = computed(() => {
  const path = route.path;
  if (path.startsWith("/health")) return 0;
  if (path.startsWith("/news")) return 1;
  if (path.startsWith("/shop")) return 2;
  if (path.startsWith("/user")) return 3;
  return 0;
});

const tabItems = [
  { name: "健康", icon: "smile-o", path: "/health" },
  { name: "资讯", icon: "chat-o", path: "/news" },
  { name: "购物", icon: "shopping-cart-o", path: "/shop" },
  { name: "我的", icon: "user-o", path: "/user" },
];

const onTabChange = (index: number | string) => {
  const target = tabItems[Number(index)];
  if (target) router.push(target.path);
};
</script>

<template>
  <div class="tab-layout">
    <!-- 顶部固定标题栏 -->
    <header class="top-bar">
      <h1 class="top-title">{{ pageTitle }}</h1>
    </header>

    <!-- 中间可滚动内容区 -->
    <main class="content-area">
      <router-view />
    </main>

    <!-- 底部固定 Tabbar -->
    <van-tabbar :model-value="active" @change="onTabChange">
      <van-tabbar-item
        v-for="(tab, index) in tabItems"
        :key="index"
        :icon="tab.icon"
      >
        {{ tab.name }}
      </van-tabbar-item>
    </van-tabbar>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.tab-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

// 顶部标题栏 — 固定在顶部不随页面滚动
.top-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background-color: #fff;
  padding: rpx(24) rpx(40);
  padding-top: rpx(40);
  .top-title {
    font-size: rpx(48);
    font-weight: bold;
    text-align: left;
    color: #333;
    margin: 0;
  }
}

// 内容区 — 上下留出标题栏和 Tabbar 的空间
.content-area {
  flex: 1;
  padding-top: rpx(110); // 给顶部标题栏留空间
  padding-bottom: 50px; // 给 Vant Tabbar 留空间（Tabbar 默认高度 50px）
  overflow-y: auto;
}

// 底部 Tabbar 样式覆盖
:deep(.van-tabbar) {
  // 未激活项：颜色调得更淡
  --van-tabbar-item-text-color: #c8c9cc;
  --van-tabbar-item-icon-size: 22px;
}

// 激活项图标加同色系淡色圆形底色
:deep(.van-tabbar-item--active) {
  .van-tabbar-item__icon {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;

    // 用伪元素画一个淡色圆形背景
    &::before {
      content: "";
      position: absolute;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      // 取当前激活色的极淡版本作为背景
      background-color: rgba(25, 137, 250, 0.1);
      z-index: 1;
    }
  }
}
</style>
