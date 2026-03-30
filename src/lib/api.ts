import axios from "axios";
import { API_BASE_URL } from "@/config/api";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;

// Legacy compatibility exports
export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const method = options.method || 'GET';
  const response = await api.request({
    url: endpoint,
    method,
    data: options.body ? JSON.parse(options.body as string) : undefined,
    headers: options.headers as any
  });
  return response.data;
}

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  try {
    const method = options.method || 'GET';

    const response = await api.request({
      url: endpoint,
      method,
      data: options.body ? JSON.parse(options.body as string) : undefined,
    });

    return response.data;
  } catch (error: any) {
    console.error("API ERROR:", error?.response?.data || error.message);

    return {
      error: true,
      message: error?.response?.data?.message || error?.response?.data?.error || "Request failed"
    };
  }
}
