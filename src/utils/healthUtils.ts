/**
 * healthUtils.ts
 *
 * 健康与运动换算计算
 * 负责提供不依赖后端的运动消耗测算规则、基础代谢 BMR、以及基础指标公式。
 */

// 定义一些常见运动类别及其每分钟消耗卡路里中位数（范例）
const exerciseCaloriePerMinute: Record<string, number> = {
    "跑步": 10.5,
    "骑行": 8.0,
    "游泳": 11.0,
    "力量训练": 6.5,
    "瑜伽": 3.0,
    "健走": 5.0,
    "默认": 5.0, // 未知运动的默认消耗率
};

export const healthUtils = {
    /**
     * 计算单次运动记录燃烧的卡路里数值
     * @param type 运动类别
     * @param durationMinutes 运动经过的时长 (分钟)
     * @returns 燃烧的卡路里 (kcal)，四舍五入到整数
     */
    calculateExerciseCalories(type: string, durationMinutes: number): number {
        if (durationMinutes <= 0) return 0;
        const rate = exerciseCaloriePerMinute[type] ?? exerciseCaloriePerMinute["默认"] ?? 5;
        return Math.round(rate * durationMinutes);
    },

    /**
     * 根据多个不同运动的记录计算出【今日总消耗卡路里】
     * @param exercises 包含运动类型和分钟数的数组
     * @returns 今日总消耗 (kcal)
     */
    calculateTotalCalories(exercises: { type: string; duration: number }[]): number {
        if (!exercises || exercises.length === 0) return 0;
        const total = exercises.reduce((sum, record) => {
            return sum + this.calculateExerciseCalories(record.type, record.duration);
        }, 0);
        return total;
    },

    /**
     * 计算【今日总运动时间】(分钟)
     * @param exercises 包含运动分钟数的数组
     */
    calculateTotalDuration(exercises: { duration: number }[]): number {
        if (!exercises || exercises.length === 0) return 0;
        return exercises.reduce((sum, record) => sum + record.duration, 0);
    },

    /**
     * 计算基础代谢消耗 (BMR) - 采用 Mifflin-St Jeor 公式
     * @param gender 性别
     * @param weight 体重 kg
     * @param height 身高 cm
     * @param age 年龄 (简化为默认获取)
     */
    calculateBMR(gender: string, weight: number, height: number, age: number = 25): number {
        if (!weight || !height) return 0;
        let bmr = 10 * weight + 6.25 * height - 5 * age;
        bmr = gender === "男" ? bmr + 5 : bmr - 161;
        // 加上最基础的消化热效应和日常站起走动，粗略乘以 1.2
        return Math.round(bmr * 1.2);
    },

    /**
     * 计算 BMI 
     * @param weight kg
     * @param height cm
     */
    calculateBMI(weight: number, height: number): number {
        if (!weight || !height) return 0;
        const hMeter = height / 100;
        const bmi = weight / (hMeter * hMeter);
        return Number(bmi.toFixed(1));
    }
};
