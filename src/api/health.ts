import request from "@/utils/request";
import type { HealthLog } from "@/api/model/healthModel";

export const healthApi = {
  /**
   * 获取指定日期用户的健康日志
   * @param userId
   * @param date "YYYY-MM-DD"
   */
  async getDailyHealthLog(
    userId: string,
    date: string,
  ): Promise<HealthLog | null> {
    // 请求本地 mock-server 的 /health/record 接口
    const res = await request.get("/health/record", {
      params: { userId, date },
    });
    // axios 的拦截器里已经统一返回了 res.data（即真实数据层），所以这里无需再 .data
    return res as unknown as HealthLog | null;
  },

  /**
   * 录入运动记录
   * 提交后更新 health_logs 中对应日期的 sports 字段
   * @param data 包含 userId、date、type（运动类型 key）、duration（分钟）
   */
  async addExercise(data: {
    userId: string;
    date: string;
    type: string; // "running" | "swimming" | "ball"
    duration: number;
  }): Promise<void> {
    await request.post("/health/exercise", data);
  },

  /**
   * 获取截至某天最近 7 天有运动数据的记录
   * 后端只返回有数据的天（而非连续7天），保证柱形图每根柱子都有意义
   * @param userId
   * @param endDate "YYYY-MM-DD" 以该日期为终点向前查找
   */
  async getWeeklyExercise(
    userId: string,
    endDate: string,
  ): Promise<HealthLog[]> {
    const res = await request.get("/health/weekly", {
      params: { userId, endDate },
    });
    return res as unknown as HealthLog[];
  },
};
