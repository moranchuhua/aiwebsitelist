<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { Reading, User, Lock, Collection } from "@element-plus/icons-vue";
import { useAuth } from "../stores/auth";
const form = reactive({ username: "", password: "" });
const formRef = ref();
const loading = ref(false);
const auth = useAuth();
const router = useRouter();
const rules = {
  username: [{ required: true, message: "请输入账号", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
};
/** 验证输入并登录，失败提示由统一请求处理器显示。 */
async function submit() {
  if (loading.value || !(await formRef.value.validate().catch(() => false)))
    return;
  loading.value = true;
  try {
    await auth.login(form);
    await router.push("/");
  } catch {
    /* 保留输入以便重试。 */
  } finally {
    loading.value = false;
  }
}
</script>
<template>
  <div class="login-page">
    <section class="login-story">
      <div class="login-brand">
        <el-icon><Reading /></el-icon> 知阅 LIBRARY
      </div>
      <div class="story-content">
        <span class="eyebrow">A SPACE FOR EVERY STORY</span>
        <h1>在阅读中，<br />发现无限可能。</h1>
        <p>一本书，一段旅程。<br />让知识触手可及，让每份好奇都有回响。</p>
        <div class="book-art" aria-hidden="true">
          <div class="art-book art-one">
            文学<br /><small>LITERATURE</small>
          </div>
          <div class="art-book art-two">探索<br /><small>DISCOVERY</small></div>
          <div class="art-book art-three">
            知与行<br /><small>KNOWLEDGE</small>
          </div>
          <span class="art-circle"></span>
        </div>
      </div>
      <small class="story-footer">YOUR NEXT CHAPTER STARTS HERE.</small>
    </section>
    <section class="login-form-area">
      <div class="login-card">
        <span class="login-mark"
          ><el-icon><Collection /></el-icon
        ></span>
        <h2>欢迎来到知阅</h2>
        <p class="muted">登录账号，开启今天的阅读之旅</p>
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          label-position="top"
          size="large"
          @submit.prevent="submit"
          ><el-form-item label="登录账号" prop="username"
            ><el-input
              v-model="form.username"
              :prefix-icon="User"
              placeholder="请输入管理员或读者账号"
              autocomplete="username" /></el-form-item
          ><el-form-item label="登录密码" prop="password"
            ><el-input
              v-model="form.password"
              type="password"
              show-password
              :prefix-icon="Lock"
              placeholder="请输入密码"
              autocomplete="current-password" /></el-form-item
          ><el-button
            class="login-submit"
            type="primary"
            native-type="submit"
            :loading="loading"
            >登 录</el-button
          ></el-form
        >
        <p class="login-help">
          账号由管理员统一创建，如需帮助请联系图书管理员。
        </p>
      </div>
      <div class="login-bottom">Python 图书管理系统 · FastAPI + Vue 3</div>
    </section>
  </div>
</template>
