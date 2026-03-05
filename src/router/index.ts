import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/login",
    name: "Login",
    component: () => import("../views/welcome/Login.vue"),
  },
  {
    path: "/register",
    name: "Register",
    component: () => import("@/views/welcome/Register.vue"),
  },
  {
    // TabLayout 嵌套路由：4个 Tab 页面作为子路由
    path: "/",
    component: () => import("@/views/layout/TabLayout.vue"),
    redirect: "/health", // 默认进入"健康"Tab
    children: [
      {
        path: "health",
        name: "Health",
        component: () => import("@/views/health/HealthMain.vue"),
        meta: { title: "健康" },
      },
      {
        path: "news",
        name: "News",
        component: () => import("@/views/news/NewsMain.vue"),
        meta: { title: "资讯" },
      },
      {
        path: "shop",
        name: "Shop",
        component: () => import("@/views/shop/ShopMain.vue"),
        meta: { title: "购物" },
      },
      {
        path: "user",
        name: "User",
        component: () => import("@/views/user/userMain.vue"),
        meta: { title: "我的" },
      },
    ],
  },
  // 次级页面
  {
    path: "/user/userInfo",
    name: "UserProfile",
    component: () => import("@/views/user/UserProfile.vue"),
    meta: { title: "基本信息", transition: "slide" },
  },
  {
    path: "/user/wait",
    name: "Wait",
    component: () => import("@/views/user/wait.vue"),
    meta: { title: "待开发", transition: "slide" },
  },
  // ==================== 新增路由 ====================
  {
    // 运动记录页（从健康主页小组件或 BMI 大卡进入）
    path: "/health/exercise",
    name: "ExerciseRecord",
    component: () => import("@/views/health/ExerciseRecord.vue"),
    meta: { title: "运动记录", transition: "slide" },
  },
  {
    // 文章详情页（从资讯列表或轮播图进入）
    path: "/news/:id",
    name: "ArticleDetail",
    component: () => import("@/views/news/ArticleDetail.vue"),
    meta: { title: "文章详情", transition: "slide" },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
