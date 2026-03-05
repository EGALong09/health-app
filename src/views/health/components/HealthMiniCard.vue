<script setup lang="ts">
/**
 * HealthMiniCard.vue - 双列健康小组件区
 * 使用配置数组驱动渲染，新增指标只需往数组添加一项，无需修改模板代码。
 * 符合开闭原则 —— 对扩展开放，对修改封闭。
 */
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useHealthStore } from "@/store/health";
import { useUserStore } from "@/store/user";

const router = useRouter();
const healthStore = useHealthStore();
const userStore = useUserStore();

const isLogin = computed(() => userStore.isLogin);

// 配置数组：每个小卡片的元数据
// 新增指标只需在此追加一项即可，模板零修改
interface MiniCardConfig {
  title: string;
  icon: string;
  unit: string;
  getValue: () => number | string;
  getDate: () => string;
  routePath: string; // 点击跳转目标路由
}

const cardConfigs = computed<MiniCardConfig[]>(() => [
  {
    title: "睡眠",
    icon: "🛌",
    unit: "小时",
    getValue: () => healthStore.todayData?.sleepTime || 0,
    getDate: () => healthStore.todayData?.date || "",
    routePath: "/user/wait", // 睡眠暂跳占位页
  },
  {
    title: "跑步",
    icon: "🏃",
    unit: "分钟",
    getValue: () => healthStore.todayData?.sports?.running || 0,
    getDate: () => healthStore.todayData?.date || "",
    routePath: "/health/exercise",
  },
  {
    title: "游泳",
    icon: "🏊",
    unit: "分钟",
    getValue: () => healthStore.todayData?.sports?.swimming || 0,
    getDate: () => healthStore.todayData?.date || "",
    routePath: "/health/exercise",
  },
  {
    title: "球类运动",
    icon: "⚽",
    unit: "分钟",
    getValue: () => healthStore.todayData?.sports?.ball || 0,
    getDate: () => healthStore.todayData?.date || "",
    routePath: "/health/exercise",
  },
]);

/**
 * 格式化日期：将 "2026-03-05" 格式化为 "03月05日"
 */
function formatDate(dateStr: string): string {
  if (!dateStr) return "--";
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    return `${parts[1]}月${parts[2]}日`;
  }
  return dateStr;
}

/**
 * 点击卡片处理：
 * - 未登录 → 跳转登录页
 * - 已登录 → 跳转对应记录页
 */
function handleCardClick(config: MiniCardConfig) {
  if (!isLogin.value) {
    router.push("/login");
    return;
  }
  router.push(config.routePath);
}
</script>

<template>
  <div class="mini-cards-grid">
    <div
      v-for="(card, index) in cardConfigs"
      :key="index"
      class="mini-card"
      @click="handleCardClick(card)"
    >
      <div class="card-icon">{{ card.icon }}</div>
      <div class="card-title">{{ card.title }}</div>
      <div class="card-value">
        <span class="value-num">{{ isLogin ? card.getValue() : "--" }}</span>
        <span class="value-unit" v-if="isLogin && card.getValue()">{{
          card.unit
        }}</span>
      </div>
      <div class="card-date">
        {{ isLogin ? formatDate(card.getDate()) : "--" }}
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.mini-cards-grid {
  display: grid;
  grid-template-columns: 1fr 1fr; // 双列布局
  gap: rpx(20);
  padding: rpx(0) rpx(20) rpx(30);
}

.mini-card {
  background: #fff;
  border-radius: rpx(24);
  padding: rpx(30);
  box-shadow: 0 rpx(4) rpx(16) rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: transform 0.15s ease;

  &:active {
    transform: scale(0.97);
  }
}

.card-icon {
  font-size: rpx(48);
  margin-bottom: rpx(12);
}

.card-title {
  font-size: rpx(26);
  color: #999;
  margin-bottom: rpx(12);
}

.card-value {
  display: flex;
  align-items: baseline;
  margin-bottom: rpx(8);

  .value-num {
    font-size: rpx(48);
    font-weight: 800;
    color: #333;
    font-family: Arial, sans-serif;
  }

  .value-unit {
    font-size: rpx(22);
    color: #999;
    margin-left: rpx(6);
  }
}

.card-date {
  font-size: rpx(22);
  color: #bbb;
}
</style>
