"use client";

import { useState, useMemo } from "react";
import { MapContainer } from "@/components/map/map-container";
import { MapHeader } from "@/components/map/map-header";
import { IssueCard } from "@/components/map/issue-card";
import { IssueDetailDrawer } from "@/components/map/issue-detail-drawer";
import { ReportIssueModal } from "@/components/map/report-issue-modal";
import { MOCK_ISSUES } from "@/lib/mock-data";
import { CommunityIssue, IssueCategory } from "@/types/issue";
import { Map as MapIcon, List, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MapPage() {
  const [issues, setIssues] = useState<CommunityIssue[]>(MOCK_ISSUES);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBarangay, setSelectedBarangay] = useState("All Barangays");
  const [selectedCategory, setSelectedCategory] = useState<IssueCategory | "all">("all");
  const [selectedIssue, setSelectedIssue] = useState<CommunityIssue | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [showFeed, setShowFeed] = useState(true);

  // Filter issues based on search, barangay, and category
  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      const matchesSearch =
        searchQuery === "" ||
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.barangay.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesBarangay =
        selectedBarangay === "All Barangays" ||
        issue.barangay === selectedBarangay;

      const matchesCategory =
        selectedCategory === "all" || issue.category === selectedCategory;

      return matchesSearch && matchesBarangay && matchesCategory;
    });
  }, [issues, searchQuery, selectedBarangay, selectedCategory]);

  const handleCreateReport = (newReportData: Partial<CommunityIssue>) => {
    const newIssue: CommunityIssue = {
      id: `CMP-${String(issues.length + 1).padStart(3, "0")}`,
      title: newReportData.title || "Untitled Issue",
      category: newReportData.category || "infrastructure",
      status: "open",
      barangay: newReportData.barangay || "Piapi",
      address: newReportData.address || "Dumaguete City",
      lat: newReportData.lat || 9.3068,
      lng: newReportData.lng || 123.3054,
      upvotes: 1,
      confirmations: 1,
      reportedAt: "Just now",
      reporterName: newReportData.reporterName || "Anonymous Resident",
      isAnonymous: newReportData.isAnonymous ?? true,
      description: newReportData.description || "",
      updatesCount: 0,
    };

    setIssues([newIssue, ...issues]);
    setSelectedIssue(newIssue);
  };

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-background">
      {/* Top Header Navigation */}
      <MapHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedBarangay={selectedBarangay}
        onBarangayChange={setSelectedBarangay}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        onOpenReportModal={() => setIsReportModalOpen(true)}
        totalIssuesCount={filteredIssues.length}
      />

      {/* Main Content Area */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Left Side Feed Panel (Collapsible) */}
        <div
          className={`z-20 flex flex-col border-r bg-background transition-all duration-300 ${
            showFeed ? "w-full md:w-96" : "w-0 overflow-hidden border-none"
          }`}
        >
          <div className="flex items-center justify-between border-b px-4 py-3 bg-muted/20">
            <h2 className="font-serif text-sm font-bold text-foreground tracking-tight">
              Community Reports ({filteredIssues.length})
            </h2>
            <button
              onClick={() => setShowFeed(false)}
              className="text-xs text-muted-foreground hover:text-foreground md:hidden"
            >
              Hide Feed
            </button>
          </div>

          {/* Cards List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {filteredIssues.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center text-center p-4">
                <p className="font-serif text-base font-bold text-foreground">
                  No issues found
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Try adjusting your search terms or category filters.
                </p>
              </div>
            ) : (
              filteredIssues.map((issue) => (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  isSelected={selectedIssue?.id === issue.id}
                  onSelect={(item) => setSelectedIssue(item)}
                />
              ))
            )}
          </div>
        </div>

        {/* Floating Toggle Button for Feed (when collapsed or on mobile) */}
        {!showFeed && (
          <button
            onClick={() => setShowFeed(true)}
            className="absolute left-4 top-4 z-30 flex items-center gap-2 rounded-full border bg-background px-4 py-2 text-xs font-bold shadow-lg text-foreground hover:bg-muted transition-all"
          >
            <List className="h-4 w-4 text-[#0a4a2e]" />
            Show Reports Feed ({filteredIssues.length})
          </button>
        )}

        {/* Map Center Canvas */}
        <div className="relative flex-1 h-full">
          <MapContainer
            issues={filteredIssues}
            selectedIssueId={selectedIssue?.id || null}
            onSelectIssue={(item) => setSelectedIssue(item)}
          />
        </div>

        {/* Right Side Issue Detail Drawer */}
        <IssueDetailDrawer
          issue={selectedIssue}
          onClose={() => setSelectedIssue(null)}
        />
      </div>

      {/* Report Issue Modal */}
      <ReportIssueModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSubmitReport={handleCreateReport}
      />
    </div>
  );
}
