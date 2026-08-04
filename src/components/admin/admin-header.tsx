"use client";

import Link from "next/link";
import { ShieldAlert, Map, Database, ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AdminHeaderProps {
  totalIssuesCount: number;
  openIssuesCount: number;
}

export function AdminHeader({
  totalIssuesCount,
  openIssuesCount,
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex flex-col border-b bg-background shadow-xs">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        {/* Left Branding */}
        <div className="flex items-center gap-3">
          <Link
            href="/map"
            className="flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors mr-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Map</span>
          </Link>

          <div className="h-6 w-px bg-border hidden sm:block" />

          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800/50 shadow-xs">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold tracking-tight text-foreground">
                  Campanario
                </span>
                <span className="rounded-full bg-emerald-100 dark:bg-emerald-950 text-[#0a4a2e] dark:text-emerald-400 px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider border border-emerald-200 dark:border-emerald-800">
                  Dev Admin Panel
                </span>
              </div>
              <span className="text-[10px] font-medium text-muted-foreground block">
                Dumaguete Civic Hub Issue Management
              </span>
            </div>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-2 text-xs font-medium text-muted-foreground border rounded-full px-3 py-1 bg-muted/40">
            <Database className="h-3.5 w-3.5 text-[#0a4a2e] dark:text-emerald-400" />
            <span>
              <strong className="text-foreground">{totalIssuesCount}</strong> Total Reports
            </span>
            <span className="text-muted-foreground/40">•</span>
            <span className="text-amber-600 dark:text-amber-400 font-semibold">
              {openIssuesCount} Pending
            </span>
          </div>

          <Link href="/map">
            <Button
              size="sm"
              variant="outline"
              className="gap-2 text-xs font-semibold text-foreground hover:bg-muted"
            >
              <Map className="h-4 w-4 text-[#0a4a2e] dark:text-emerald-400" />
              <span>Public View</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
