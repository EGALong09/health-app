<script setup lang="ts">
/**
 * NewsSwiper.vue - 资讯轮播图组件
 *
 * 使用 Vant van-swipe 展示推荐文章
 * 图片上叠加半透明遮罩 + 文章标题，点击跳转详情
 */
import type { Article } from "@/api/model/articleModel";
import { useRouter } from "vue-router";

defineProps<{
  articles: Article[];
}>();

const router = useRouter();

function goToDetail(id: number) {
  router.push(`/news/${id}`);
}
</script>

<template>
  <div class="swiper-wrapper" v-if="articles.length">
    <van-swipe :autoplay="3000" indicator-color="#fff" class="news-swipe">
      <van-swipe-item
        v-for="article in articles"
        :key="article.id"
        @click="goToDetail(article.id)"
      >
        <div class="swipe-item-content">
          <van-image
            :src="article.cover"
            fit="cover"
            class="swipe-image"
            lazy-load
          />
          <!-- 半透明遮罩 + 文章标题 -->
          <div class="overlay">
            <span class="overlay-title">{{ article.title }}</span>
          </div>
        </div>
      </van-swipe-item>
    </van-swipe>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.swiper-wrapper {
  margin: rpx(20) rpx(20) rpx(10);
  border-radius: rpx(24);
  overflow: hidden;
  box-shadow: 0 rpx(4) rpx(16) rgba(0, 0, 0, 0.08);
}

.news-swipe {
  height: rpx(360);
}

.swipe-item-content {
  position: relative;
  width: 100%;
  height: 100%;
}

.swipe-image {
  width: 100%;
  height: rpx(360);
}

// 使用 :deep 穿透 van-image 的内部 img 元素
:deep(.van-image__img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: rpx(24) rpx(20);
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.6));

  .overlay-title {
    color: #fff;
    font-size: rpx(28);
    font-weight: 600;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  }
}
</style>
