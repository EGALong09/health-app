export interface LoginParams {
    id: string;
    password: string;
}

export interface LoginRes {
    token: string;
    userId: string;
    // 如果后端还返回了其他字段，也可以加在这里
}
