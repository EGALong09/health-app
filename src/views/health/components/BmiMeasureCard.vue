<template>
  <div class="bmi-measure-card" @click="handleCardClick">
    <!-- 左上角：体重记录的真实日期 -->
    <div class="weight-date-label" v-if="weightDate && weightDate !== '--'">
      {{ weightDate }}
    </div>

    <div class="card-top-section">
      <!-- 左侧大组件：半环与体重 -->
      <div class="center-ring-area">
        <div class="ring-container">
          <!-- 使用原生 SVG 绘制准确的半环，去掉了固定的 width height 使其适应包裹器 -->
          <svg viewBox="0 0 220 120" class="svg-ring">
            <defs>
              <linearGradient
                id="bmiGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stop-color="#3b82f6" />
                <stop offset="25%" stop-color="#06b6d4" />
                <stop offset="50%" stop-color="#10b981" />
                <stop offset="75%" stop-color="#f59e0b" />
                <stop offset="100%" stop-color="#ef4444" />
              </linearGradient>
            </defs>

            <!-- 底层完整半环：颜色也是渐变，但是降低不透明度（代表未达到的水平） -->
            <!-- d的解析: M 始点 (10, 110), A rx ry x-axis-rotation large-arc-flag sweep-flag (终点x, 终点y) -->
            <path
              d="M 10 110 A 100 100 0 0 1 210 110"
              fill="none"
              stroke="url(#bmiGradient)"
              opacity="0.25"
              stroke-width="16"
              stroke-linecap="round"
            />

            <!-- 上层高亮进度半环：随当前 BMI 指针移动的进度条 -->
            <!-- (314 是基于 R=100 半环的近似周长 100 * Pi) -->
            <path
              class="progress-path"
              d="M 10 110 A 100 100 0 0 1 210 110"
              fill="none"
              stroke="url(#bmiGradient)"
              stroke-width="16"
              stroke-linecap="round"
              :stroke-dasharray="314"
              :stroke-dashoffset="314 - 314 * (animatedRate / 100)"
            />
          </svg>

          <!-- 内部文字 -->
          <div class="inner-text">
            <span class="weight-val">{{ weight }}</span>
            <span class="weight-unit">kg</span>
          </div>
        </div>
      </div>

      <!-- 右侧空白区域：居中显示 BMI -->
      <div class="right-bmi-area">
        <div class="bmi-label">BMI</div>
        <div class="bmi-value">{{ bmi }}</div>
      </div>
    </div>

    <!-- 下半部分：活动数据统计 (分割线及双列网格) -->
    <div class="card-divider"></div>
    <div class="health-metrics-row">
      <!-- 左侧：运动耗时 -->
      <div class="metric-item">
        <div class="metric-header">
          <span class="icon activity-icon"></span>
          <span class="metric-title">今日活动</span>
        </div>
        <div class="metric-value">
          <span class="number">{{ isLogin ? todayDuration : "--" }}</span>
          <span class="unit">分钟</span>
        </div>
      </div>

      <div class="vertical-divider"></div>

      <!-- 右侧：燃烧卡路里 -->
      <div class="metric-item">
        <div class="metric-header">
          <span class="icon fire-icon"></span>
          <span class="metric-title">消耗卡路里</span>
        </div>
        <div class="metric-value">
          <span class="number">{{ isLogin ? todayCalories : "--" }}</span>
          <span class="unit">千卡</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";

import { useHealthStore } from "@/store/health";
import { useUserStore } from "@/store/user";
import { useRouter } from "vue-router";

// 假设这些是从外部传入或 Store 获取的真实数据，先用 ref 模拟占位
const userStore = useUserStore();
const healthStore = useHealthStore();
const router = useRouter();

const weight = computed(() => {
  if (!isLogin.value) return "--";
  const w = healthStore.todayData?.weight;
  return w ? w : "--";
});

const weightDate = computed(() => {
  if (!isLogin.value) return "--";
  const d = healthStore.todayData?.weightDate;
  // 如果想要将 2023-10-01 格式化为 10月01日 可以写一些逻辑，这里直接先返回原字符串，或做个简单格式化
  if (!d) return "--";
  const parts = d.split("-");
  if (parts.length === 3) {
    return `${parts[1]}月${parts[2]}日`;
  }
  return d;
});

const bmi = computed(() => {
  if (!isLogin.value) return "--";
  const h = userStore.userInfo?.height;
  const w = healthStore.todayData?.weight;
  if (h && w) {
    return Number((w / Math.pow(h / 100, 2)).toFixed(1));
  }
  return "--";
});

// 计算今日时长与消耗
const isLogin = computed(() => userStore.isLogin);
const todayDuration = computed(() => healthStore.todayData?.totalDuration || 0);
const todayCalories = computed(() => healthStore.todayData?.totalCalories || 0);

// 常量定义，确保全局一致
const MIN_BMI = 15;
const MAX_BMI = 35;

// 圆环的基础比例 (0 到 100)。由于加了动画，我们先置 0，在 mounted 时给它赋真正的值。
const animatedRate = ref(0);

// 获取受限边界的真实 BMI
const clampedBmi = computed(() => {
  let currentBmi = typeof bmi.value === "number" ? bmi.value : MIN_BMI;
  if (currentBmi < MIN_BMI) currentBmi = MIN_BMI;
  if (currentBmi > MAX_BMI) currentBmi = MAX_BMI;
  return currentBmi;
});

// 计算真实进度的比例百分比 (0 到 100)
const targetRate = computed(() => {
  return ((clampedBmi.value - MIN_BMI) / (MAX_BMI - MIN_BMI)) * 100;
});

watch(targetRate, (newVal) => {
  animatedRate.value = newVal;
});

// 提供一个点击跳出拦截（用户未登录或者点击需要去别的界面）
const handleCardClick = () => {
  if (!isLogin.value) {
    router.push("/login");
  } else {
    // 已登录时跳转到运动记录页
    router.push("/health/exercise");
  }
};

onMounted(() => {
  // 触发圆环进度和指针的绘制动画
  setTimeout(() => {
    animatedRate.value = targetRate.value;
  }, 100);
});
</script>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.bmi-measure-card {
  // 恢复大圆角与边距
  margin: rpx(30) rpx(20);
  border-radius: rpx(32);
  padding: rpx(50) rpx(40) rpx(40); // 调整上下方以给底部栏腾空间

  // 纯白背景
  background: #fff;
  box-shadow: 0 rpx(10) rpx(30) rgba(0, 0, 0, 0.03);

  display: flex;
  flex-direction: column; // 转为列布局
  align-items: stretch;
  position: relative; // 为左上角绝对定位子元素提供锚点
}

// 日期标签 (移至右上角)
.weight-date-label {
  position: absolute;
  top: rpx(30);
  right: rpx(36); // 改为贴合右侧
  font-size: rpx(24);
  color: #999;
  background: #f5f6fa;
  padding: rpx(4) rpx(16);
  border-radius: rpx(20);
  font-weight: 500;
}

// 头部原始区域
.card-top-section {
  display: flex;
  justify-content: center; // 往中间聚合
  gap: rpx(100); // 控制半环和右侧信息的间距，减少中间空白
  align-items: center;
  width: 100%;
}

.center-ring-area {
  position: relative; // 依然需要给内部的半环提供定位基准
  display: flex;
  justify-content: center;
}

// 半环容器：放大尺寸，宽度改为 380，高度相应是 190
.ring-container {
  position: relative;
  width: rpx(380);
  height: rpx(190);
  overflow: hidden;
  display: flex;
  justify-content: center;
}

.svg-ring {
  width: 100%;
  height: 100%;
  // 必须加上，确保不会自带没必要的内外缘溢出
  display: block;
}

// 给 dashoffset 加一个和 transformer 相似的动画周期
.progress-path {
  transition: stroke-dashoffset 1s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.inner-text {
  position: absolute;
  bottom: rpx(6); // 稍微往上抬一点以免压底
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: baseline;

  .weight-val {
    font-size: rpx(64); // 字体调大
    font-weight: 800;
    color: #333;
    font-family: Arial, sans-serif;
  }

  .weight-unit {
    font-size: rpx(26);
    color: #666;
    margin-left: rpx(4);
    font-weight: bold;
  }
}

.right-bmi-area {
  display: flex;
  flex-direction: column;
  align-items: center; // 居中对齐
  justify-content: center;
  // 向左下角稍微偏移
  margin-top: rpx(20);
  margin-right: rpx(40);

  .bmi-label {
    font-size: rpx(28);
    color: #999;
    margin-bottom: rpx(6);
  }

  .bmi-value {
    font-size: rpx(54);
    font-weight: bold;
    color: #333;
  }
}

// ---- 下半部扩展区域 ----
.card-divider {
  height: 1px;
  background-color: #f0f0f0;
  margin: rpx(40) 0 rpx(30);
  width: 100%;
}

.health-metrics-row {
  display: flex;
  align-items: center;
  justify-content: space-around;
  width: 100%;
}

.vertical-divider {
  width: 1px;
  height: rpx(60);
  background-color: #f0f0f0;
}

.metric-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;

  .metric-header {
    display: flex;
    align-items: center;
    margin-bottom: rpx(10);

    .metric-title {
      font-size: rpx(26);
      color: #666;
      margin-left: rpx(8);
    }

    .icon {
      display: inline-block;
      width: rpx(24);
      height: rpx(24);
      border-radius: 50%;
    }

    // 简单占标图标颜色
    .activity-icon {
      background-color: #10b981;
    }
    .fire-icon {
      background-color: #f59e0b;
    }
  }

  .metric-value {
    display: flex;
    align-items: baseline;

    .number {
      font-size: rpx(42);
      font-weight: bold;
      color: #333;
      font-family: Arial, sans-serif;
    }

    .unit {
      font-size: rpx(22);
      color: #999;
      margin-left: rpx(6);
    }
  }
}
</style>
