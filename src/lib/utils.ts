import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const CATEGORY_PREFIXES: Record<string, string> = {
  infrastructure: "INF",
  safety: "SAF",
  sanitation: "SAN",
  utilities: "UTI",
  traffic: "TRA",
};

export function formatIssueId(id: string, category?: string): string {
  if (!id) return "";

  // Produce a deterministic 4-digit number from the UUID
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  const num = (Math.abs(hash) % 9000) + 1000;

  const prefix = (category && CATEGORY_PREFIXES[category.toLowerCase()]) || "CMP";
  return `#${prefix}-${num}`;
}

