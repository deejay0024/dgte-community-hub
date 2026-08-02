"use client";

import { CommunityIssue } from "@/types/issue";
import { MapPin, ThumbsUp, CheckCircle2, Clock } from "lucide-react";
import { CATEGORY_CONFIG } from "./category-config";

interface IssueCardProps {
  issue: CommunityIssue;
  isSelected: boolean;
  onSelect: (issue: CommunityIssue) => void;
}

const STATUS_BADGES: Record<string, { label: string; className: string }> = {
  open: { label: "Open", className: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400" },
  in_progress: { label: "In Progress", className: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400" },
  resolved: { label: "Resolved", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400" },
};

export function IssueCard({ issue, isSelected, onSelect }: IssueCardProps) {
  const config = CATEGORY_CONFIG[issue.category] || CATEGORY_CONFIG.infrastructure;
  const statusBadge = STATUS_BADGES[issue.status] || { label: issue.status, className: "" };
  const CategoryIcon = config.Icon;

  return (
    <div
      onClick={() => onSelect(issue)}
      className={`group cursor-pointer rounded-xl border p-4 transition-all hover:shadow-md ${
        isSelected
          ? "border-[#0a4a2e] bg-emerald-50/50 ring-1 ring-[#0a4a2e] dark:border-emerald-600 dark:bg-emerald-950/20"
          : "border-border bg-card hover:border-slate-300 dark:hover:border-slate-700"
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${config.badgeClass}`}>
          <CategoryIcon className="h-3 w-3" />
          {config.label}
        </span>
        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusBadge.className}`}>
          {statusBadge.label}
        </span>
      </div>

      <h3 className="font-serif text-base font-bold leading-tight text-foreground group-hover:text-[#0a4a2e] dark:group-hover:text-emerald-400 transition-colors">
        {issue.title}
      </h3>

      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground leading-relaxed">
        {issue.description}
      </p>

      {issue.imageUrl && (
        <div className="mt-2.5 h-28 w-full overflow-hidden rounded-lg border bg-muted">
          <img
            src={issue.imageUrl}
            alt={issue.title}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}

      <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <MapPin className="h-3.5 w-3.5 text-[#0a4a2e] dark:text-emerald-400 shrink-0" />
        <span className="truncate font-medium">{issue.barangay}</span>
      </div>

      <div className="mt-3 flex items-center justify-between border-t pt-2.5 text-[11px] font-medium text-muted-foreground">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <ThumbsUp className="h-3 w-3" />
            {issue.upvotes}
          </span>
          <span className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" />
            {issue.confirmations}
          </span>
        </div>

        <span className="flex items-center gap-1 text-muted-foreground/80">
          <Clock className="h-3 w-3" />
          {issue.reportedAt}
        </span>
      </div>
    </div>
  );
}
