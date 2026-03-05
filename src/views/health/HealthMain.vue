<script setup lang="ts">
import { onMounted, onActivated } from "vue";
import { useHealthStore } from "@/store/health";
import { useUserStore } from "@/store/user";
import BmiMeasureCard from "./components/BmiMeasureCard.vue";
import HealthMiniCard from "./components/HealthMiniCard.vue";

const healthStore = useHealthStore();
const userStore = useUserStore();

const loadHealthData = () => {
  if (userStore.isLogin) {
    healthStore.fetchTodayHealthSummary(true);
  }
};

onMounted(() => {
  loadHealthData();
});

onActivated(() => {
  loadHealthData();
});
</script>
<template>
  <div class="page-container">
    <BmiMeasureCard />
    <!-- 双列健康小组件区：睡眠/跑步/游泳/球类 -->
    <HealthMiniCard />
  </div>
</template>

<style lang="scss" scoped>
.page-container {
  background-color: #f5f6fa;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
</style>
