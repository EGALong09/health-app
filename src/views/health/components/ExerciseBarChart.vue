<script setup lang="ts">
/**
 * ExerciseBarChart.vue - 运动柱形图组件
 *
 * Chart.js 按需引入 + 生命周期管理
 * - 只引入 BarController、CategoryScale 等必要模块，减小打包体积
 * - onMounted 创建实例，onUnmounted 调用 destroy() 防止内存泄漏
 * - watch props 变化时调用 chart.update() 实现数据刷新
 */
import { ref, watch, onMounted, onUnmounted } from "vue";
import {
  Chart,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
} from "chart.js";

// Chart.js tree-shaking 按需注册
// 只注册用到的组件，实际打包体积远小于全量引入的 60KB
Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

const props = defineProps<{
  labels: string[]; // 日期标签数组（如 ['3/01', '3/02', ...]）
  data: number[]; // 每日运动总时长数组（分钟）
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);
let chartInstance: Chart | null = null;

/**
 * 创建或更新柱形图
 */
function createChart() {
  if (!canvasRef.value) return;

  // 如果已存在实例，先销毁防止内存泄漏
  if (chartInstance) {
    chartInstance.destroy();
  }

  const ctx = canvasRef.value.getContext("2d");
  if (!ctx) return;

  // 创建渐变色用于柱子填充
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, "rgba(54, 162, 235, 0.8)");
  gradient.addColorStop(1, "rgba(54, 162, 235, 0.3)");

  chartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: props.labels,
      datasets: [
        {
          data: props.data,
          backgroundColor: gradient,
          borderRadius: 6, // 圆角柱子
          borderSkipped: false, // 所有角都圆
          barPercentage: 0.6, // 柱子宽度占比
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        tooltip: {
          callbacks: {
            label: (context) => `${context.parsed.y} 分钟`,
          },
        },
        // 不显示图例（只有一个数据集）
        legend: { display: false } as any,
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            color: "#999",
            font: { size: 11 },
          },
        },
        y: {
          beginAtZero: true,
          grid: { color: "rgba(0,0,0,0.05)" },
          ticks: {
            color: "#ccc",
            font: { size: 11 },
            stepSize: 30,
          },
        },
      },
    },
  });
}

// 监听 props 变化，更新图表数据
watch(
  () => [props.labels, props.data],
  () => {
    if (chartInstance) {
      chartInstance.data.labels = props.labels;
      chartInstance.data.datasets[0].data = props.data;
      chartInstance.update();
    }
  },
  { deep: true },
);

onMounted(() => {
  createChart();
});

// 组件卸载时释放 Chart 实例，防止内存泄漏
onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
});
</script>

<template>
  <div class="chart-wrapper">
    <canvas ref="canvasRef"></canvas>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.chart-wrapper {
  width: 100%;
  height: rpx(400);
  padding: rpx(20) rpx(10);
}
</style>
