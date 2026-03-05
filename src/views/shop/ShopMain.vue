<script setup lang="ts">
/**
 * ShopMain.vue - 商城主页
 *
 * 功能：
 * 1. 顶部搜索框（van-search，300ms 防抖过滤）
 * 2. 双列商品网格
 * 3. 图片懒加载
 * 搜索输入框做 300ms 防抖，在用户停止输入 300ms 后才发请求，
 * 避免每敲一个字符都触发请求，减少无效请求数量。
 */
import { ref, onMounted } from "vue";
import { shopApi } from "@/api/shop";
import type { Product } from "@/api/model/productModel";
import ProductCard from "./components/ProductCard.vue";

const products = ref<Product[]>([]);
const allProducts = ref<Product[]>([]); // 全量商品缓存（前端搜索用）
const searchKeyword = ref("");
const isLoading = ref(true);

// ==================== 防抖搜索 ====================
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * 手写防抖函数
 * 连续触发时只执行最后一次。好比电梯 —— 有人进来就重新计时，等没人进了才关门。
 */
function onSearchInput(value: string) {
  // 清除上一个定时器
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = setTimeout(() => {
    filterProducts(value);
  }, 300); // 300ms 防抖延迟
}

/**
 * 前端本地过滤（Mock 模式下直接前端过滤，不走后端搜索）
 * 如果接入真实后端，改为调用 shopApi.getProducts(keyword) 即可
 */
function filterProducts(keyword: string) {
  if (!keyword.trim()) {
    products.value = allProducts.value;
    return;
  }

  const kw = keyword.toLowerCase();
  products.value = allProducts.value.filter(
    (p) =>
      p.title.toLowerCase().includes(kw) || p.desc.toLowerCase().includes(kw),
  );
}

// ==================== 获取商品数据 ====================
async function fetchProducts() {
  isLoading.value = true;
  try {
    const data = await shopApi.getProducts();
    allProducts.value = data;
    products.value = data;
  } catch (error) {
    console.error("获取商品列表失败", error);
  } finally {
    isLoading.value = false;
  }
}

// ==================== 初始化 ====================
onMounted(() => {
  fetchProducts();
});
</script>

<template>
  <div class="shop-page">
    <!-- 搜索框 -->
    <div class="search-wrapper">
      <van-search
        v-model="searchKeyword"
        placeholder="搜索健康好物"
        shape="round"
        @update:model-value="onSearchInput"
      />
    </div>

    <!-- 加载中 -->
    <div v-if="isLoading" class="loading-area">
      <van-loading size="36px" vertical>加载中...</van-loading>
    </div>

    <!-- 搜索无结果 -->
    <div v-else-if="products.length === 0" class="empty-area">
      <van-empty
        :description="searchKeyword ? '没有找到相关商品' : '暂无商品'"
      />
    </div>

    <!-- 双列商品网格 -->
    <div v-else class="product-grid">
      <ProductCard
        v-for="product in products"
        :key="product.id"
        :product="product"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.shop-page {
  background-color: #f5f6fa;
  min-height: 100vh;
}

.search-wrapper {
  padding: rpx(10) rpx(10) 0;
}

.loading-area {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 50vh;
}

.empty-area {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 50vh;
}

// 双列商品网格
.product-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: rpx(16);
  padding: rpx(16) rpx(20) rpx(30);
}
</style>
