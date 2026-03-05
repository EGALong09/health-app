<script setup lang="ts">
import { ref } from "vue";

import UserHeader from "./components/UserHeader.vue";
import ActionGrid from "./components/ActionGrid.vue";
import VipBanner from "./components/VipBanner.vue";
import DashboardCards from "./components/DashboardCards.vue";
import MenuList from "./components/MenuList.vue";
</script>

<template>
    <div class="page-container">
        <UserHeader />

        <ActionGrid />

        <div class="main-content">
            <VipBanner />

            <DashboardCards />

            <MenuList />
        </div>
    </div>
</template>

<style lang="scss" scoped>
@use "@/assets/styles/utils.scss" as *;

.page-container {
    background-color: #f5f6fa; /* 整体背景是浅灰色 */
    display: flex;
    flex-direction: column;
}

.main-content {
    flex: 1;
    /* 这里不需要 padding，因为组件内部自己处理了边距，
     或者你也可以在这里统一加 padding: 0 rpx(30); 
     看积木怎么设计的。
  */
}
</style>
