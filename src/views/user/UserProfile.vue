<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { useUserStore } from "@/store/user";
import { useHealthStore } from "@/store/health";
import { userApi } from "@/api/user";
import type { UserProfile } from "@/api/model/userModel";

const router = useRouter();
const userStore = useUserStore();
const healthStore = useHealthStore();

// 页面独立的 profile 数据，进入页面时从接口获取
const profile = ref<UserProfile | null>(null);
const isLoading = ref(false);
const isError = ref(false);

// ---- 计算属性：格式化展示 ----

// 手机号脱敏展示：138****8000

const maskedPhone = computed(() => {
  const id = profile.value?.id || "";
  if (id.length === 11) {
    return id.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2");
  }
  return id;
});

// 生日格式化："2001-09-20" → "2001年9月20日"
const formattedBirthday = computed(() => {
  const bd = profile.value?.birthday;
  if (!bd) return "未设置";
  const parts = bd.split("-");
  if (parts.length !== 3) return bd;
  return `${parts[0]}年${parseInt(parts[1] || "0")}月${parseInt(parts[2] || "0")}日`;
});

// 身高展示
const heightDisplay = computed(() => {
  const h = profile.value?.height;
  return h ? `${h}厘米` : "未记录";
});

// 性别展示
const genderDisplay = computed(() => {
  return profile.value?.gender || "未设置";
});

// ---- 生命周期 ----
onMounted(async () => {
  await loadProfile();
});

async function loadProfile() {
  isLoading.value = true;
  isError.value = false;
  try {
    const data = await userApi.getUserInfo();
    profile.value = data;
  } catch (error) {
    console.error("获取用户基本信息失败", error);
    isError.value = true;
  } finally {
    isLoading.value = false;
  }
}

// ---- 弹窗状态与本地修改数据 ----
const showUsername = ref(false);
const showGender = ref(false);
const showBirthday = ref(false);
const showHeight = ref(false);

const currentUsername = ref("");
const currentGender = ref<string[]>([]);
const currentBirthday = ref<string[]>([]);
const currentHeight = ref<string[]>([]);

// ---- 点击触发弹窗 ----
const openUsernamePopup = () => {
  currentUsername.value = profile.value?.name || "";
  showUsername.value = true;
};

const openGenderPicker = () => {
  currentGender.value = [profile.value?.gender || "女"];
  showGender.value = true;
};

const openBirthdayPicker = () => {
  // 处理默认日期
  const bd = profile.value?.birthday || "2000-01-01";
  currentBirthday.value = bd.split("-");
  showBirthday.value = true;
};

const openHeightPicker = () => {
  currentHeight.value = [String(profile.value?.height || 170)];
  showHeight.value = true;
};

// 确认修改

const onConfirmUsername = async () => {
  if (!currentUsername.value.trim()) {
    showToast("昵称不能为空");
    return;
  }
  const newName = currentUsername.value.trim();
  if (newName === profile.value?.name) {
    showUsername.value = false;
    return;
  }

  showLoadingToast({ message: "更新中...", forbidClick: true });
  try {
    const res = await userApi.updateUserInfo({
      id: profile.value?.id || "",
      name: newName,
    });
    if (profile.value) profile.value.name = res.name;
    userStore.updateUserInfoCache(res);
    showSuccessToast("昵称更新成功");
    showUsername.value = false;
  } catch (err) {
    showFailToast("更新失败，请重试");
  }
};

const onConfirmGender = async () => {
  // 抛弃不可靠的 confirm 参数，直接取 v-model 绑定的最新值
  const newGender = currentGender.value[0];

  if (!newGender || newGender === profile.value?.gender) {
    showGender.value = false;
    return;
  }

  showLoadingToast({ message: "更新中...", forbidClick: true });
  try {
    const res = await userApi.updateUserInfo({
      id: profile.value?.id || "",
      gender: newGender,
    });
    if (profile.value) profile.value.gender = res.gender;
    userStore.updateUserInfoCache(res);
    showSuccessToast("性别更新成功");
    showGender.value = false;
  } catch (err) {
    showFailToast("更新失败，请重试");
  }
};

const onConfirmBirthday = async ({ selectedValues }: any) => {
  const newBirthday = selectedValues.join("-");
  if (newBirthday === profile.value?.birthday) {
    showBirthday.value = false;
    return;
  }

  showLoadingToast({ message: "更新中...", forbidClick: true });
  try {
    const res = await userApi.updateUserInfo({
      id: profile.value?.id || "",
      birthday: newBirthday,
    });
    if (profile.value) profile.value.birthday = res.birthday;
    userStore.updateUserInfoCache(res);
    showSuccessToast("生日更新成功");
    showBirthday.value = false;
  } catch (err) {
    showFailToast("更新失败，请重试");
  }
};

const onConfirmHeight = async () => {
  // 抛弃不可靠的 confirm 参数，直接取 v-model 绑定的最新值
  const newHeight = Number(currentHeight.value[0]);

  if (!newHeight || newHeight === profile.value?.height) {
    showHeight.value = false;
    return;
  }

  showLoadingToast({ message: "更新中...", forbidClick: true });
  try {
    const res = await userApi.updateUserInfo({
      id: profile.value?.id || "",
      height: newHeight,
    });
    if (profile.value) profile.value.height = res.height;
    userStore.updateUserInfoCache(res);
    showSuccessToast("身高更新成功");
    showHeight.value = false;
  } catch (err) {
    showFailToast("更新失败，请重试");
  }
};

// ---- 构建 Picker 数据列 ----
const genderColumns = [
  { text: "男", value: "男" },
  { text: "女", value: "女" },
];

const heightColumns = Array.from({ length: 100 }, (_, i) => {
  const v = String(100 + i);
  return { text: v, value: v };
});

// ---- 导航 ----
const goBack = () => {
  router.back();
};

// ---- 退出登录 ----

import {
  showConfirmDialog,
  showToast,
  showLoadingToast,
  showSuccessToast,
  showFailToast,
} from "vant";

const onLogout = () => {
  showConfirmDialog({
    title: "提示",
    message: "确定要退出登录吗？",
  })
    .then(() => {
      // 清理健康扩展数据
      healthStore.clearHealthData();

      // 清理 pinia 状态并移除 localStorage 的 token、user 等缓存
      userStore.logout();
      // 重定向至登录页
      router.replace("/login");
    })
    .catch(() => {
      // 取消退出
    });
};
</script>

<template>
  <div class="profile-page">
    <!-- 顶部导航栏：左箭头 + 居中标题 -->
    <header class="nav-bar">
      <div class="nav-left" @click="goBack">
        <van-icon name="arrow-left" size="20" />
      </div>
      <h1 class="nav-title">基本信息</h1>
      <!-- 右侧占位，保持标题居中 -->
      <div class="nav-right"></div>
    </header>

    <!-- 主体内容区 -->
    <div class="profile-body">
      <!-- 用户卡片：头像 + 昵称 -->
      <div class="user-card" v-press @click="openUsernamePopup">
        <van-image
          round
          width="56px"
          height="56px"
          :src="userStore.avatarSrc"
          fit="cover"
          class="user-avatar"
        />
        <div class="user-text">
          <div class="user-name">
            {{ profile?.name || "加载中..." }}
          </div>
        </div>
      </div>

      <template v-if="!isError">
        <van-cell-group class="info-group" :border="false">
          <van-cell title="手机号" :value="maskedPhone" is-link />
          <van-cell
            title="性别"
            :value="genderDisplay"
            is-link
            @click="openGenderPicker"
          />
          <van-cell
            title="生日"
            :value="formattedBirthday"
            is-link
            @click="openBirthdayPicker"
          />
          <van-cell
            title="身高"
            :value="heightDisplay"
            is-link
            @click="openHeightPicker"
          />
        </van-cell-group>

        <!-- 修改性别弹窗 -->
        <van-popup
          v-model:show="showGender"
          position="bottom"
          round
          class="custom-popup"
        >
          <van-picker
            :columns="genderColumns"
            v-model="currentGender"
            @confirm="onConfirmGender"
            @cancel="showGender = false"
          />
        </van-popup>

        <!-- 修改生日弹窗 -->
        <van-popup
          v-model:show="showBirthday"
          position="bottom"
          round
          class="custom-popup"
        >
          <van-date-picker
            v-model="currentBirthday"
            :min-date="new Date(1950, 0, 1)"
            :max-date="new Date()"
            @confirm="onConfirmBirthday"
            @cancel="showBirthday = false"
          />
        </van-popup>

        <!-- 修改身高弹窗 -->
        <van-popup
          v-model:show="showHeight"
          position="bottom"
          round
          class="custom-popup"
        >
          <van-picker
            :columns="heightColumns"
            v-model="currentHeight"
            @confirm="onConfirmHeight"
            @cancel="showHeight = false"
          >
            <!-- 通过插槽自定义选中项后面的单位 -->
            <template #option="item">
              {{ item.text }}
              <span v-if="currentHeight[0] === item.value" class="picker-unit"
                >厘米</span
              >
            </template>
          </van-picker>
        </van-popup>

        <!-- 修改昵称弹窗 -->
        <van-popup
          v-model:show="showUsername"
          position="bottom"
          round
          class="custom-popup name-popup"
        >
          <div class="name-edit-container">
            <div class="popup-title">修改昵称</div>
            <div class="field-wrap">
              <van-field
                v-model="currentUsername"
                placeholder="请输入新昵称"
                maxlength="20"
                clearable
                class="name-field"
              />
            </div>
            <div class="action-bar">
              <div class="btn cancel" @click="showUsername = false">取消</div>
              <div class="btn confirm" @click="onConfirmUsername">确认</div>
            </div>
          </div>
        </van-popup>

        <div class="logout-button">
          <van-button type="danger" round block @click="onLogout"
            >退出登录</van-button
          >
        </div>
      </template>

      <!-- 错误提示 -->
      <div v-else class="error-tip">加载失败</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@import "@/assets/styles/navbar.scss";
// ---- 整页容器 ----
.profile-page {
  min-height: 100vh;
  background-color: #f5f6fa;
}

// ---- 主体内容：给导航栏留出空间 ----
.profile-body {
  padding-top: rpx(140);
  padding-left: rpx(30);
  padding-right: rpx(30);
}

// ---- 用户卡片 ----
.user-card {
  @include clickable;
  display: flex;
  align-items: center;
  background-color: #fff;
  border-radius: rpx(20);
  padding: rpx(30) rpx(24);
  margin-bottom: rpx(24);

  .user-avatar {
    flex-shrink: 0;
    margin-right: rpx(24);
    border: 1px solid #eee;
  }

  .user-text {
    flex: 1;
    min-width: 0; // 防止文本溢出
    .user-name {
      font-size: rpx(34);
      font-weight: bold;
      text-align: left;
      color: #333;
    }
  }
}

// ---- 信息列表样式覆盖 ----
.info-group {
  background: #fff;
  border-radius: rpx(24);
  overflow: hidden;
  margin-bottom: rpx(24);
  text-align: left;

  // 覆盖默认点击态，与全局 press 统一
  :deep(.van-cell) {
    @include clickable;
  }
}

.error-tip {
  text-align: center;
  color: #999;
  padding: rpx(40);
  font-size: rpx(28);
}

// ---- 自定义弹窗样式主题 ----
// 确保弹窗圆角和按钮样式贴近设计图
.custom-popup {
  padding-bottom: env(safe-area-inset-bottom);
  border-top-left-radius: rpx(40);
  border-top-right-radius: rpx(40);

  /* 覆盖 Vant 默认的工具栏和按钮颜色 */
  :deep(.van-picker__toolbar) {
    padding: rpx(30) rpx(40);
    height: auto;

    /* 隐藏掉默认的头部取消确认，我们要自定义底部按钮组的样式(Vant4默认是顶部工具栏，我们通过CSS调整到下边) */
    /* 由于Vant结构限制，把原本的按钮隐藏，自己写或者通过深层穿透修改。为了稳定，我们调整原生按钮样式。 */
    display: flex;
    flex-direction: row;
    justify-content: space-between;
    order: 2; /* 用 flex order 把工具栏排到最下面 */

    .van-picker__cancel,
    .van-picker__confirm {
      width: rpx(320);
      height: rpx(90);
      border-radius: rpx(45);
      font-size: rpx(32);
      line-height: rpx(90);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      background-color: #f7f8fa;
      color: #333;
    }

    .van-picker__confirm {
      background-color: #ff5f2e; /* 品牌橙色 */
      color: #fff;
    }
  }

  /* 把 Picker 内容区排在上面 */
  :deep(.van-picker) {
    display: flex;
    flex-direction: column;
  }

  /* 标题统一样式 */
  :deep(.van-picker__title) {
    font-size: rpx(34);
    font-weight: bold;
    position: absolute;
    width: 100%;
    text-align: center;
    top: rpx(30);
    left: 0;
    z-index: 10;
  }

  /* 选中的文字高亮颜色 */
  :deep(.van-picker-column__item--selected) {
    color: #ff5f2e;
    font-weight: bold;
    font-size: rpx(36);
  }
}

.picker-unit {
  font-size: rpx(24);
  color: #ff5f2e;
  margin-left: rpx(8);
}

// ---- 退出登录按钮样式 ----
.logout-button {
  margin-top: rpx(80);
  padding: 0 rpx(20);

  :deep(.van-button--danger) {
    background: linear-gradient(90deg, #ff6034, #ee0a24);
    border: none;
    height: rpx(90);
    border-radius: rpx(45); // 实现完美大圆角
    font-size: rpx(32);
    font-weight: bold;
    box-shadow: 0 rpx(8) rpx(20) rgba(238, 10, 36, 0.2); // 增加视觉层级和立体感
  }
}

// ---- 修改昵称弹窗专用样式 ----

.name-popup {
  .name-edit-container {
    display: flex;
    flex-direction: column;
    padding-top: rpx(30);
  }
  .popup-title {
    font-size: rpx(34);
    font-weight: bold;
    text-align: center;
    margin-bottom: rpx(30);
  }
  .field-wrap {
    padding: 0 rpx(40);
    margin-bottom: rpx(40);
  }
  .name-field {
    background-color: #f7f8fa;
    border-radius: rpx(16);
    padding: rpx(20) rpx(30);
  }
  .action-bar {
    display: flex;
    justify-content: space-between;
    padding: rpx(30) rpx(40);
    padding-top: 0;

    .btn {
      @include clickable;
      width: rpx(320);
      height: rpx(90);
      border-radius: rpx(45);
      font-size: rpx(32);
      line-height: rpx(90);
      text-align: center;
      background-color: #f7f8fa;
      color: #333;

      &.confirm {
        background-color: #ff5f2e;
        color: #fff;
      }
    }
  }
}
</style>
