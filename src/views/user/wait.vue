<script setup lang="ts">
import router from '@/router';
import { useRoute } from 'vue-router';
import { computed } from 'vue';

const route = useRoute();

// 1. 定义一个字典，把传过来的 id 翻译成对应的标题
const titleMap: Record<string, string> = {
    '1': '我的活动',
    '2': '我的课程',
    '3': '我的订单',
    '4': '我的亲友',
    '5': '我的路线库',
    '6': 'App 设置',
    '7': '三方数据管理',
    '8': '设备授权管理',
    '9': '帮助与反馈',
    '10': '设备共享',
    '11': 'App 版本',
    '12': '会员中心',
    '13': '小习惯',
    '14': '健康周报',
    '15': '活力运动'
};

// 2. 获取浏览器地址栏的 ?id=xxx 参数
const queryId = route.query.id as string;

// 3. 动态算出一个标题，如果没有匹配到就叫“待开发”
const pageTitle = computed(() => titleMap[queryId] || '待开发');

// ---- 导航 ----
const goBack = () => {
    router.back();
};
</script>

<template>
    <div class="page-placeholder">
        <!-- 顶部导航栏：左箭头 + 居中标题 -->
        <header class="nav-bar">
            <div class="nav-left" @click="goBack">
                <van-icon name="arrow-left" size="20" />
            </div>
            <h1 class="nav-title">{{ pageTitle }}</h1>
            <!-- 右侧占位，保持标题居中 -->
            <div class="nav-right"></div>
        </header>

        <div class="contentWrap">
             <!-- Vant 的空状态组件，提示也可以动态拼装 -->
            <van-empty :description="`${pageTitle}功能正在拼命开发中...`" />
        </div>
    </div>
</template>

<style lang="scss" scoped>
@import "@/assets/styles/navbar.scss";
.page-placeholder {
    min-height: 100vh;
    background-color: #f5f6fa;
    display: flex;
    flex-direction: column;
}

.contentWrap {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
}
</style>
