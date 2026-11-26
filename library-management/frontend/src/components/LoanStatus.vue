<script setup>
// 借阅状态在首页与记录页采用一致的中文标签。
defineProps({ loan: { type: Object, required: true } });
const labels = {
  pending: "待审批",
  borrowed: "借阅中",
  returned: "已归还",
  rejected: "已驳回",
  cancelled: "已取消",
};
const types = {
  pending: "warning",
  borrowed: "primary",
  returned: "success",
  rejected: "danger",
  cancelled: "info",
};
</script>
<template>
  <el-tag
    :type="loan.overdue ? 'danger' : types[loan.status]"
    effect="light"
    round
    >{{ loan.overdue ? "已逾期" : labels[loan.status] }}</el-tag
  >
</template>
