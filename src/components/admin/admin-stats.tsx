"use client";

import { CommunityIssue } from "@/types/issue";
import { AlertCircle, Clock, CheckCircle2, FileText, ThumbsUp } from "lucide-react";

interface AdminStatsProps {
  issues: CommunityIssue[];
}

export function AdminStats({ issues }: AdminStatsProps) {
  const total = issues.length;
  const openCount = issues.filter((i) => i.status === "open").length;
  const inProgressCount = issues.filter((i) => i.status === "in_progress").length;
  const resolvedCount = issues.filter((i) => i.status === "resolved").length;
  const totalUpvotes = issues.reduce((sum, i) => sum + i.upvotes, 0);

  const stats = [
    {
      label: "Total Reports",
      value: total,
      icon: FileText,
      iconColor: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-50/50 dark:bg-blue-950/20",
      borderColor: "border-blue-100 dark:border-blue-900/30",
    },
    {
      label: "Open / Unresolved",
      value: openCount,
      icon: AlertCircle,
      iconColor: "text-rose-600 dark:text-rose-400",
      bgColor: "bg-rose-50/50 dark:bg-rose-950/20",
      borderColor: "border-rose-100 dark:border-rose-900/30",
    },
    {
      label: "In Progress",
      value: inProgressCount,
      icon: Clock,
      iconColor: "text-amber-600 dark:text-amber-400",
      bgColor: "bg-amber-50/50 dark:bg-amber-950/20",
      borderColor: "border-amber-100 dark:border-amber-900/30",
    },
    {
      label: "Resolved",
      value: resolvedCount,
      icon: CheckCircle2,
      iconColor: "text-emerald-600 dark:text-emerald-400",
      bgColor: "bg-emerald-50/50 dark:bg-emerald-950/20",
      borderColor: "border-emerald-100 dark:border-emerald-900/30",
    },
    {
      label: "Community Upvotes",
      value: totalUpvotes,
      icon: ThumbsUp,
      iconColor: "text-purple-600 dark:text-purple-400",
      bgColor: "bg-purple-50/50 dark:bg-purple-950/20",
      borderColor: "border-purple-100 dark:border-purple-900/30",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {stats.map((s, idx) => {
        const Icon = s.icon;
        return (
          <div
            key={idx}
            className={`rounded-xl border ${s.borderColor} ${s.bgColor} p-4 transition-all hover:shadow-xs`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {s.label}
              </span>
              <div className={`p-1.5 rounded-lg bg-background border ${s.borderColor}`}>
                <Icon className={`h-4 w-4 ${s.iconColor}`} />
              </div>
            </div>
            <p className="mt-2 text-2xl font-bold font-serif text-foreground">
              {s.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
