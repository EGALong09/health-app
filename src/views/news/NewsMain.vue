<script setup lang="ts">
/**
 * NewsMain.vue - 资讯主页
 *
 * 功能：
 * 1. 顶部轮播图（推荐文章）
 * 2. 下拉刷新 + 无限滚动文章列表
 * 3. 首次加载骨架屏占位
 */
import { ref, onMounted } from "vue";
import { newsApi } from "@/api/news";
import type { Article } from "@/api/model/articleModel";
import NewsSwiper from "./components/NewsSwiper.vue";
import ArticleListItem from "./components/ArticleListItem.vue";

// ==================== 轮播图数据 ====================
const recommendArticles = ref<Article[]>([]);

async function fetchRecommendArticles() {
  try {
    recommendArticles.value = await newsApi.getRecommendArticles(3);
  } catch (error) {
    console.error("获取推荐文章失败", error);
  }
}

// ==================== 文章列表分页 ====================
const articleList = ref<Article[]>([]);
const page = ref(1);
const pageSize = 5;
const loading = ref(false); // van-list 加载状态
const finished = ref(false); // 是否加载完全部
const refreshing = ref(false); // 下拉刷新状态
const firstLoading = ref(true); // 首次加载（骨架屏用）

/**
 * van-list 监听容器 scroll 事件（或 IntersectionObserver），
 * 当底部“加载触发区域”进入可视区时触发 @load 事件。
 * 通过 loading 和 finished 两个 prop 控制加载状态。
 */
async function onLoad() {
  try {
    loading.value = true;
    const data = await newsApi.getArticles(page.value, pageSize);

    if (data.length < pageSize) {
      // 如果返回数量 < 每页条数，说明没有更多了
      finished.value = true;
    }

    articleList.value.push(...data);
    page.value++;
  } catch (error) {
    console.error("加载文章列表失败", error);
    finished.value = true;
  } finally {
    loading.value = false;
    firstLoading.value = false;
  }
}

/**
 * 下拉刷新：重置分页参数，重新拉取数据
 */
async function onRefresh() {
  page.value = 1;
  finished.value = false;
  articleList.value = [];
  refreshing.value = false;
  // 重新拉取推荐文章
  await fetchRecommendArticles();
  // 触发列表的 onLoad
  await onLoad();
}

// ==================== 初始化 ====================
onMounted(() => {
  fetchRecommendArticles();
  // 手动触发首次加载，解决 van-list 因 v-if 未渲染导致 @load 不触发的问题
  onLoad();
});
</script>

<template>
  <div class="news-page">
    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <!-- 轮播图区域 -->
      <NewsSwiper :articles="recommendArticles" />

      <!-- 骨架屏：首次加载时显示 -->
      <div v-if="firstLoading" class="skeleton-area">
        <van-skeleton
          title
          :row="3"
          v-for="i in 3"
          :key="i"
          class="skeleton-item"
        />
      </div>

      <!-- 文章列表 -->
      <van-list
        v-else
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <ArticleListItem
          v-for="article in articleList"
          :key="article.id"
          :article="article"
        />
      </van-list>
    </van-pull-refresh>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.news-page {
  background-color: #f5f6fa;
  min-height: 100vh;
}

.skeleton-area {
  padding: rpx(20);
}

.skeleton-item {
  margin-bottom: rpx(20);
  padding: rpx(20);
  background: #fff;
  border-radius: rpx(16);
}
</style>
