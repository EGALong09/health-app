<script setup lang="ts">
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { showSuccessToast, showToast } from "vant";
import { authApi } from "@/api/auth";
import { useUserStore } from "@/store/user";

import AuthLayout from "./components/AuthLayout.vue";

// 初始化路由器和仓库
const router = useRouter();
const userStore = useUserStore();
// 定义按钮的加载状态
const isLoading = ref(false);

// 定义表单数据
const loginForm = reactive({
    account: "", // 手机号
    password: "", // 密码
});

// 核心逻辑
const handleLogin = async () => {
    if (!loginForm.account || !loginForm.password) {
        showToast("请填写完整信息");
        return;
    }

    try {
        // 开始转圈圈
        isLoading.value = true;

        const data = await authApi.login({
            id: loginForm.account.toString(),
            password: loginForm.password,
        });

        // 拿到数据
        console.log("登录成功，后端返回的数据：", data);

        // 存Token + 拉取用户信息
        await userStore.login(data.token, loginForm.account);

        // 提示用户
        showSuccessToast("登录成功");

        // 跳转页面 (去首页)
        setTimeout(() => {
            router.replace("/user");
        }, 1000);
    } catch (error) {
        // 如果出错了只需要把错误打印出来
        console.error("登录出错了:", error);
    } finally {
        // 无论成功还是失败，最后都要把圈圈停下来，让按钮变回原样。
        isLoading.value = false;
    }
};

// 跳转去注册页
const goRegister = () => {
    router.push("/register");
};
</script>

<template>
    <AuthLayout title="您好！请先登录" subTitle="叉叉健康">
        <div class="infoBox">
            <div class="icon-wrapper">
                <van-icon name="phone-o" size="24" color="#626464" />
            </div>
            <input
                type="number"
                placeholder="请输入手机号"
                v-model="loginForm.account"
                maxlength="11"
            />
        </div>

        <div class="infoBox">
            <div class="icon-wrapper">
                <van-icon name="lock" size="24" color="#626464" />
            </div>
            <input
                type="password"
                placeholder="请输入密码"
                v-model="loginForm.password"
            />
        </div>

        <div class="infoBox">
            <van-button
                :loading="isLoading"
                loading-text="登录中..."
                class="login-btn"
                @click="handleLogin"
            >
                登 录
            </van-button>
        </div>

        <div class="another" @click="goRegister">
            <span>还没有账号？点击注册 ></span>
        </div>

        <div class="other-login">
            <div class="divider">————— 其他登录方式选择 —————</div>
            <van-icon name="wechat" color="#16d46b" size="32" />
        </div>
    </AuthLayout>
</template>

<style lang="scss" scoped>
.infoBox {
    position: relative;
    margin-bottom: rpx(40);

    /* 图标容器 */
    .icon-wrapper {
        position: absolute;
        left: rpx(32);
        top: 50%;
        transform: translateY(-50%);
        width: rpx(45);
        height: rpx(40);
        border-right: 1px solid #dedede; /* 竖线 */
        padding-right: rpx(20);
        display: flex;
        align-items: center;
        z-index: 2;
    }

    /* 输入框本体 */
    input {
        width: 100%;
        box-sizing: border-box; /* 关键：防止padding撑破容器 */
        padding: 0 rpx(20) 0 rpx(120); /* 左边留出图标的位置 */
        height: rpx(110);
        line-height: rpx(110);
        background: #f8f7fc;
        border: 1px solid #e9e9e9;
        font-size: rpx(32);
        color: #555;
        border-radius: rpx(55); /* 胶囊圆角 */
        outline: none; /* 去掉点击时的蓝框 */
    }

    /* 登录按钮样式覆盖 */
    .login-btn {
        width: 100%;
        height: rpx(100);
        font-size: rpx(32);
        background: linear-gradient(45deg, #04cc83, #4bc0c8);
        border: none;
        border-radius: rpx(50);
        box-shadow: 0 5px 7px 0 rgba(86, 119, 252, 0.2);
        color: #fff;
        margin-top: rpx(20);
    }
}

.another {
    text-align: center;
    color: #aaaaaa;
    font-size: rpx(30);
    margin-top: rpx(20);
    cursor: pointer;
}

.other-login {
    // background: red;
    position: absolute;
    bottom: 0%;
    width: 100%;
    text-align: center;
    color: #aaaaaa;

    .divider {
        font-size: rpx(24);
        margin-bottom: rpx(30);
        opacity: 0.6;
    }

    .icons {
        // background: red;
        display: flex;
        justify-content: center;
    }
}
</style>
