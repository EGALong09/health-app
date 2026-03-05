<template>
    <div class="menu-list">
        <div class="section no-title">
            <van-cell
                v-for="(item, index) in menuItems"
                :key="item.title"
                :title="item.title"
                :value="item.value"
                is-link
                center
                v-press
                @click="goPage(index)"
            >
                <template #icon>
                    <div class="icon-bg" :style="{ background: item.bgColor }">
                        <van-icon :name="item.icon" :color="item.iconColor" />
                    </div>
                </template>
            </van-cell>
        </div>
    </div>
</template>

<script setup lang="ts">
import router from '@/router';

const menuItems = [
    {
        title: "我的路线库",
        icon: "location",
        bgColor: "#eef2ff",
        iconColor: "#4f46e5",
    },
    {
        title: "App 设置",
        icon: "setting",
        bgColor: "#f3e8ff",
        iconColor: "#9333ea",
    },
    {
        title: "三方数据管理",
        icon: "cluster",
        bgColor: "#ecfdf5",
        iconColor: "#10b981",
    },
    {
        title: "设备授权管理",
        icon: "shield-check",
        bgColor: "#ecfdf5",
        iconColor: "#10b981",
    },
    {
        title: "帮助与反馈",
        icon: "comment",
        bgColor: "#fffbeb",
        iconColor: "#f59e0b",
    },
    {
        title: "设备共享",
        icon: "exchange",
        bgColor: "#eff6ff",
        iconColor: "#3b82f6",
    },
    {
        title: "App 版本",
        value: "V3.49.0",
        icon: "info",
        bgColor: "#eef2ff",
        iconColor: "#6366f1",
    },
];

const goPage = (index: number) => {
    router.push({ path: '/user/wait', query: { id: index + 5 } });
};
</script>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.menu-list {
    padding: 0 rpx(30);
    padding-bottom: rpx(120);
}

.section {
    background: #fff;
    border-radius: rpx(24);
    overflow: hidden;
    margin-bottom: rpx(24);
    text-align: left;
    .title {
        padding: rpx(24) rpx(30) 0;
        font-weight: bold;

        font-size: rpx(34);
    }
}
.no-title {
    padding-top: rpx(10);
}

/* 覆盖 van-cell 默认的 active 效果，统一用 v-press 的 brightness 方案 */
:deep(.van-cell) {
    @include clickable;
}

/* 圆形彩色图标背景 */
.icon-bg {
    width: rpx(50);
    height: rpx(50);
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-right: rpx(20);
    font-size: rpx(32);
}
</style>
