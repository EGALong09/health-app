// 用户基础信息接口 (对应 users 表)
export interface UserProfile {
    id: string;
    name: string;
    token?: string;
    avatar: string;
    region?: string; // 地区
    birthday?: string; // 生日 "1990-01-01"
    gender?: string; // 性别 "男" / "女" / ""
    height?: number; // 最新身高 (cm)
}
