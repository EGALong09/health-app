<template>
    <div class="dashboard-box">
        <div class="card big-card" v-press @click="goPage(13)">
            <div class="title">小习惯</div>
            <div class="sub">加入打卡</div>
            <div class="img-box">
                <van-icon name="gem" size="50" color="#22d3ee" />
                <div>多喝水</div>
            </div>
        </div>

        <div class="right-col">
            <div class="card small-card" v-press @click="goPage(14)">
                <div>
                    <div class="title">运动健康周报</div>
                    <div class="sub">02.09 ~ 02.15</div>
                </div>
                <van-icon name="chart-trending-o" size="24" color="#f59e0b" />
            </div>

            <div class="card small-card" v-press @click="goPage(15)">
                <div>
                    <div class="title">活力运动</div>
                    <div class="sub">好友来PK</div>
                </div>
                <van-icon name="award" size="24" color="#f97316" />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import router from '@/router';

const goPage = (id: number) => {
    router.push({ path: '/user/wait', query: { id } });
};
</script>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.dashboard-box {
    display: flex;
    padding: 0 rpx(30);
    gap: rpx(20);
    margin-bottom: rpx(30);

    .card {
        @include clickable;
        background: #fff;
        border-radius: rpx(24);
        padding: rpx(24);
        .title {
            font-weight: bold;
            font-size: rpx(32);
            color: #333;
            margin-bottom: rpx(8);
        }
        .sub {
            font-size: rpx(26);
            color: #999;
        }
    }

    .big-card {
        flex: 1;
        height: rpx(300);
        display: flex;
        flex-direction: column;
        .img-box {
            flex: 1;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            color: #06b6d4;
            font-weight: bold;
            margin-top: rpx(20);
            background: linear-gradient(180deg, #fff 0%, #ecfeff 100%);
            border-radius: rpx(16);
        }
    }

    .right-col {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: rpx(20);
        .small-card {
            flex: 1;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
    }
}
</style>
