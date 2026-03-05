<template>
    <div class="action-grid">
        <div class="grid-item" v-press v-for="(item, index) in actions" :key="item.text" @click="goPage(index)">
            <van-icon :name="item.icon" size="28" color="#333" />
            <span class="text">{{ item.text }}</span>
        </div>
    </div>
</template>

<script setup lang="ts">
import router from '@/router';

const actions = [
    { text: "我的活动", icon: "flag-o" },
    { text: "我的课程", icon: "play-circle-o" },
    { text: "我的订单", icon: "orders-o" },
    { text: "我的亲友", icon: "like-o" },
];

const goPage = (index: number) => {  
    router.push({ path: '/user/wait', query: { id: index + 1 } })
};
</script>

<style lang="scss" scoped>
.action-grid {
    display: flex;
    justify-content: space-around;
    padding: rpx(30) 0;
    background: #fff;
    margin-bottom: rpx(20);

    .grid-item {
        @include clickable;
        // background-color: red;
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: rpx(16) rpx(20);
        border-radius: rpx(16);
        // 透明元素单靠 brightness 看不出效果，所以按下时加浅灰背景
        &.pressing {
            background-color: #f0f0f0;
        }
        .text {
            margin-top: rpx(16);
            font-size: rpx(28);
            color: #666;
        }
    }
}
</style>
