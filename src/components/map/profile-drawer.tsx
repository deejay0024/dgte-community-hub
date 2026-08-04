"use client";

import { useState } from "react";
import {
  X,
  MapPin,
  Calendar,
  Mail,
  Edit3,
  LogOut,
  Trash2,
  Check,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/lib/user-context";
import { CommunityIssue } from "@/types/issue";
import { BARANGAYS_LIST } from "@/lib/mock-data";
import { Select } from "@/components/ui/select";

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  userReports: CommunityIssue[];
  onDeleteReport: (id: string) => void;
  onSelectReport: (issue: CommunityIssue) => void;
}

export function ProfileDrawer({
  isOpen,
  onClose,
  userReports,
  onDeleteReport,
  onSelectReport,
}: ProfileDrawerProps) {
  const { user, logout, updateProfile } = useUser();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editBarangay, setEditBarangay] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!isOpen || !user) return null;

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const startEditing = () => {
    setEditName(user.name);
    setEditEmail(user.email);
    setEditBarangay(user.barangay);
    setIsEditing(true);
  };

  const saveEditing = () => {
    updateProfile({
      name: editName.trim() || user.name,
      email: editEmail.trim() || user.email,
      barangay: editBarangay || user.barangay,
    });
    setIsEditing(false);
  };

  const cancelEditing = () => {
    setIsEditing(false);
  };

  const handleDeleteReport = (id: string) => {
    if (confirmDeleteId === id) {
      onDeleteReport(id);
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(id);
      // Auto-reset confirmation after 3 seconds
      setTimeout(() => setConfirmDeleteId(null), 3000);
    }
  };

  const handleSignOut = () => {
    logout();
    onClose();
  };

  return (
    <div className="fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col border-l bg-background shadow-2xl animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-6 py-4">
        <h2 className="font-serif text-lg font-bold text-foreground">
          My Profile
        </h2>
        <button
          onClick={onClose}
          className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          aria-label="Close profile"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Avatar & Identity */}
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#0a4a2e] text-white text-xl font-bold shadow-lg shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            {isEditing ? (
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-9 text-sm font-bold"
                placeholder="Full Name"
                autoFocus
              />
            ) : (
              <h3 className="font-serif text-xl font-bold text-foreground truncate">
                {user.name}
              </h3>
            )}
            <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3 shrink-0" />
              <span>Member since {user.joinedAt}</span>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="space-y-3 rounded-xl border bg-muted/20 p-4">
          {/* Email */}
          <div className="space-y-1">
            <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Email
            </Label>
            {isEditing ? (
              <Input
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="h-9 text-sm"
                placeholder="email@example.com"
                type="email"
              />
            ) : (
              <div className="flex items-center gap-2 text-sm text-foreground">
                <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="truncate">{user.email}</span>
              </div>
            )}
          </div>

          {/* Barangay */}
          <div className="space-y-1">
            <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
              Home Barangay
            </Label>
            {isEditing ? (
              <Select
                options={BARANGAYS_LIST.filter((b) => b !== "All Barangays")}
                value={editBarangay}
                onChange={setEditBarangay}
              />
            ) : (
              <div className="flex items-center gap-2 text-sm text-foreground">
                <MapPin className="h-3.5 w-3.5 text-[#0a4a2e] dark:text-emerald-400 shrink-0" />
                <span>{user.barangay}</span>
              </div>
            )}
          </div>

          {/* Edit / Save Actions */}
          {isEditing ? (
            <div className="flex gap-2 pt-1">
              <Button
                onClick={saveEditing}
                size="sm"
                className="flex-1 gap-1.5 bg-[#0a4a2e] text-white text-xs font-semibold hover:bg-[#083d26] dark:bg-emerald-600 dark:hover:bg-emerald-700"
              >
                <Check className="h-3.5 w-3.5" />
                Save Changes
              </Button>
              <Button
                onClick={cancelEditing}
                variant="outline"
                size="sm"
                className="text-xs font-semibold"
              >
                Cancel
              </Button>
            </div>
          ) : (
            <button
              onClick={startEditing}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#0a4a2e] hover:underline dark:text-emerald-400 pt-1"
            >
              <Edit3 className="h-3 w-3" />
              Edit Profile
            </button>
          )}
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border bg-muted/20 p-3 text-center">
            <p className="text-2xl font-bold text-foreground">{userReports.length}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mt-0.5">
              Reports Filed
            </p>
          </div>
          <div className="rounded-xl border bg-muted/20 p-3 text-center">
            <p className="text-2xl font-bold text-foreground">
              {userReports.reduce((sum, r) => sum + r.upvotes, 0)}
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mt-0.5">
              Total Upvotes
            </p>
          </div>
        </div>

        {/* My Reports */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              My Reports
            </h3>
            <span className="text-[10px] font-medium text-muted-foreground">
              {userReports.length} total
            </span>
          </div>

          {userReports.length === 0 ? (
            <div className="rounded-xl border border-dashed p-6 text-center">
              <p className="text-xs text-muted-foreground">
                You haven't submitted any reports yet.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {userReports.map((report) => (
                <div
                  key={report.id}
                  className="group rounded-xl border bg-card p-3 transition-all hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      onClick={() => {
                        onSelectReport(report);
                        onClose();
                      }}
                      className="flex-1 min-w-0 text-left"
                    >
                      <h4 className="text-sm font-semibold text-foreground leading-snug line-clamp-1 group-hover:text-[#0a4a2e] dark:group-hover:text-emerald-400 transition-colors">
                        {report.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-0.5">
                          <MapPin className="h-2.5 w-2.5" />
                          {report.barangay}
                        </span>
                        <span>·</span>
                        <span>{report.reportedAt}</span>
                      </div>
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDeleteReport(report.id)}
                      title={confirmDeleteId === report.id ? "Click again to confirm" : "Delete report"}
                      className={`shrink-0 rounded-lg p-1.5 text-xs transition-all ${
                        confirmDeleteId === report.id
                          ? "bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400 ring-1 ring-rose-200 dark:ring-rose-900"
                          : "text-muted-foreground/50 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t p-4 bg-background">
        <Button
          onClick={handleSignOut}
          variant="outline"
          className="w-full gap-2 text-xs font-semibold text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:border-rose-900 dark:hover:bg-rose-950/30"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );
}
