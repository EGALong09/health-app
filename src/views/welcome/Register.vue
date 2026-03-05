<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { showSuccessToast, showToast } from "vant"; // 引入 Vant 的提示工具
import { authApi } from "@/api/auth";

import AuthLayout from "./components/AuthLayout.vue";

const router = useRouter();
const isLoading = ref(false); // 注册按钮的加载状态

// 表单数据：比登录页多了一个“确认密码”
const registerForm = reactive({
    account: "",
    password: "",
    rePassword: "",
});

// 核心逻辑：处理注册
const handleRegister = async () => {
    console.log("👆 按钮被点击了！isLoading:", isLoading.value);
    // 基础非空校验
    if (
        !registerForm.account ||
        !registerForm.password ||
        !registerForm.rePassword
    ) {
        showToast("请填写完整信息");
        return;
    }

    // 校验两次密码是否一致
    if (registerForm.password !== registerForm.rePassword) {
        showToast("两次输入的密码不一致");
        return;
    }

    // 校验密码格式
    if (
        !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/.test(
            registerForm.password,
        ) &&
        !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/.test(
            registerForm.rePassword,
        )
    ) {
        showToast("密码必须包含大小写和数字，且不能少于8位");
        return;
    }

    // 校验手机号格式
    if (!/^1[3-9]\d{9}$/.test(registerForm.account)) {
        showToast("手机号格式不正确");
        return;
    }

    isLoading.value = true; // 开始转圈圈

    try {
        // 调用 API (在 api/auth.ts 里写好的 register 方法)
        await authApi.register({
            id: registerForm.account.toString(),
            password: registerForm.password,
        });

        // 注册成功
        showSuccessToast("注册成功");

        // 延迟跳转回登录页
        setTimeout(() => {
            router.push("/login"); // 或者 router.back() 返回上一页
        }, 1000);
    } catch (error) {
        // 错误处理交给了 request.ts 里的拦截器，这里打印一下即可
        console.error(error);
    } finally {
        isLoading.value = false; // 停止转圈
    }
};

// 跳转回登录页
const goLogin = () => {
    router.push("/login");
};
</script>

<template>
    <AuthLayout title="注册新账号" subTitle="欢迎加入">
        <div class="infoBox">
            <div class="icon-wrapper">
                <van-icon name="phone-o" size="24" color="#626464" />
            </div>
            <input
                type="number"
                placeholder="请输入手机号"
                v-model="registerForm.account"
                maxlength="11"
            />
        </div>

        <div class="infoBox">
            <div class="icon-wrapper">
                <van-icon name="lock" size="24" color="#626464" />
            </div>
            <input
                type="password"
                placeholder="设置密码"
                v-model="registerForm.password"
            />
        </div>

        <div class="infoBox">
            <div class="icon-wrapper">
                <van-icon name="shield-o" size="24" color="#626464" />
            </div>
            <input
                type="password"
                placeholder="确认密码"
                v-model="registerForm.rePassword"
            />
        </div>

        <div class="infoBox">
            <van-button
                :loading="isLoading"
                loading-text="注册中..."
                class="main-btn"
                @click="handleRegister"
            >
                注册
            </van-button>
        </div>

        <div class="link-text" @click="goLogin">
            <span>已有账号？去登录 ></span>
        </div>
    </AuthLayout>
</template>

<style lang="scss" scoped>
.infoBox {
    position: relative;
    margin-bottom: rpx(30);

    .icon-wrapper {
        position: absolute;
        left: rpx(32);
        top: 50%;
        transform: translateY(-50%);
        width: rpx(45);
        height: rpx(40);
        border-right: 1px solid #dedede;
        padding-right: rpx(20);
        display: flex;
        align-items: center;
        z-index: 2;
    }

    input {
        width: 100%;
        box-sizing: border-box;
        padding: 0 rpx(20) 0 rpx(120);
        height: rpx(110);
        line-height: rpx(110);
        background: #f8f7fc;
        border: 1px solid #e9e9e9;
        font-size: rpx(32);
        color: #555;
        border-radius: rpx(55);
        outline: none;
        transition: border-color 0.3s;

        &:focus {
            border-color: #4bc0c8; // 聚焦时高亮一下
        }
    }

    // 按钮样式
    .main-btn {
        width: 100%;
        height: rpx(100);
        font-size: rpx(32);
        background: linear-gradient(45deg, #04cc83, #4bc0c8);
        border: none;
        border-radius: rpx(50);
        box-shadow: 0 5px 7px 0 rgba(86, 119, 252, 0.2);
        color: #fff;
        margin-top: rpx(20);

        &:active {
            opacity: 0.9;
        }
    }
}

// 底部链接样式
.link-text {
    text-align: center;
    color: #aaaaaa;
    font-size: rpx(30);
    margin-top: rpx(20);
    cursor: pointer;

    &:active {
        color: #333;
    }
}
</style>
