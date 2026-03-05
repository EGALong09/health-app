<script setup lang="ts">
/**
 * ExerciseRecord.vue - 运动记录主页面 (⭐ 重点页面)
 *
 * 功能：
 * 1. 柱形图展示 7 天运动数据
 * 2. 日期选择器控制查询范围
 * 3. 运动录入表单（类型 + 时长）
 * 4. 今日运动明细
 */
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/store/user";
import { useHealthStore } from "@/store/health";
import { healthApi } from "@/api/health";
import type { HealthLog, SportsData } from "@/api/model/healthModel";
import ExerciseBarChart from "./components/ExerciseBarChart.vue";

const router = useRouter();
const userStore = useUserStore();
const healthStore = useHealthStore();

// ==================== 柱形图数据 ====================
const weeklyData = ref<HealthLog[]>([]);
const selectedDate = ref(new Date().toISOString().split("T")[0]); // 默认今天

// 柱形图的 labels 和 data：从 weeklyData 中提取
const chartLabels = computed(() => {
  return weeklyData.value.map((log) => {
    // 将 "2026-03-05" 格式化为 "3/05"
    const parts = log.date.split("-");
    return `${parseInt(parts[1])}/${parts[2]}`;
  });
});

const chartData = computed(() => {
  return weeklyData.value.map((log) => {
    const sports: SportsData = log.sports || {
      running: 0,
      swimming: 0,
      ball: 0,
    };
    return (sports.running || 0) + (sports.swimming || 0) + (sports.ball || 0);
  });
});

// 获取 7 天运动数据
async function fetchWeeklyData(endDate: string) {
  if (!userStore.userId) return;
  try {
    const data = await healthApi.getWeeklyExercise(userStore.userId, endDate);
    weeklyData.value = data || [];
  } catch (error) {
    console.error("获取周运动数据失败", error);
  }
}

// ==================== 日期选择器 ====================
const showDatePicker = ref(false);

// 解析 selectedDate 为日期选择器需要的数组格式（Vant van-date-picker 需要 string[] 格式）
const datePickerValue = computed(() => {
  const parts = selectedDate.value.split("-");
  return parts; // ['2026', '03', '05']
});

function onDateConfirm({ selectedValues }: { selectedValues: string[] }) {
  selectedDate.value = selectedValues.join("-");
  showDatePicker.value = false;
  // 按新日期刷新柱形图
  fetchWeeklyData(selectedDate.value);
}

// ==================== 运动录入 ====================
// 运动类型映射：显示名 → sports 字段 key
const exerciseTypes = [
  { text: "跑步", value: "running" },
  { text: "游泳", value: "swimming" },
  { text: "球类运动", value: "ball" },
];

const showTypePicker = ref(false);
const selectedTypeIndex = ref(0);
const selectedType = computed(() => exerciseTypes[selectedTypeIndex.value]);
const exerciseDuration = ref<string>("");
const isSubmitting = ref(false);

function onTypeConfirm({ selectedIndexes }: { selectedIndexes: number[] }) {
  selectedTypeIndex.value = selectedIndexes[0];
  showTypePicker.value = false;
}

async function submitExercise() {
  const duration = parseInt(exerciseDuration.value);
  if (!duration || duration <= 0) {
    return; // Vant toast 已在拦截器中统一处理
  }

  if (isSubmitting.value) return;
  isSubmitting.value = true;

  try {
    await healthApi.addExercise({
      userId: userStore.userId,
      date: selectedDate.value,
      type: selectedType.value.value,
      duration,
    });

    // 录入成功后：清空输入 + 刷新柱形图 + 刷新今日数据
    exerciseDuration.value = "";
    await fetchWeeklyData(selectedDate.value);
    // 同时更新首页的健康数据缓存
    await healthStore.fetchTodayHealthSummary(true);
  } catch (error) {
    console.error("录入运动记录失败", error);
  } finally {
    isSubmitting.value = false;
  }
}

// ==================== 今日运动明细 ====================
const todaySports = computed<SportsData>(() => {
  // 优先从 weeklyData 中找当天的数据
  const todayStr = selectedDate.value;
  const todayLog = weeklyData.value.find((log) => log.date === todayStr);
  if (todayLog?.sports) {
    return todayLog.sports;
  }
  return { running: 0, swimming: 0, ball: 0 };
});

// ==================== 返回按钮 ====================
function goBack() {
  router.back();
}

// ==================== 初始化 ====================
onMounted(() => {
  fetchWeeklyData(selectedDate.value);
});
</script>

<template>
  <div class="exercise-page">
    <!-- 顶部导航栏 -->
    <van-nav-bar title="运动记录" left-arrow @click-left="goBack">
      <template #right>
        <span class="date-trigger" @click="showDatePicker = true">
          📅 {{ selectedDate.slice(5) }}
        </span>
      </template>
    </van-nav-bar>

    <!-- 柱形图区域 -->
    <div class="chart-section">
      <div class="section-title">近 7 天运动总时长（分钟）</div>
      <ExerciseBarChart :labels="chartLabels" :data="chartData" />
    </div>

    <!-- 运动录入区域 -->
    <div class="input-section">
      <div class="section-title">录入运动</div>

      <van-cell-group inset>
        <van-field
          label="运动类型"
          :model-value="selectedType.text"
          readonly
          is-link
          @click="showTypePicker = true"
          placeholder="选择运动类型"
        />
        <van-field
          v-model="exerciseDuration"
          label="运动时长"
          type="digit"
          placeholder="请输入运动时长"
        >
          <template #button>
            <span class="duration-unit">分钟</span>
          </template>
        </van-field>
      </van-cell-group>

      <div class="submit-btn-wrapper">
        <van-button
          type="primary"
          block
          round
          :loading="isSubmitting"
          loading-text="提交中..."
          @click="submitExercise"
        >
          提交记录
        </van-button>
      </div>
    </div>

    <!-- 今日运动明细 -->
    <div class="detail-section">
      <div class="section-title">{{ selectedDate.slice(5) }} 运动明细</div>
      <div class="detail-grid">
        <div class="detail-item">
          <span class="detail-icon">🏃</span>
          <span class="detail-label">跑步</span>
          <span class="detail-value">{{ todaySports.running }} 分钟</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">🏊</span>
          <span class="detail-label">游泳</span>
          <span class="detail-value">{{ todaySports.swimming }} 分钟</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">⚽</span>
          <span class="detail-label">球类</span>
          <span class="detail-value">{{ todaySports.ball }} 分钟</span>
        </div>
      </div>
    </div>

    <!-- 日期选择器弹窗 -->
    <van-popup v-model:show="showDatePicker" position="bottom" round>
      <van-date-picker
        :model-value="datePickerValue"
        title="选择日期"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>

    <!-- 运动类型选择器弹窗 -->
    <van-popup v-model:show="showTypePicker" position="bottom" round>
      <van-picker
        :columns="exerciseTypes"
        @confirm="onTypeConfirm"
        @cancel="showTypePicker = false"
      />
    </van-popup>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.exercise-page {
  background-color: #f5f6fa;
  min-height: 100vh;
  padding-bottom: rpx(40);
}

.date-trigger {
  font-size: rpx(28);
  color: var(--app-primary, #36a2eb);
  cursor: pointer;
}

.section-title {
  font-size: rpx(28);
  font-weight: 600;
  color: #333;
  padding: rpx(30) rpx(32) rpx(10);
}

// ---- 柱形图区域 ----
.chart-section {
  background: #fff;
  margin: rpx(20) rpx(20) 0;
  border-radius: rpx(24);
  padding-bottom: rpx(20);
  box-shadow: 0 rpx(4) rpx(16) rgba(0, 0, 0, 0.04);
}

// ---- 录入区域 ----
.input-section {
  background: #fff;
  margin: rpx(20) rpx(20) 0;
  border-radius: rpx(24);
  padding-bottom: rpx(30);
  box-shadow: 0 rpx(4) rpx(16) rgba(0, 0, 0, 0.04);

  .duration-unit {
    font-size: rpx(26);
    color: #999;
  }
}

.submit-btn-wrapper {
  padding: rpx(30) rpx(32) 0;
}

// ---- 今日明细区域 ----
.detail-section {
  background: #fff;
  margin: rpx(20) rpx(20) 0;
  border-radius: rpx(24);
  padding-bottom: rpx(30);
  box-shadow: 0 rpx(4) rpx(16) rgba(0, 0, 0, 0.04);
}

.detail-grid {
  display: flex;
  justify-content: space-around;
  padding: rpx(10) rpx(20);
}

.detail-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: rpx(8);

  .detail-icon {
    font-size: rpx(40);
  }

  .detail-label {
    font-size: rpx(24);
    color: #999;
  }

  .detail-value {
    font-size: rpx(28);
    font-weight: 600;
    color: #333;
  }
}
</style>
