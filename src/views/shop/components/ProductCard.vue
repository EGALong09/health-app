<script setup lang="ts">
/**
 * ProductCard.vue - 商品卡片组件
 *
 * 使用 van-image 的 lazy-load 实现图片懒加载
 */
import type { Product } from "@/api/model/productModel";

defineProps<{
  product: Product;
}>();
</script>

<template>
  <div class="product-card">
    <van-image
      :src="product.image"
      fit="cover"
      class="product-image"
      lazy-load
    />
    <div class="product-info">
      <div class="product-title">{{ product.title }}</div>
      <div class="product-desc">{{ product.desc }}</div>
      <div class="product-price">
        <span class="price-symbol">¥</span>
        <span class="price-value">{{ product.price }}</span>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.product-card {
  background: #fff;
  border-radius: rpx(20);
  overflow: hidden;
  box-shadow: 0 rpx(4) rpx(16) rgba(0, 0, 0, 0.05);
  transition: transform 0.15s ease;

  &:active {
    transform: scale(0.97);
  }
}

.product-image {
  width: 100%;
  height: rpx(300);
}

:deep(.van-image__img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-info {
  padding: rpx(20) rpx(16) rpx(24);
}

.product-title {
  font-size: rpx(28);
  font-weight: 600;
  color: #333;
  margin-bottom: rpx(8);
  // 单行省略
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-desc {
  font-size: rpx(22);
  color: #999;
  margin-bottom: rpx(12);
  // 单行省略
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-price {
  color: #ff4444;

  .price-symbol {
    font-size: rpx(22);
  }

  .price-value {
    font-size: rpx(34);
    font-weight: 700;
  }
}
</style>
