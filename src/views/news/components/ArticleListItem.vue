<script setup lang="ts">
/**
 * ArticleListItem.vue - 资讯列表项卡片
 *
 * 左侧：标题 + 摘要
 * 右侧：缩略图（van-image 懒加载）
 * 点击整卡跳转文章详情
 */
import type { Article } from "@/api/model/articleModel";
import { useRouter } from "vue-router";

const props = defineProps<{
  article: Article;
}>();

const router = useRouter();

function goToDetail() {
  router.push(`/news/${props.article.id}`);
}
</script>

<template>
  <div class="article-item" @click="goToDetail">
    <div class="article-info">
      <div class="article-title">{{ article.title }}</div>
      <div class="article-summary">{{ article.summary }}</div>
      <div class="article-meta">
        <span class="love-count">❤️ {{ article.loveNum }}</span>
      </div>
    </div>
    <div class="article-cover">
      <van-image
        :src="article.cover"
        width="80"
        height="80"
        fit="cover"
        radius="8"
        lazy-load
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.article-item {
  display: flex;
  align-items: center;
  padding: rpx(28) rpx(32);
  background: #fff;
  border-bottom: 1px solid #f5f5f5;

  &:active {
    background: #f9f9f9;
  }
}

.article-info {
  flex: 1;
  margin-right: rpx(24);
  overflow: hidden;
}

.article-title {
  font-size: rpx(30);
  font-weight: 600;
  color: #333;
  margin-bottom: rpx(10);
  // 最多两行，超出省略
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.article-summary {
  font-size: rpx(24);
  color: #999;
  margin-bottom: rpx(10);
  // 最多两行
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.article-meta {
  .love-count {
    font-size: rpx(22);
    color: #ccc;
  }
}

.article-cover {
  flex-shrink: 0;
}
</style>
