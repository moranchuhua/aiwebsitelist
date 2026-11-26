// 页面路由及角色守卫，后端仍独立校验每个接口权限。
import { createRouter, createWebHistory } from "vue-router";
import { useAuth } from "./stores/auth";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/login",
      component: () => import("./views/Login.vue"),
      meta: { title: "登录" },
    },
    {
      path: "/",
      component: () => import("./views/Home.vue"),
      meta: { title: "首页概览", subtitle: "每一次阅读，都是一次新的发现" },
    },
    {
      path: "/books",
      component: () => import("./views/Books.vue"),
      meta: { title: "图书馆藏", subtitle: "在这里，遇见你的下一本好书" },
    },
    {
      path: "/categories",
      component: () => import("./views/Categories.vue"),
      meta: { title: "分类管理", subtitle: "让知识井然有序", admin: true },
    },
    {
      path: "/readers",
      component: () => import("./views/Readers.vue"),
      meta: {
        title: "读者管理",
        subtitle: "连接每一位热爱阅读的人",
        admin: true,
      },
    },
    {
      path: "/loans",
      component: () => import("./views/Loans.vue"),
      meta: { title: "借阅记录", subtitle: "让每一本书的流转都有迹可循" },
    },
    {
      path: "/profile",
      component: () => import("./views/Profile.vue"),
      meta: { title: "个人中心", subtitle: "维护你的个人资料与账号信息" },
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});
router.beforeEach(async (to) => {
  const auth = useAuth();
  if (!auth.ready) await auth.restore();
  if (to.path !== "/login" && !auth.user) return "/login";
  if (to.path === "/login" && auth.user) return "/";
  if (to.meta.admin && !auth.isAdmin) return "/";
  document.title = `${to.meta.title || "首页"} · 知阅图书馆`;
});
export default router;
