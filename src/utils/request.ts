import axios from "axios";
import { closeToast, showFailToast } from "vant";
import { useUserStore } from "@/store/user"; // 稍后创建
import router from "@/router";

// 创建实例
const service = axios.create({
    // 这里的 /api 是为了配合 Vite 的代理（解决跨域），后面会在 vite.config.ts 配置
    baseURL: "/api",
    timeout: 10000,
});

// 请求拦截器：每次发请求自动带上 Token
service.interceptors.request.use(
    (config) => {
        const userStore = useUserStore();
        if (userStore.token) {
            config.headers.Authorization = userStore.token;
        }
        return config;
    },
    (error) => Promise.reject(error),
);

// 响应拦截器：统一处理后端返回
service.interceptors.response.use(
    (response) => {
        const res = response.data;

        if (res.code === 200) {
            closeToast();
            return res.data; //只返回核心数据
        } else {
            // 业务错误
            showFailToast(res.msg || "操作失败");
            return Promise.reject(new Error(res.msg || "Error"));
        }
    },
    (error) => {
        // HTTP 状态码错误
        showFailToast(error.message || "网络异常");
        return Promise.reject(error);
    },
);

export default service;
