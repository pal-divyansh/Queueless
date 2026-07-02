import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formats minutes as "Xh Ym" or "Ym" for wait-time displays. */
export function formatMinutes(totalMinutes: number) {
  if (totalMinutes <= 0) return "Now";
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

/** Pads a token number for display, e.g. 7 -> "007". */
export function padToken(n: number | undefined | null, width = 3) {
  if (n === undefined || n === null) return "—".padStart(width, "—");
  return String(n).padStart(width, "0");
}
