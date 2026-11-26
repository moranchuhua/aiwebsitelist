<script setup>
// 无封面时用本地图书装帧占位，避免依赖外部图片地址。
import { computed } from "vue";
const props = defineProps({
  book: { type: Object, required: true },
  large: Boolean,
});
const colors = [
  "#32656a",
  "#a46348",
  "#365a80",
  "#777047",
  "#8b5269",
  "#4c6575",
  "#637b55",
  "#765a43",
];
const color = computed(
  () => colors[(props.book.category_id || 1) % colors.length],
);
</script>
<template>
  <div class="book-cover" :class="{ large }" :style="{ background: color }">
    <img v-if="book.cover" :src="book.cover" :alt="book.title" /><template
      v-else
      ><span class="cover-press">知阅 · 馆藏</span
      ><strong>{{ book.title }}</strong
      ><span class="cover-author">{{ book.author }}</span
      ><span class="cover-line"></span
    ></template>
  </div>
</template>
