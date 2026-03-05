<template>
    <div class="vip-wrapper">
        <div class="vip-card" v-press @click="goPage">
            <div class="left">
                <div class="vip-title">
                    <span class="vip-icon">VIP</span>
                    <span class="text">叉叉健康会员</span>
                </div>
                <div class="vip-sub">海量课程，免费下载 ></div>
            </div>
            <div class="right-btn">立即开通</div>
        </div>
    </div>
</template>

<script setup lang="ts">
import router from '@/router';

const goPage = () => {
    router.push({ path: '/user/wait', query: { id: 12 } });
};
</script>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.vip-wrapper {
    padding: 0 rpx(30);
    margin-bottom: rpx(30);
}

.vip-card {
    @include clickable;
    background: linear-gradient(90deg, #fef6e5 0%, #fcebc2 100%);
    border-radius: rpx(24);
    padding: rpx(30);
    display: flex;
    justify-content: space-between;
    align-items: center;

    .left {
        .vip-title {
            display: flex;
            align-items: center;
            font-weight: bold;
            color: #5c3e06;
            font-size: rpx(36);
            margin-bottom: rpx(10);
            .vip-icon {
                background: #5c3e06;
                color: #fcebc2;
                padding: 0 rpx(8);
                font-size: rpx(24);
                margin-right: rpx(10);
                border-radius: 2px;
            }
        }
        .vip-sub {
            font-size: rpx(26);
            color: #8a6d3b;
        }
    }

    .right-btn {
        background: #333;
        color: #fcebc2;
        padding: rpx(12) rpx(24);
        border-radius: rpx(30);
        font-size: rpx(28);
    }
}
</style>
