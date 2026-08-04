"use client";

import { CommunityIssue } from "@/types/issue";
import { MapPin, ThumbsUp, CheckCircle2, Clock } from "lucide-react";
import { CATEGORY_CONFIG } from "./category-config";

interface IssueCardProps {
  issue: CommunityIssue;
  isSelected: boolean;
  onSelect: (issue: CommunityIssue) => void;
}

export function IssueCard({ issue, isSelected, onSelect }: IssueCardProps) {
  const config = CATEGORY_CONFIG[issue.category] || CATEGORY_CONFIG.infrastructure;
  const CategoryIcon = config.Icon;

  return (
    <div
      onClick={() => onSelect(issue)}
      className={`group cursor-pointer rounded-xl border p-3 transition-all hover:shadow-md ${
        isSelected
          ? "border-[#0a4a2e] bg-emerald-50/50 ring-1 ring-[#0a4a2e] dark:border-emerald-600 dark:bg-emerald-950/20"
          : "border-border bg-card hover:border-slate-300 dark:hover:border-slate-700"
      }`}
    >
      {/* Top row: category + time */}
      <div className="flex items-center justify-between mb-1.5">
        <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${config.badgeClass}`}>
          <CategoryIcon className="h-2.5 w-2.5" />
          {config.label}
        </span>
        <span className="flex items-center gap-1 text-[10px] text-muted-foreground/70">
          {issue.reportedAt}
        </span>
      </div>

      {/* Title + image row */}
      <div className={`flex gap-2.5 ${issue.imageUrl ? "items-start" : ""}`}>
        <div className="flex-1 min-w-0">
          <h3 className="font-serif text-sm font-bold leading-snug text-foreground group-hover:text-[#0a4a2e] dark:group-hover:text-emerald-400 transition-colors line-clamp-2">
            {issue.title}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground leading-relaxed">
            {issue.description}
          </p>
        </div>

        {issue.imageUrl && (
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border bg-muted">
            <img
              src={issue.imageUrl}
              alt={issue.title}
              className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
          </div>
        )}
      </div>

      {/* Bottom meta row */}
      <div className="mt-2 flex items-center justify-between text-[10px] font-medium text-muted-foreground">
        <div className="flex items-center gap-1 truncate">
          <MapPin className="h-3 w-3 text-[#0a4a2e] dark:text-emerald-400 shrink-0" />
          <span className="truncate">{issue.barangay}</span>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <span className="flex items-center gap-0.5">
            <ThumbsUp className="h-2.5 w-2.5" />
            {issue.upvotes}
          </span>
          <span className="flex items-center gap-0.5">
            <CheckCircle2 className="h-2.5 w-2.5" />
            {issue.confirmations}
          </span>
        </div>
      </div>
    </div>
  );
}
