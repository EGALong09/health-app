import request from "@/utils/request";
import type { LoginParams, LoginRes } from "@/api/model/loginModel";

export const authApi = {
    // 登录
    login(data: LoginParams) {
        return request({
            url: "/user/login",
            method: "POST",
            data,
            // headers: { "Content-Type": "application/x-www-form-urlencoded" }, // 你的后端似乎需要这个
        }) as Promise<LoginRes>;
    },
    // 注册
    register(data: LoginParams) {
        return request({
            url: "/user/register",
            method: "POST",
            data,
            // headers: { "Content-Type": "application/x-www-form-urlencoded" },
        });
    },
};
