"use client";

import { useState } from "react";
import { useIssues } from "@/lib/issues-context";
import { AdminHeader } from "@/components/admin/admin-header";
import { AdminStats } from "@/components/admin/admin-stats";
import { AdminIssuesTable } from "@/components/admin/admin-issues-table";
import { AdminIssueDetailModal } from "@/components/admin/admin-issue-detail-modal";
import { CommunityIssue, IssueStatus } from "@/types/issue";

export default function AdminPage() {
  const {
    issues,
    updateIssueStatus,
    deleteIssue,
    deleteMultipleIssues,
    updateMultipleStatuses,
  } = useIssues();

  const [inspectedIssue, setInspectedIssue] = useState<CommunityIssue | null>(null);

  const openIssuesCount = issues.filter((i) => i.status === "open").length;

  const handleInspect = (issue: CommunityIssue) => {
    setInspectedIssue(issue);
  };

  const handleCloseInspect = () => {
    setInspectedIssue(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Admin Header */}
      <AdminHeader
        totalIssuesCount={issues.length}
        openIssuesCount={openIssuesCount}
      />

      {/* Main Admin Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Stats Section */}
        <section>
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
            System Overview & Metrics
          </h2>
          <AdminStats issues={issues} />
        </section>

        {/* Reports Table Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-foreground">
              Civic Reports Directory ({issues.length})
            </h2>
          </div>

          <AdminIssuesTable
            issues={issues}
            onUpdateStatus={(id, status) => updateIssueStatus(id, status)}
            onDeleteIssue={(id) => deleteIssue(id)}
            onBulkDelete={(ids) => deleteMultipleIssues(ids)}
            onBulkUpdateStatus={(ids, status) => updateMultipleStatuses(ids, status)}
            onInspectIssue={handleInspect}
          />
        </section>
      </main>

      {/* Detail Inspection Modal */}
      <AdminIssueDetailModal
        issue={inspectedIssue}
        onClose={handleCloseInspect}
        onUpdateStatus={async (id: string, status: IssueStatus) => {
          await updateIssueStatus(id, status);
          if (inspectedIssue && inspectedIssue.id === id) {
            setInspectedIssue((prev) => (prev ? { ...prev, status } : null));
          }
        }}
        onDelete={async (id: string) => {
          await deleteIssue(id);
          handleCloseInspect();
        }}
      />
    </div>
  );
}
