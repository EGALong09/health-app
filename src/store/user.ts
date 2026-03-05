import { defineStore } from "pinia";
import { ref, computed } from "vue";

import { userApi } from "@/api/user";
import type { UserProfile } from "@/api/model/userModel";
import { useHealthStore } from "./health";

// 将 userInfo 也存入 localStorage，刷新页面后不丢失用户基本数据
function loadUserInfoFromStorage(): UserProfile | null {
  try {
    const raw = localStorage.getItem("userInfo");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveUserInfoToStorage(info: UserProfile | null) {
  if (info) {
    localStorage.setItem("userInfo", JSON.stringify(info));
  } else {
    localStorage.removeItem("userInfo");
  }
}

export const useUserStore = defineStore("user", () => {
  let rawToken = localStorage.getItem("token") || "";
  let rawUserId = localStorage.getItem("userId") || "";

  // 清理遗留的无效缓存
  if (rawToken && !rawUserId) {
    rawToken = "";
    localStorage.removeItem("token");
    localStorage.removeItem("userInfo");
  }

  // 优先从本地存储读，刷新不丢失
  const token = ref(rawToken);
  const userId = ref(rawUserId);
  // userInfo 也从 localStorage 恢复，解决刷新后数据丢失的问题
  const userInfo = ref<UserProfile | null>(loadUserInfoFromStorage());

  const isLogin = computed(() => !!token.value);
  const avatarSrc = computed(() => {
    return (
      userInfo.value?.avatar ||
      "https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg"
    );
  });

  // 登录缓存管理
  async function login(newToken: string, newId: string) {
    token.value = newToken;
    userId.value = newId;
    localStorage.setItem("token", newToken);
    localStorage.setItem("userId", newId);

    // 登录后立即从后端拉取最新用户信息
    await fetchUserInfo();
    // 登录后立即从后端拉取最新健康数据
    await useHealthStore().fetchTodayHealthSummary(true);
  }

  // 登出缓存管理
  function logout() {
    token.value = "";
    userId.value = "";
    userInfo.value = null;
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userInfo");
    useHealthStore().clearHealthData();
  }

  // 获取用户信息
  async function fetchUserInfo() {
    if (!userId.value) return;
    try {
      const data = await userApi.getUserInfo();
      userInfo.value = data;
      // 拿到数据后立刻写入 localStorage
      saveUserInfoToStorage(data);
    } catch (error) {
      console.error("获取用户信息失败", error);
    }
  }

  // 更新本地缓存的用户信息，防止其他页面数据不同步或刷新丢失
  function updateUserInfoCache(data: Partial<UserProfile>) {
    if (userInfo.value) {
      userInfo.value = { ...userInfo.value, ...data };
      saveUserInfoToStorage(userInfo.value);
    }
  }

  // 自动刷新数据（如果在 store 创建时已经有有效凭证）
  setTimeout(() => {
    if (token.value && userId.value) {
      fetchUserInfo();
    }
  }, 0);

  return {
    token,
    userId,
    userInfo,
    isLogin,
    avatarSrc,
    login,
    logout,
    fetchUserInfo,
    updateUserInfoCache,
  };
});
