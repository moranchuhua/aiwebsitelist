<script setup>
import { onMounted, reactive, ref } from "vue";
import { useRoute } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { Search, Refresh } from "@element-plus/icons-vue";
import api from "../api";
import { useAuth } from "../stores/auth";
import LoanStatus from "../components/LoanStatus.vue";
const auth = useAuth(),
  route = useRoute();
const rows = ref([]),
  total = ref(0),
  loading = ref(false),
  failed = ref(false),
  busy = ref(null);
const filters = reactive({
  q: "",
  status: route.query.status || "",
  overdue: false,
  page: 1,
  page_size: 10,
});
const statuses = {
  "": "全部记录",
  pending: "待审批",
  borrowed: "借阅中",
  returned: "已归还",
  rejected: "已驳回",
  cancelled: "已取消",
};
/** 按身份及筛选条件加载借阅列表。 */
async function load(reset = false) {
  if (reset) filters.page = 1;
  loading.value = true;
  failed.value = false;
  try {
    const data = await api.get("/loans", { params: filters });
    rows.value = data.items;
    total.value = data.total;
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
}
/** 后端再次校验状态和角色，前端防止重复提交。 */
async function act(row, action) {
  if (busy.value) return;
  const labels = {
    approve: "确认借出",
    reject: "驳回申请",
    return: "确认归还",
    cancel: "取消申请",
  };
  let reason = "";
  try {
    if (action === "reject") {
      const result = await ElMessageBox.prompt(
        "请填写驳回原因，读者可以在记录中查看。",
        "驳回申请",
        {
          inputValidator: (value) =>
            (!!value?.trim() && value.length <= 255) ||
            "请输入 1 至 255 字的原因",
          confirmButtonText: "确认驳回",
          cancelButtonText: "取消",
        },
      );
      reason = result.value.trim();
    } else
      await ElMessageBox.confirm(
        `确定对《${row.book_title}》执行“${labels[action]}”？`,
        labels[action],
        {
          confirmButtonText: "确认",
          cancelButtonText: "取消",
          type: "warning",
        },
      );
    busy.value = row.id;
    await api.post(`/loans/${row.id}/actions`, { action, reason });
    ElMessage.success(labels[action] + "成功");
    await load();
  } catch {
    /* 取消或冲突后保持页面可继续操作。 */
  } finally {
    busy.value = null;
  }
}
onMounted(() => load());
</script>
<template>
  <section class="panel">
    <div class="loan-tabs">
      <button
        v-for="(label, value) in statuses"
        :key="value"
        :class="{ active: filters.status === value }"
        @click="
          filters.status = value;
          load(true);
        "
      >
        {{ label }}
      </button>
    </div>
    <div class="toolbar">
      <div class="filter-group">
        <el-input
          v-model="filters.q"
          :prefix-icon="Search"
          :placeholder="
            auth.isAdmin ? '搜索图书、读者姓名或账号' : '搜索图书名称'
          "
          clearable
          @keyup.enter="load(true)"
          @clear="load(true)"
        /><el-checkbox v-model="filters.overdue" @change="load(true)"
          >仅看逾期</el-checkbox
        ><el-button :icon="Search" @click="load(true)">搜索</el-button>
      </div>
      <el-button :icon="Refresh" @click="load()">刷新</el-button>
    </div>
    <el-alert
      title="借阅规则：最多 5 本（含待审批），借期 30 天。借出与归还均由管理员确认，逾期只提醒，不收取罚金。"
      type="info"
      :closable="false"
      show-icon
      class="rules-alert"
    /><el-alert
      v-if="failed"
      title="借阅记录加载失败，请点击刷新重试。"
      type="error"
      :closable="false"
    /><el-table v-loading="loading" :data="rows" row-key="id"
      ><el-table-column label="图书 / ISBN" min-width="210"
        ><template #default="{ row }"
          ><div class="table-title">{{ row.book_title }}</div>
          <small class="muted">{{ row.book_isbn }}</small></template
        ></el-table-column
      ><el-table-column v-if="auth.isAdmin" label="读者" min-width="120"
        ><template #default="{ row }"
          ><div>{{ row.user_name }}</div>
          <small class="muted">{{ row.username }}</small></template
        ></el-table-column
      ><el-table-column label="申请日期" width="118"
        ><template #default="{ row }">{{
          row.applied_at?.slice(0, 10)
        }}</template></el-table-column
      ><el-table-column label="借出 / 应还" width="130"
        ><template #default="{ row }"
          ><div>{{ row.borrowed_at?.slice(0, 10) || "—" }}</div>
          <small :class="row.overdue ? 'text-danger' : 'muted'">{{
            row.due_at?.slice(0, 10) || "—"
          }}</small></template
        ></el-table-column
      ><el-table-column label="归还日期" width="118"
        ><template #default="{ row }">{{
          row.returned_at?.slice(0, 10) || "—"
        }}</template></el-table-column
      ><el-table-column label="状态" width="100"
        ><template #default="{ row }"
          ><LoanStatus :loan="row" /></template></el-table-column
      ><el-table-column
        prop="reject_reason"
        label="驳回原因"
        min-width="130"
        show-overflow-tooltip
      /><el-table-column
        label="操作"
        :min-width="auth.isAdmin ? 185 : 100"
        fixed="right"
        ><template #default="{ row }"
          ><template v-if="auth.isAdmin && row.status === 'pending'"
            ><el-button
              text
              type="primary"
              :loading="busy === row.id"
              @click="act(row, 'approve')"
              >确认借出</el-button
            ><el-button
              text
              type="danger"
              :disabled="!!busy"
              @click="act(row, 'reject')"
              >驳回</el-button
            ></template
          ><el-button
            v-else-if="auth.isAdmin && row.status === 'borrowed'"
            text
            type="primary"
            :loading="busy === row.id"
            @click="act(row, 'return')"
            >确认归还</el-button
          ><el-button
            v-else-if="!auth.isAdmin && row.status === 'pending'"
            text
            type="warning"
            :loading="busy === row.id"
            @click="act(row, 'cancel')"
            >取消申请</el-button
          ><span v-else class="muted">—</span></template
        ></el-table-column
      ></el-table
    ><el-pagination
      v-model:current-page="filters.page"
      v-model:page-size="filters.page_size"
      :total="total"
      :page-sizes="[10, 20, 50]"
      layout="total, sizes, prev, pager, next"
      @current-change="load()"
      @size-change="load(true)"
    />
  </section>
</template>
