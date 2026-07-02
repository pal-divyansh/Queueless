import axios, { type AxiosError } from "axios";
import { API_URL } from "./constants";
import type {
  ApiEnvelope,
  Branch,
  BranchAnalytics,
  Business,
  BusinessCategory,
  PaginationMeta,
  Queue,
  QueueToken,
  Review,
  Service,
  User,
} from "./types";

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("ql_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface ApiErrorShape {
  message: string;
  errors?: { field: string; message: string }[];
}

export function getApiErrorMessage(err: unknown): ApiErrorShape {
  const axiosErr = err as AxiosError<ApiEnvelope<null>>;
  const message = axiosErr.response?.data?.message || axiosErr.message || "Something went wrong";
  const errors = axiosErr.response?.data?.errors;
  return { message, errors };
}

// ---------- Auth ----------
export const authApi = {
  register: (payload: { name: string; email: string; password: string; role?: string }) =>
    api.post<ApiEnvelope<{ user: User; token: string }>>("/auth/register", payload),
  login: (payload: { email: string; password: string }) =>
    api.post<ApiEnvelope<{ user: User; token: string }>>("/auth/login", payload),
  me: () => api.get<ApiEnvelope<{ user: User }>>("/auth/me"),
  logout: () => api.post<ApiEnvelope<null>>("/auth/logout"),
  googleUrl: () => `${API_URL}/auth/google`,
};

// ---------- Businesses ----------
export const businessApi = {
  list: (params: {
    category?: string;
    city?: string;
    minRating?: number;
    search?: string;
    page?: number;
    limit?: number;
    sort?: string;
  }) =>
    api.get<ApiEnvelope<{ businesses: Business[]; meta: PaginationMeta }>>("/businesses", {
      params,
    }),
  mine: () => api.get<ApiEnvelope<{ businesses: Business[] }>>("/businesses/mine"),
  get: (id: string) => api.get<ApiEnvelope<{ business: Business }>>(`/businesses/${id}`),
  create: (payload: { name: string; category: BusinessCategory; description?: string; city: string; address?: string }) =>
    api.post<ApiEnvelope<{ business: Business }>>("/businesses", payload),
  update: (id: string, payload: Partial<Business>) =>
    api.patch<ApiEnvelope<{ business: Business }>>(`/businesses/${id}`, payload),
  remove: (id: string) => api.delete<ApiEnvelope<null>>(`/businesses/${id}`),
};

// ---------- Branches ----------
export const branchApi = {
  list: (businessId: string) =>
    api.get<ApiEnvelope<{ branches: Branch[] }>>(`/businesses/${businessId}/branches`),
  get: (id: string) => api.get<ApiEnvelope<{ branch: Branch }>>(`/branches/${id}`),
  create: (
    businessId: string,
    payload: { name: string; address: string; city: string; lat?: number; lng?: number }
  ) => api.post<ApiEnvelope<{ branch: Branch }>>(`/businesses/${businessId}/branches`, payload),
  update: (id: string, payload: Partial<Branch> & { status?: string }) =>
    api.patch<ApiEnvelope<{ branch: Branch }>>(`/branches/${id}`, payload),
  remove: (id: string) => api.delete<ApiEnvelope<null>>(`/branches/${id}`),
  analytics: (branchId: string) =>
    api.get<ApiEnvelope<{ analytics: BranchAnalytics }>>(`/branches/${branchId}/analytics`),
};

// ---------- Services ----------
export const serviceApi = {
  list: (businessId: string) =>
    api.get<ApiEnvelope<{ services: Service[] }>>(`/businesses/${businessId}/services`),
  create: (businessId: string, payload: { serviceName: string; description?: string; avgServiceTime: number; price?: number }) =>
    api.post<ApiEnvelope<{ service: Service }>>(`/businesses/${businessId}/services`, payload),
  update: (id: string, payload: Partial<Service>) =>
    api.patch<ApiEnvelope<{ service: Service }>>(`/services/${id}`, payload),
  remove: (id: string) => api.delete<ApiEnvelope<null>>(`/services/${id}`),
};

// ---------- Queues ----------
export const queueApi = {
  start: (payload: { branchId: string; serviceId: string }) =>
    api.post<ApiEnvelope<{ queue: Queue }>>("/queues/start", payload),
  status: (id: string) =>
    api.get<ApiEnvelope<{ queue: Queue; waitingTokens: QueueToken[] }>>(`/queues/${id}`),
  pause: (id: string) => api.patch<ApiEnvelope<{ queue: Queue }>>(`/queues/${id}/pause`),
  close: (id: string) => api.patch<ApiEnvelope<{ queue: Queue }>>(`/queues/${id}/close`),
  next: (queueId: string) =>
    api.patch<ApiEnvelope<{ queue: Queue; currentToken: QueueToken }>>(`/queues/${queueId}/next`),
  skip: (queueId: string) =>
    api.patch<ApiEnvelope<{ token: QueueToken }>>(`/queues/${queueId}/skip`),
  complete: (queueId: string) =>
    api.patch<ApiEnvelope<{ token: QueueToken }>>(`/queues/${queueId}/complete`),
};

// ---------- Tokens ----------
export const tokenApi = {
  join: (payload: { branchId: string; serviceId: string }) =>
    api.post<ApiEnvelope<{ token: QueueToken; peopleAhead: number; estimatedTime: string }>>(
      "/tokens/join",
      payload
    ),
  status: (id: string) =>
    api.get<
      ApiEnvelope<{
        token: QueueToken;
        currentToken: number;
        peopleAhead: number;
        estimatedTime: string;
        avgServiceTime: number;
      }>
    >(`/tokens/${id}/status`),
  cancel: (id: string) => api.patch<ApiEnvelope<{ token: QueueToken }>>(`/tokens/${id}/cancel`),
  history: (params: { page?: number; limit?: number }) =>
    api.get<ApiEnvelope<{ tokens: QueueToken[]; meta: PaginationMeta }>>("/tokens/history", {
      params,
    }),
};

// ---------- Reviews ----------
export const reviewApi = {
  list: (businessId: string, params: { page?: number; limit?: number }) =>
    api.get<ApiEnvelope<{ reviews: Review[]; meta: PaginationMeta }>>(
      `/businesses/${businessId}/reviews`,
      { params }
    ),
  create: (businessId: string, payload: { rating: number; comment?: string; tokenId?: string }) =>
    api.post<ApiEnvelope<{ review: Review }>>(`/businesses/${businessId}/reviews`, payload),
  update: (id: string, payload: { rating?: number; comment?: string }) =>
    api.patch<ApiEnvelope<{ review: Review }>>(`/reviews/${id}`, payload),
  remove: (id: string) => api.delete<ApiEnvelope<null>>(`/reviews/${id}`),
};
