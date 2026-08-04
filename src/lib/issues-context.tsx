"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { CommunityIssue, IssueStatus } from "@/types/issue";
import { MOCK_ISSUES } from "@/lib/mock-data";

interface IssuesContextValue {
  issues: CommunityIssue[];
  addIssue: (newIssue: Partial<CommunityIssue>) => CommunityIssue;
  updateIssueStatus: (id: string, status: IssueStatus) => void;
  deleteIssue: (id: string) => void;
  deleteMultipleIssues: (ids: string[]) => void;
  updateMultipleStatuses: (ids: string[], status: IssueStatus) => void;
}

const IssuesContext = createContext<IssuesContextValue | undefined>(undefined);

export function IssuesProvider({ children }: { children: ReactNode }) {
  const [issues, setIssues] = useState<CommunityIssue[]>(MOCK_ISSUES);

  const addIssue = useCallback((newReportData: Partial<CommunityIssue>) => {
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
      imageUrl: newReportData.imageUrl,
      updatesCount: 0,
    };

    setIssues((prev) => [newIssue, ...prev]);
    return newIssue;
  }, [issues.length]);

  const updateIssueStatus = useCallback((id: string, status: IssueStatus) => {
    setIssues((prev) =>
      prev.map((issue) => (issue.id === id ? { ...issue, status } : issue))
    );
  }, []);

  const deleteIssue = useCallback((id: string) => {
    setIssues((prev) => prev.filter((issue) => issue.id !== id));
  }, []);

  const deleteMultipleIssues = useCallback((ids: string[]) => {
    const idSet = new Set(ids);
    setIssues((prev) => prev.filter((issue) => !idSet.has(issue.id)));
  }, []);

  const updateMultipleStatuses = useCallback((ids: string[], status: IssueStatus) => {
    const idSet = new Set(ids);
    setIssues((prev) =>
      prev.map((issue) => (idSet.has(issue.id) ? { ...issue, status } : issue))
    );
  }, []);

  return (
    <IssuesContext.Provider
      value={{
        issues,
        addIssue,
        updateIssueStatus,
        deleteIssue,
        deleteMultipleIssues,
        updateMultipleStatuses,
      }}
    >
      {children}
    </IssuesContext.Provider>
  );
}

export function useIssues() {
  const ctx = useContext(IssuesContext);
  if (ctx === undefined) {
    throw new Error("useIssues must be used within an IssuesProvider");
  }
  return ctx;
}
