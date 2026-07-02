export type Role = "user" | "business_owner" | "admin";

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  role: Role;
  authProvider: "local" | "google";
  favoriteBusinesses?: string[];
  createdAt: string;
}

export type BusinessCategory =
  | "canteen"
  | "clinic"
  | "salon"
  | "bank"
  | "office"
  | "restaurant"
  | "pharmacy"
  | "other";

export interface Business {
  _id: string;
  ownerId: string | User;
  name: string;
  category: BusinessCategory;
  description?: string;
  logo?: string;
  coverImage?: string;
  city: string;
  address?: string;
  branches: string[] | Branch[];
  services: string[] | Service[];
  ratingsAverage: number;
  ratingsCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface Branch {
  _id: string;
  businessId: string | Business;
  name: string;
  location: {
    address: string;
    city: string;
    coordinates?: { lat?: number; lng?: number };
  };
  activeQueue?: string | Queue | null;
  status: "open" | "closed" | "paused";
  openingHours: { open: string; close: string };
}

export interface Service {
  _id: string;
  businessId: string;
  serviceName: string;
  description?: string;
  avgServiceTime: number;
  price?: number;
  isActive: boolean;
}

export type QueueStatus = "not_started" | "active" | "paused" | "closed";

export interface Queue {
  _id: string;
  branchId: string | Branch;
  serviceId: string | Service;
  date: string;
  currentToken: number;
  totalTokens: number;
  queueStatus: QueueStatus;
}

export type TokenStatus = "waiting" | "serving" | "completed" | "skipped" | "cancelled";

export interface QueueToken {
  _id: string;
  userId: string | User;
  queueId: string | Queue;
  tokenNumber: number;
  status: TokenStatus;
  joinedAt: string;
  calledAt?: string | null;
  completedAt?: string | null;
  estimatedTime?: string;
}

export interface Review {
  _id: string;
  userId: string | User;
  businessId: string;
  tokenId?: string | null;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface BranchAnalytics {
  activeQueueSize: number;
  totalCustomersToday: number;
  completedTokens: number;
  skippedTokens: number;
  cancelledTokens: number;
  avgServiceTimeMinutes: number;
  customerSatisfaction: number;
  ratingsCount: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: { field: string; message: string }[];
}
