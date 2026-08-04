"use client";

import { CommunityIssue, IssueStatus } from "@/types/issue";
import { X, MapPin, Calendar, ThumbsUp, CheckCircle2, UserCheck, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CATEGORY_CONFIG } from "@/components/map/category-config";
import { formatIssueId } from "@/lib/utils";

interface AdminIssueDetailModalProps {
  issue: CommunityIssue | null;
  onClose: () => void;
  onUpdateStatus: (id: string, status: IssueStatus) => void;
  onDelete: (id: string) => void;
}

export function AdminIssueDetailModal({
  issue,
  onClose,
  onUpdateStatus,
  onDelete,
}: AdminIssueDetailModalProps) {
  if (!issue) return null;

  const categoryConfig = CATEGORY_CONFIG[issue.category] || CATEGORY_CONFIG.infrastructure;
  const CategoryIcon = categoryConfig.Icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="relative flex w-full max-w-xl flex-col rounded-2xl border bg-background shadow-2xl overflow-hidden max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4 bg-muted/20">
          <div className="flex items-center gap-2">
            <span
              title={issue.id}
              className="rounded-full bg-emerald-100 text-[#0a4a2e] dark:bg-emerald-950 dark:text-emerald-400 border px-2.5 py-0.5 text-xs font-mono font-bold"
            >
              {formatIssueId(issue.id, issue.category)}
            </span>
            <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${categoryConfig.badgeClass}`}>
              <CategoryIcon className="h-3 w-3" />
              {categoryConfig.label}
            </span>
          </div>

          <button
            onClick={onClose}
            className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Title & Location */}
          <div className="space-y-2">
            <h2 className="font-serif text-xl font-bold text-foreground">
              {issue.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 text-[#0a4a2e] dark:text-emerald-400 shrink-0" />
              <span>{issue.address}</span>
              <span>•</span>
              <span className="font-bold text-foreground">{issue.barangay}</span>
              <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">
                {issue.lat.toFixed(4)}, {issue.lng.toFixed(4)}
              </span>
            </div>
          </div>

          {/* Photo attachment if available */}
          {issue.imageUrl && (
            <div className="relative h-56 w-full overflow-hidden rounded-xl border bg-muted">
              <img
                src={issue.imageUrl}
                alt={issue.title}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          {/* Description */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Description
            </span>
            <p className="text-sm leading-relaxed text-foreground bg-card border rounded-xl p-3.5">
              {issue.description}
            </p>
          </div>

          {/* Reporter & Metadata */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border bg-muted/20 p-3 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Reporter Details
              </span>
              <div className="flex items-center gap-2">
                {issue.isAnonymous ? (
                  <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <UserCheck className="h-4 w-4 text-[#0a4a2e] dark:text-emerald-400" />
                )}
                <div>
                  <p className="font-semibold text-foreground">{issue.reporterName}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {issue.isAnonymous ? "Anonymous Submission" : "Verified Citizen"}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border bg-muted/20 p-3 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Community Engagement
              </span>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1 text-purple-700 dark:text-purple-400">
                  <ThumbsUp className="h-3.5 w-3.5" />
                  {issue.upvotes} Upvotes
                </span>
                <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {issue.confirmations} Confirmed
                </span>
              </div>
            </div>
          </div>

          {/* Admin Status Controls */}
          <div className="rounded-xl border border-dashed border-[#0a4a2e]/30 bg-emerald-50/30 dark:bg-emerald-950/20 p-4 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0a4a2e] dark:text-emerald-400 block">
              Admin Status Management
            </span>
            <p className="text-xs text-muted-foreground">
              Update the current workflow status of this community report:
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                size="sm"
                variant={issue.status === "open" ? "default" : "outline"}
                onClick={() => onUpdateStatus(issue.id, "open")}
                className={`text-xs font-semibold ${
                  issue.status === "open"
                    ? "bg-rose-700 hover:bg-rose-800 text-white"
                    : "border-rose-300 text-rose-700 hover:bg-rose-50"
                }`}
              >
                Mark Open
              </Button>
              <Button
                size="sm"
                variant={issue.status === "in_progress" ? "default" : "outline"}
                onClick={() => onUpdateStatus(issue.id, "in_progress")}
                className={`text-xs font-semibold ${
                  issue.status === "in_progress"
                    ? "bg-amber-600 hover:bg-amber-700 text-white"
                    : "border-amber-300 text-amber-700 hover:bg-amber-50"
                }`}
              >
                Mark In Progress
              </Button>
              <Button
                size="sm"
                variant={issue.status === "resolved" ? "default" : "outline"}
                onClick={() => onUpdateStatus(issue.id, "resolved")}
                className={`text-xs font-semibold ${
                  issue.status === "resolved"
                    ? "bg-[#0a4a2e] hover:bg-[#083d26] text-white"
                    : "border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                }`}
              >
                Mark Resolved
              </Button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t px-6 py-4 bg-muted/20">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              onDelete(issue.id);
              onClose();
            }}
            className="gap-1.5 text-xs font-semibold text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            <Trash2 className="h-4 w-4" />
            Delete Report
          </Button>

          <Button size="sm" onClick={onClose} className="text-xs font-semibold">
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
