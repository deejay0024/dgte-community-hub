"use client";

import Link from "next/link";
import {
  MapPin,
  Plus,
  Search,
  User,
  LayoutGrid,
  Building2,
  AlertTriangle,
  Trash2,
  Droplets,
  Car,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { BARANGAYS_LIST } from "@/lib/mock-data";
import { IssueCategory } from "@/types/issue";
import { useUser } from "@/lib/user-context";

interface MapHeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedBarangay: string;
  onBarangayChange: (b: string) => void;
  selectedCategory: IssueCategory | "all";
  onCategoryChange: (c: IssueCategory | "all") => void;
  onOpenReportModal: () => void;
  onOpenProfile: () => void;
  totalIssuesCount: number;
}

const CATEGORY_BUTTONS: {
  id: IssueCategory | "all";
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "all", label: "All Issues", Icon: LayoutGrid },
  { id: "infrastructure", label: "Infrastructure", Icon: Building2 },
  { id: "safety", label: "Public Safety", Icon: AlertTriangle },
  { id: "sanitation", label: "Sanitation", Icon: Trash2 },
  { id: "utilities", label: "Utilities", Icon: Droplets },
  { id: "traffic", label: "Traffic", Icon: Car },
];

export function MapHeader({
  searchQuery,
  onSearchChange,
  selectedBarangay,
  onBarangayChange,
  selectedCategory,
  onCategoryChange,
  onOpenReportModal,
  onOpenProfile,
  totalIssuesCount,
}: MapHeaderProps) {
  const { user, isLoggedIn } = useUser();

  const userInitials = user
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "";
  return (
    <header className="sticky top-0 z-30 flex flex-col border-b bg-background shadow-2xs">
      {/* Top Navbar */}
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <Link
            href="/map"
            className="flex items-center gap-2.5 transition-opacity hover:opacity-90"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0a4a2e] text-white shadow-2xs">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <span className="font-serif text-xl font-bold tracking-tight text-foreground block leading-none">
                Campanario
              </span>
              <span className="text-[10px] font-semibold tracking-wider text-emerald-700 dark:text-emerald-400 uppercase">
                Dumaguete Civic Hub
              </span>
            </div>
          </Link>
        </div>

        {/* Search & Location filter */}
        <div className="hidden md:flex flex-1 max-w-md items-center gap-2 mx-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search reports or locations..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="h-9 pl-9 pr-4 text-xs"
            />
          </div>

          <div className="w-44">
            <Select
              options={BARANGAYS_LIST}
              value={selectedBarangay}
              onChange={onBarangayChange}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <Link href="/admin" title="Admin Panel">
            <Button
              size="sm"
              variant="outline"
              className="gap-1.5 text-xs font-semibold text-foreground border-input hover:bg-muted"
            >
              <ShieldAlert className="h-4 w-4 text-[#0a4a2e] dark:text-emerald-400" />
              <span className="hidden sm:inline">Admin</span>
            </Button>
          </Link>

          <Button
            onClick={onOpenReportModal}
            size="sm"
            className="gap-2 bg-[#0a4a2e] text-white uppercase tracking-wider text-xs font-bold hover:bg-[#083d26] dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Report Issue
          </Button>

          {isLoggedIn ? (
            <button
              onClick={onOpenProfile}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0a4a2e] text-white text-xs font-bold transition-all hover:ring-2 hover:ring-[#0a4a2e]/30 dark:bg-emerald-600 dark:hover:ring-emerald-500/30"
              title="My Profile"
            >
              {userInitials}
            </button>
          ) : (
            <Link
              href="/login"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-input bg-muted/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title="Sign In / Account"
            >
              <User className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>

      {/* Category Pills & Count */}
      <div className="flex items-center justify-between gap-2 border-t bg-muted/20 px-4 py-2 overflow-x-auto sm:px-6">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {CATEGORY_BUTTONS.map(({ id, label, Icon }) => {
            const active = selectedCategory === id;
            return (
              <button
                key={id}
                onClick={() => onCategoryChange(id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
                  active
                    ? "bg-[#0a4a2e] text-white shadow-2xs dark:bg-emerald-600"
                    : "bg-background text-muted-foreground border border-input hover:bg-accent hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground shrink-0 pl-2">
          <span>{totalIssuesCount} reports found</span>
        </div>
      </div>
    </header>
  );
}
