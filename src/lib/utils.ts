import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter((word) => word.length > 0).length;
}

export function splitWords(text: string): string[] {
  return text.trim().split(/\s+/);
}

export const PAGE_BACKGROUND =
  "min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800";

export const CLICKABLE_BADGE =
  "cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700";
