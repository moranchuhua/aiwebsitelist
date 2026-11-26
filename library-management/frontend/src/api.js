// 统一请求入口：自动携带令牌，并显示服务端中文提示。
import axios from "axios";
import { ElMessage } from "element-plus";

const api = axios.create({ baseURL: "/api", timeout: 15000 });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("library_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.detail ||
      (error.code === "ECONNABORTED"
        ? "请求超时，请稍后重试"
        : "网络异常，请确认后端服务已启动");
    ElMessage.error(
      typeof message === "string" ? message : "输入内容不符合要求",
    );
    if (
      error.response?.status === 401 &&
      !error.config.url.includes("/auth/login")
    ) {
      localStorage.removeItem("library_token");
      window.dispatchEvent(new Event("library:unauthorized"));
    }
    return Promise.reject(error);
  },
);
export default api;
