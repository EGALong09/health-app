import type { Directive } from "vue";

/**
 * v-press 指令：给元素添加"按下变暗，松开恢复"的触觉反馈。
 *
 * v-press 指令：给元素添加"按下变暗，松开恢复"的触觉反馈。
 *
 * 为什么不用 CSS :active？
 *   在移动端（包括 Chrome 手机模拟模式），浏览器会在检测到可能的滚动操作时
 *   立即取消 :active 状态，导致长按时效果一闪而过。
 *   用 JS 监听 touchstart/touchend 和 mousedown/mouseup，
 *   通过手动添加/移除 CSS class 来实现，完全不受浏览器滚动检测的影响。
 *
 * 用法：
 *   <div v-press>点我</div>
 *
 * 原理：
 *   按下时 → 添加 .pressing class（瞬间变暗）
 *   松开时 → 移除 .pressing class（平滑恢复，由 transition 控制）
 */
const pressDirective: Directive = {
  mounted(el: HTMLElement) {
    const addClass = () => el.classList.add("pressing");
    const removeClass = () => el.classList.remove("pressing");

    // 触摸事件（移动端）
    el.addEventListener("touchstart", addClass, { passive: true });
    el.addEventListener("touchend", removeClass, { passive: true });
    el.addEventListener("touchcancel", removeClass, { passive: true });

    // 鼠标事件（桌面端）
    el.addEventListener("mousedown", addClass);
    el.addEventListener("mouseup", removeClass);
    el.addEventListener("mouseleave", removeClass); // 鼠标移出也恢复

    // 把清理函数挂到元素上，方便 unmounted 时调用
    (el as any)._pressCleanup = () => {
      el.removeEventListener("touchstart", addClass);
      el.removeEventListener("touchend", removeClass);
      el.removeEventListener("touchcancel", removeClass);
      el.removeEventListener("mousedown", addClass);
      el.removeEventListener("mouseup", removeClass);
      el.removeEventListener("mouseleave", removeClass);
    };
  },

  unmounted(el: HTMLElement) {
    // 必须在组件销毁时移除事件监听器，否则会造成内存泄漏
    (el as any)._pressCleanup?.();
  },
};

export default pressDirective;
