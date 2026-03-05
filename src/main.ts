import { createApp } from "vue";
import { createPinia } from "pinia";
import "./style.css";
import "./assets/styles/theme.scss";
import router from "./router";
import pressDirective from "./utils/press";
import App from "./App.vue";
import { allowMultipleToast } from "vant";
import { Lazyload } from "vant";

import "vant/es/toast/style";
import "vant/es/dialog/style";
import "vant/es/notify/style";

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);
app.use(Lazyload);

// 全局注册 v-press 指令（按压反馈）
app.directive("press", pressDirective);

app.mount("#app");

allowMultipleToast();
