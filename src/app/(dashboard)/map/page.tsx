"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MapContainer } from "@/components/map/map-container";
import { MapHeader } from "@/components/map/map-header";
import { IssueCard } from "@/components/map/issue-card";
import { IssueDetailDrawer } from "@/components/map/issue-detail-drawer";
import { ReportIssueModal } from "@/components/map/report-issue-modal";
import { ProfileDrawer } from "@/components/map/profile-drawer";
import { CommunityIssue, IssueCategory } from "@/types/issue";
import { List, Loader2 } from "lucide-react";
import { useUser } from "@/lib/user-context";
import { useIssues } from "@/lib/issues-context";

const REPORTS_PER_PAGE = 6;

export default function MapPage() {
  const router = useRouter();
  const { user } = useUser();
  const { issues, loading, addIssue, deleteIssue } = useIssues();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBarangay, setSelectedBarangay] = useState("All Barangays");
  const [selectedCategory, setSelectedCategory] = useState<IssueCategory | "all">("all");
  const [selectedIssue, setSelectedIssue] = useState<CommunityIssue | null>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showFeed, setShowFeed] = useState(true);
  const [visibleCount, setVisibleCount] = useState(REPORTS_PER_PAGE);

  const handleOpenReportModal = () => {
    if (!user) {
      router.push("/login");
      return;
    }
    setIsReportModalOpen(true);
  };

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(REPORTS_PER_PAGE);
  }, [searchQuery, selectedBarangay, selectedCategory]);

  // Filter issues based on search, barangay, and category
  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      const matchesSearch =
        searchQuery === "" ||
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.barangay.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesBarangay =
        selectedBarangay === "All Barangays" || issue.barangay === selectedBarangay;
      const matchesCategory =
        selectedCategory === "all" || issue.category === selectedCategory;
      return matchesSearch && matchesBarangay && matchesCategory;
    });
  }, [issues, searchQuery, selectedBarangay, selectedCategory]);

  // Reports belonging to the current user
  const userReports = useMemo(() => {
    if (!user) return [];
    return issues.filter(
      (issue) => issue.reporterId === user.id
    );
  }, [issues, user]);

  const handleCreateReport = async (newReportData: Partial<CommunityIssue>) => {
    const created = await addIssue({
      ...newReportData,
      reporterName: newReportData.isAnonymous
        ? "Anonymous Resident"
        : user?.name || "Anonymous Resident",
    });
    if (created) {
      setSelectedIssue(created);
    }
  };

  const handleDeleteReport = async (id: string) => {
    await deleteIssue(id);
    if (selectedIssue?.id === id) {
      setSelectedIssue(null);
    }
  };

  const handleOpenProfile = () => {
    setSelectedIssue(null);
    setIsProfileOpen(true);
  };

  const handleSelectIssue = (issue: CommunityIssue) => {
    setIsProfileOpen(false);
    setSelectedIssue(issue);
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
        onOpenReportModal={handleOpenReportModal}
        onOpenProfile={handleOpenProfile}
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
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {loading ? (
              <div className="flex h-64 flex-col items-center justify-center text-center p-4">
                <Loader2 className="h-6 w-6 animate-spin text-[#0a4a2e] dark:text-emerald-400 mb-2" />
                <p className="text-xs text-muted-foreground">Loading reports...</p>
              </div>
            ) : filteredIssues.length === 0 ? (
              <div className="flex h-64 flex-col items-center justify-center text-center p-4">
                <p className="font-serif text-base font-bold text-foreground">No issues found</p>
                <p className="mt-1 text-xs text-muted-foreground">Try adjusting your search terms or category filters.</p>
              </div>
            ) : (
              <>
                {filteredIssues.slice(0, visibleCount).map((issue) => (
                  <IssueCard
                    key={issue.id}
                    issue={issue}
                    isSelected={selectedIssue?.id === issue.id}
                    onSelect={handleSelectIssue}
                  />
                ))}
                {filteredIssues.length > visibleCount ? (
                  <button
                    onClick={() => setVisibleCount((prev) => prev + REPORTS_PER_PAGE)}
                    className="w-full rounded-xl border border-dashed border-[#0a4a2e]/30 bg-emerald-50/30 py-2.5 text-xs font-semibold text-[#0a4a2e] hover:bg-emerald-50 hover:border-[#0a4a2e]/50 dark:border-emerald-800/40 dark:bg-emerald-950/20 dark:text-emerald-400 dark:hover:bg-emerald-950/30 transition-colors"
                  >
                    Show more ({filteredIssues.length - visibleCount} remaining)
                  </button>
                ) : filteredIssues.length > REPORTS_PER_PAGE ? (
                  <p className="text-center text-[10px] text-muted-foreground py-1">
                    All {filteredIssues.length} reports shown
                  </p>
                ) : null}
              </>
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
            onSelectIssue={handleSelectIssue}
          />
        </div>

        {/* Right Side Issue Detail Drawer */}
        <IssueDetailDrawer
          issue={selectedIssue}
          currentUserId={user?.id}
          onClose={() => setSelectedIssue(null)}
          onDelete={handleDeleteReport}
        />

        {/* Profile Drawer */}
        <ProfileDrawer
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
          userReports={userReports}
          onDeleteReport={handleDeleteReport}
          onSelectReport={handleSelectIssue}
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
