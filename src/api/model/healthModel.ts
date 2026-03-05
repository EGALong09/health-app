// 运动数据结构
export interface SportsData {
    running: number; // 跑步分钟
    swimming: number; // 游泳分钟
    ball: number; // 打球分钟
}

// 每日健康日志接口 (对应 health_logs 表)
export interface HealthLog {
    userId: string;
    date: string; // "YYYY-MM-DD"
    weight: number; // 体重
    weightDate?: string; // 实际记录体重的真实日期 (由于会跨日继承体重)
    sleepTime: number; // 睡眠小时
    sports: SportsData; // 运动详情
}

// 单次运动记录
export interface ExerciseRecord {
    id?: number;
    userId: string;
    date: string;       // 形如 "YYYY-MM-DD"
    type: string;       // 运动类型，如 "跑步", "瑜伽"
    duration: number;   // 分钟
}
