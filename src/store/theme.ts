import { defineStore } from "pinia";
import { ref } from "vue";

export const useThemeStore = defineStore("theme", () => {
    // 默认主题色 (天蓝色)
    const themeColor = ref(localStorage.getItem("themeColor") || "#3b82f6");

    // 预设的颜色列表 (供用户选择)
    const presetColors = [
        {
            name: "天空蓝",
            value: "#3b82f6",
            gradient: "linear-gradient(135deg, #60a5fa, #3b82f6)",
        },
        {
            name: "翡翠绿",
            value: "#10b981",
            gradient: "linear-gradient(135deg, #34d399, #059669)",
        },
        {
            name: "活力橙",
            value: "#f59e0b",
            gradient: "linear-gradient(135deg, #fbbf24, #d97706)",
        },
        {
            name: "少女粉",
            value: "#ec4899",
            gradient: "linear-gradient(135deg, #f472b6, #db2777)",
        },
        {
            name: "暗夜紫",
            value: "#8b5cf6",
            gradient: "linear-gradient(135deg, #a78bfa, #7c3aed)",
        },
    ];

    // 切换主题
    function setTheme(color: string) {
        themeColor.value = color;
        localStorage.setItem("themeColor", color);
    }

    // 获取当前颜色的渐变背景 (用于头部)
    function getCurrentGradient() {
        const found = presetColors.find((c) => c.value === themeColor.value);
        return found ? found.gradient : presetColors[0]?.gradient || "";
    }

    return { themeColor, presetColors, setTheme, getCurrentGradient };
});
