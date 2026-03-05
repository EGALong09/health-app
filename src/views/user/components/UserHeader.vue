<script setup lang="ts">
import { useUserStore } from "@/store/user";
import { computed } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const userStore = useUserStore();

const gender = computed(() => {
    return userStore.userInfo?.gender || "未知性别";
});

// 计算年龄（实际应该根据 birthday 算）
const age = computed(() => {
    if (!userStore.userInfo?.birthday) return "未知年龄";

    const birthDate = new Date(userStore.userInfo.birthday);
    if (isNaN(birthDate.getTime())) return "未知年龄";

    const today = new Date();
    let ageVal = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();

    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        ageVal--;
    }

    return ageVal + "岁";
});

// 身高显示
const heightInfo = computed(() => {
    return userStore.userInfo?.height
        ? userStore.userInfo.height + "cm"
        : "未知身高";
});

// 已登录跳基本信息页，未登录跳登录页
const onHeaderClick = () => {
    if (userStore.isLogin) {
        router.push("/user/userInfo");
    } else {
        router.push("/login");
    }
};
</script>

<template>
    <div class="header-container" v-press @click="onHeaderClick">
        <div class="user-info">
            <van-image
                round
                width="60px"
                height="60px"
                :src="userStore.avatarSrc"
                fit="cover"
                class="avatar"
            />
            <div class="text-area">
                <div class="nickname">
                    {{
                        userStore.userInfo?.name ||
                        (userStore.isLogin ? "加载中..." : "点击登录")
                    }}
                </div>
                <div class="stats" v-if="userStore.isLogin">
                    <span>{{ gender }}</span>
                    <span class="divider">|</span>
                    <span>{{ heightInfo }}</span>
                    <span class="divider">|</span>
                    <span>{{ age }}</span>
                </div>
                <div class="stats" v-else>登录以查看健康数据</div>
            </div>
        </div>

        <div class="action-icon">
            <van-icon name="plus" size="24" class="plus-icon" />
        </div>
    </div>
</template>

<style lang="scss" scoped>
.header-container {
    @include clickable;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: rpx(40) rpx(30);
    background-color: #fff;
}

.user-info {
    display: flex;
    align-items: center;
    .avatar {
        border: 1px solid #eee;
        margin-right: rpx(24);
    }
    .text-area {
        .nickname {
            // background-color: red;
            font-size: rpx(44);
            font-weight: bold;
            text-align: left;
            color: #333;
            margin-bottom: rpx(10);
        }
        .stats {
            // background-color: green;
            font-size: rpx(28);
            color: #666;
            display: flex;
            align-items: center;
        }
        .divider {
            margin: 0 rpx(10);
            color: #ddd;
            font-size: rpx(24);
        }
    }
}

.action-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: rpx(56);
    height: rpx(56);
    border-radius: 50%;
    margin-right: rpx(25);
    border: 2px solid #999;
    color: #888;
    cursor: pointer;

    .plus-icon {
        font-weight: bold;
        // 通过 -webkit-text-stroke 让加号线条更粗
        -webkit-text-stroke: 1px currentColor;
    }
}
</style>
