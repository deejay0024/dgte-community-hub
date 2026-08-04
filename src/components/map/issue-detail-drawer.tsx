"use client";

import { useState } from "react";
import Image from "next/image";
import {
  X,
  MapPin,
  ThumbsUp,
  CheckCircle2,
  Share2,
  Clock,
  UserCheck,
  ShieldCheck,
  MessageSquare,
  Trash2,
} from "lucide-react";
import { CommunityIssue } from "@/types/issue";
import { Button } from "@/components/ui/button";
import { formatIssueId } from "@/lib/utils";

interface IssueDetailDrawerProps {
  issue: CommunityIssue | null;
  currentUserId?: string | null;
  onClose: () => void;
  onDelete?: (id: string) => void;
}

export function IssueDetailDrawer({
  issue,
  currentUserId,
  onClose,
  onDelete,
}: IssueDetailDrawerProps) {
  const [upvotes, setUpvotes] = useState<number | null>(null);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [confirmations, setConfirmations] = useState<number | null>(null);
  const [hasConfirmed, setHasConfirmed] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!issue) return null;

  const isOwner = Boolean(
    currentUserId && issue.reporterId && currentUserId === issue.reporterId
  );

  const currentUpvotes = upvotes !== null ? upvotes : issue.upvotes;
  const currentConfirmations =
    confirmations !== null ? confirmations : issue.confirmations;

  const handleUpvote = () => {
    if (hasUpvoted) {
      setUpvotes(currentUpvotes - 1);
      setHasUpvoted(false);
    } else {
      setUpvotes(currentUpvotes + 1);
      setHasUpvoted(true);
    }
  };

  const handleConfirm = () => {
    if (hasConfirmed) {
      setConfirmations(currentConfirmations - 1);
      setHasConfirmed(false);
    } else {
      setConfirmations(currentConfirmations + 1);
      setHasConfirmed(true);
    }
  };

  const handleDelete = () => {
    if (confirmDelete) {
      if (onDelete) {
        onDelete(issue.id);
      }
      onClose();
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 4000);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l bg-background shadow-2xl transition-transform duration-300">
      {/* Drawer Header */}
      <div className="flex items-center justify-between border-b px-6 py-4">
        <div className="flex items-center gap-2">
          <span
            title={issue.id}
            className="rounded-full bg-[#0a4a2e]/10 px-2.5 py-0.5 text-xs font-mono font-bold tracking-wider text-[#0a4a2e] dark:bg-emerald-950 dark:text-emerald-400"
          >
            {formatIssueId(issue.id, issue.category)}
          </span>
          <span className="text-xs text-muted-foreground">{issue.reportedAt}</span>
        </div>

        <button
          onClick={onClose}
          className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Close drawer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Drawer Scroll Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <h2 className="font-serif text-2xl font-bold leading-tight text-foreground">
            {issue.title}
          </h2>
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <MapPin className="h-4 w-4 text-[#0a4a2e] dark:text-emerald-400 shrink-0" />
            <span>
              {issue.address} ({issue.barangay})
            </span>
            <span className="rounded-md border bg-muted/40 px-1.5 py-0.5 text-[10px] font-mono font-semibold text-foreground">
              {issue.lat.toFixed(5)}, {issue.lng.toFixed(5)}
            </span>
          </div>
        </div>

        {/* Photo preview if available */}
        {issue.imageUrl && (
          <div className="relative h-48 w-full overflow-hidden rounded-xl border bg-muted">
            <img
              src={issue.imageUrl}
              alt={issue.title}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {/* Quick action buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={handleUpvote}
            variant={hasUpvoted ? "default" : "outline"}
            className={`h-10 gap-2 text-xs font-semibold rounded-xl transition-all ${
              hasUpvoted
                ? "bg-[#0a4a2e] text-white hover:bg-[#083d26] dark:bg-emerald-600 border-[#0a4a2e]"
                : "border-input hover:bg-muted text-foreground"
            }`}
          >
            <ThumbsUp className="h-4 w-4" />
            Upvote ({currentUpvotes})
          </Button>

          <Button
            onClick={handleConfirm}
            variant={hasConfirmed ? "default" : "outline"}
            className={`h-10 gap-2 text-xs font-semibold rounded-xl transition-all ${
              hasConfirmed
                ? "bg-[#0a4a2e] text-white hover:bg-[#083d26] dark:bg-emerald-600 border-[#0a4a2e]"
                : "border-input hover:bg-muted text-foreground"
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            Confirm ({currentConfirmations})
          </Button>
        </div>

        {/* Issue Details */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Description
          </h3>
          <p className="text-sm leading-relaxed text-foreground/90 bg-muted/30 p-4 rounded-xl border">
            {issue.description}
          </p>
        </div>

        {/* Reporter info */}
        <div className="flex items-center justify-between rounded-xl border p-3 text-xs bg-card">
          <div className="flex items-center gap-2">
            {issue.isAnonymous ? (
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <UserCheck className="h-4 w-4 text-[#0a4a2e] dark:text-emerald-400" />
            )}
            <div>
              <span className="font-semibold block text-foreground">
                {issue.reporterName}
              </span>
              <span className="text-muted-foreground text-[11px]">
                {issue.isAnonymous ? "Anonymous Report" : "Verified Resident"}
              </span>
            </div>
          </div>
          {isOwner && (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Your Post
            </span>
          )}
        </div>

        {/* Delete button if owner */}
        {isOwner && onDelete && (
          <Button
            onClick={handleDelete}
            variant="outline"
            className={`w-full h-10 gap-2 text-xs font-semibold rounded-xl transition-all ${
              confirmDelete
                ? "bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-700 border-rose-600 shadow-xs"
                : "border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
            }`}
          >
            <Trash2 className="h-4 w-4" />
            {confirmDelete ? "Click to confirm deletion" : "Delete My Report"}
          </Button>
        )}
      </div>

      {/* Drawer Footer */}
      <div className="border-t p-4 flex gap-3 bg-background">
        <Button
          variant="outline"
          className="w-full gap-2 text-xs font-semibold"
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: issue.title,
                text: issue.description,
                url: window.location.href,
              });
            } else {
              alert("Report link copied to clipboard!");
            }
          }}
        >
          <Share2 className="h-4 w-4" />
          Share Issue
        </Button>
      </div>
    </div>
  );
}
