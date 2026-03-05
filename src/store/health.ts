import { defineStore } from "pinia";
import { ref } from "vue";
import { healthApi } from "@/api/health";
import { healthUtils } from "@/utils/healthUtils";
import { useUserStore } from "./user";
import type { SportsData } from "@/api/model/healthModel";

// 定义今天的数据缓存结构
interface DailyHealthData {
  date: string;
  totalDuration: number;
  totalCalories: number;
  weight: number;
  weightDate?: string;
  sleepTime: number; // 睡眠小时数
  sports: SportsData; // 各运动类型详情 { running, swimming, ball }
}

export const useHealthStore = defineStore("health", () => {
  // 优先从本地恢复今日的运动缓存
  const getStorageData = (): DailyHealthData | null => {
    try {
      const raw = localStorage.getItem("healthData");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const todayData = ref<DailyHealthData | null>(getStorageData());
  const isLoading = ref(false);

  /**
   * 判断当前缓存是否还是今天的数据
   */
  const isCacheValidForToday = () => {
    if (!todayData.value) return false;
    // 简单用原生日期比对 YYYY-MM-DD
    const todayStr = new Date().toISOString().split("T")[0];
    return todayData.value.date === todayStr;
  };

  /**
   * 获取或刷新今天的健康面板聚合数据
   */
  async function fetchTodayHealthSummary(force: boolean = false) {
    const userStore = useUserStore();
    if (!userStore.userId || !userStore.token) {
      clearHealthData();
      return;
    }

    const currentUserId = userStore.userId || "anonymous";
    const todayStr = new Date().toISOString().split("T")[0] || "";

    // 已经有今天的数据就不强刷，按需调用
    if (!force && isCacheValidForToday()) {
      return;
    }

    isLoading.value = true;
    try {
      // 获取今日所有健康记录
      const log = await healthApi.getDailyHealthLog(currentUserId, todayStr);

      let totalDuration = 0;
      let extraCalories = 0;
      let currentWeight = 0;
      let currentWeightDate = "";
      let currentSleepTime = 0;
      let currentSports: SportsData = { running: 0, swimming: 0, ball: 0 };

      if (log) {
        currentWeight = log.weight || 0;
        currentWeightDate = log.weightDate || log.date || todayStr;
        currentSleepTime = log.sleepTime || 0;

        // mock-server 返回的 log.sports 是 { running, swimming, ball }
        if (log.sports) {
          currentSports = {
            running: log.sports.running || 0,
            swimming: log.sports.swimming || 0,
            ball: log.sports.ball || 0,
          };
        }

        // 将 sports 转换为数组计算总时长和卡路里
        const exercises = [];
        if (currentSports.running)
          exercises.push({ type: "跑步", duration: currentSports.running });
        if (currentSports.swimming)
          exercises.push({ type: "游泳", duration: currentSports.swimming });
        if (currentSports.ball)
          exercises.push({ type: "打球", duration: currentSports.ball });

        // 计算双栏需要的数据
        totalDuration = healthUtils.calculateTotalDuration(exercises);
        extraCalories = healthUtils.calculateTotalCalories(exercises);
      }

      let baseBMR = 0;
      if (userStore.userInfo?.height && currentWeight) {
        baseBMR = healthUtils.calculateBMR(
          userStore.userInfo.gender || "男",
          currentWeight,
          userStore.userInfo.height,
        );
      }

      // 总消耗 = 基础代谢 + 运动额外发热
      const totalCalories = baseBMR + extraCalories;

      // 写入响应式中心与 localStorage
      todayData.value = {
        date: todayStr || "",
        totalDuration,
        totalCalories,
        weight: currentWeight,
        weightDate: currentWeightDate,
        sleepTime: currentSleepTime,
        sports: currentSports,
      };
      localStorage.setItem("healthData", JSON.stringify(todayData.value));
    } catch (error) {
      console.error("获取今日运动统计失败", error);
    } finally {
      isLoading.value = false;
    }
  }

  /**
   * 退出登录或清空时调用
   */
  function clearHealthData() {
    todayData.value = null;
    localStorage.removeItem("healthData");
  }

  return {
    todayData,
    isLoading,
    fetchTodayHealthSummary,
    clearHealthData,
  };
});
