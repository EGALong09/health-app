<script setup lang="ts">
/**
 * ArticleDetail.vue - 文章详情页
 *
 * 使用 marked 库将 Markdown 解析为 HTML，通过 v-html 渲染
 * - 通过 v-html 渲染解析后的 HTML
 * - 安全说明：文章内容来源于自己的后端数据库，非用户输入，风险可控
 */
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { marked } from "marked";
import { newsApi } from "@/api/news";
import type { Article } from "@/api/model/articleModel";

const route = useRoute();
const router = useRouter();

const article = ref<Article | null>(null);
const isLoading = ref(true);

// 将 Markdown content 解析为 HTML
const htmlContent = computed(() => {
  if (!article.value?.content) return "";
  return marked.parse(article.value.content) as string;
});

async function fetchArticle() {
  const id = Number(route.params.id);
  if (!id) return;

  isLoading.value = true;
  try {
    article.value = await newsApi.getArticleDetail(id);
  } catch (error) {
    console.error("获取文章详情失败", error);
  } finally {
    isLoading.value = false;
  }
}

function goBack() {
  router.back();
}

onMounted(() => {
  fetchArticle();
});
</script>

<template>
  <div class="article-detail-page">
    <!-- 顶部导航栏 -->
    <van-nav-bar title="文章详情" left-arrow @click-left="goBack" />

    <!-- 加载中 -->
    <div v-if="isLoading" class="loading-area">
      <van-loading size="36px" vertical>加载中...</van-loading>
    </div>

    <!-- 文章内容 -->
    <div v-else-if="article" class="article-content">
      <!-- 封面图 -->
      <van-image
        :src="article.cover"
        fit="cover"
        class="cover-image"
        lazy-load
      />

      <div class="content-body">
        <!-- 文章标题 -->
        <h1 class="article-title">{{ article.title }}</h1>

        <!-- 文章元信息 -->
        <div class="article-meta">
          <span>❤️ {{ article.loveNum }} 喜欢</span>
        </div>

        <!-- Markdown 渲染区域 -->
        <div class="markdown-body" v-html="htmlContent"></div>
      </div>
    </div>

    <!-- 文章不存在 -->
    <div v-else class="empty-area">
      <van-empty description="文章不存在" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.article-detail-page {
  background-color: #fff;
  min-height: 100vh;
}

.loading-area {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}

.cover-image {
  width: 100%;
  height: rpx(400);
}

:deep(.van-image__img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.content-body {
  padding: rpx(30) rpx(32);
}

.article-title {
  font-size: rpx(40);
  font-weight: 700;
  color: #333;
  line-height: 1.4;
  margin-bottom: rpx(16);
}

.article-meta {
  font-size: rpx(24);
  color: #999;
  margin-bottom: rpx(30);
  padding-bottom: rpx(20);
  border-bottom: 1px solid #f0f0f0;
}

// Markdown 渲染样式
.markdown-body {
  font-size: rpx(28);
  line-height: 1.8;
  color: #333;

  :deep(h2) {
    font-size: rpx(34);
    font-weight: 700;
    margin: rpx(40) 0 rpx(16);
    color: #222;
  }

  :deep(h3) {
    font-size: rpx(30);
    font-weight: 600;
    margin: rpx(30) 0 rpx(12);
    color: #333;
  }

  :deep(p) {
    margin-bottom: rpx(20);
  }

  :deep(ul),
  :deep(ol) {
    padding-left: rpx(36);
    margin-bottom: rpx(20);
  }

  :deep(li) {
    margin-bottom: rpx(8);
  }

  :deep(blockquote) {
    border-left: rpx(6) solid var(--app-primary, #36a2eb);
    padding: rpx(16) rpx(24);
    margin: rpx(20) 0;
    background: #f9f9f9;
    border-radius: rpx(8);
    color: #555;
  }

  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: rpx(20) 0;

    th,
    td {
      border: 1px solid #e5e5e5;
      padding: rpx(12) rpx(16);
      font-size: rpx(26);
      text-align: left;
    }

    th {
      background: #f5f5f5;
      font-weight: 600;
    }
  }

  :deep(strong) {
    font-weight: 700;
    color: #111;
  }
}

.empty-area {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
}
</style>
