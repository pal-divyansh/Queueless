export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000";

export const CATEGORIES = [
  { value: "canteen", label: "Canteen" },
  { value: "clinic", label: "Clinic" },
  { value: "salon", label: "Salon" },
  { value: "bank", label: "Bank" },
  { value: "office", label: "Office" },
  { value: "restaurant", label: "Restaurant" },
  { value: "pharmacy", label: "Pharmacy" },
  { value: "other", label: "Other" },
] as const;

export const TOKEN_STATUS_LABEL: Record<string, string> = {
  waiting: "Waiting",
  serving: "Serving",
  completed: "Completed",
  skipped: "Skipped",
  cancelled: "Cancelled",
};

export const QUEUE_STATUS_LABEL: Record<string, string> = {
  not_started: "Not started",
  active: "Active",
  paused: "Paused",
  closed: "Closed",
};
