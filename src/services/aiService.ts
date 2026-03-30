// AI Automation API service

import axios from "axios";
import { API_BASE_URL } from "@/config/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export interface GeneratedContent {
  hooks: string[];
  script: string;
  caption: string;
  hashtags: string[];
}

export interface ContentDraft {
  id: string;
  productName?: string;
  hooks: string[] | string;
  script: string;
  caption: string;
  hashtags: string;
  status: string;
  createdAt: string;
}

export const aiService = {
  quickGenerate: (data: { productName: string; description?: string; audience?: string }) =>
    api.post<{ success: boolean; draftId: string; content: GeneratedContent }>("/ai/quick-generate", data),

  getMyContent: () =>
    api.get<{ success: boolean; count: number; drafts: ContentDraft[] }>("/ai/my-content"),

  health: () => api.get("/ai/health"),

  getTasks: () => api.get("/ai/tasks"),
  getTaskById: (id: string) => api.get(`/ai/tasks/${id}`),
  createTask: (data: any) => api.post("/ai/tasks", data),
};
