import request from "@/utils/request";
import type { UserProfile } from "@/api/model/userModel";

export const userApi = {
    // 核心功能：获取用户完整信息（GET 查询接口，不会修改数据）
    getUserInfo: () => {
        return request.get<any, UserProfile>("/user/info", {
            params: { id: localStorage.getItem("userId") },
        });
    },

    // 更新个人资料
    updateUserInfo: (data: Partial<UserProfile>) => {
        return request.post<any, UserProfile>("/user/update", data);
    },
};
