import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(isoString: string | null): string {
  if (!isoString) return "Nie";
  const date = new Date(isoString);
  return date.toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function getRelativeTime(isoString: string | null): string {
  if (!isoString) return "Nie";
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));

  if (diffMs <= 0) return "Jetzt fällig";
  if (diffHours < 24) return "in " + diffHours + " Std.";
  if (diffDays === 1) return "Morgen";
  return "in " + diffDays + " Tagen";
}
