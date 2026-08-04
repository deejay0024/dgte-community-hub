"use client";

import { useState, useMemo } from "react";
import { CommunityIssue, IssueCategory, IssueStatus } from "@/types/issue";
import { BARANGAYS_LIST } from "@/lib/mock-data";
import { CATEGORY_CONFIG } from "@/components/map/category-config";
import {
  Search,
  Filter,
  Eye,
  Trash2,
  CheckSquare,
  Square,
  ArrowUpDown,
  CheckCircle2,
  AlertCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatIssueId } from "@/lib/utils";

interface AdminIssuesTableProps {
  issues: CommunityIssue[];
  onUpdateStatus: (id: string, status: IssueStatus) => void;
  onDeleteIssue: (id: string) => void;
  onBulkDelete: (ids: string[]) => void;
  onBulkUpdateStatus: (ids: string[], status: IssueStatus) => void;
  onInspectIssue: (issue: CommunityIssue) => void;
}

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "open", label: "Open / Unresolved" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
];

const CATEGORY_OPTIONS = [
  { value: "all", label: "All Categories" },
  { value: "infrastructure", label: "Infrastructure" },
  { value: "safety", label: "Public Safety" },
  { value: "sanitation", label: "Sanitation" },
  { value: "utilities", label: "Utilities" },
  { value: "traffic", label: "Traffic" },
];

export function AdminIssuesTable({
  issues,
  onUpdateStatus,
  onDeleteIssue,
  onBulkDelete,
  onBulkUpdateStatus,
  onInspectIssue,
}: AdminIssuesTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedBarangay, setSelectedBarangay] = useState<string>("All Barangays");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Filtered issues
  const filteredIssues = useMemo(() => {
    return issues.filter((issue) => {
      const matchesSearch =
        searchQuery === "" ||
        issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.reporterName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        issue.barangay.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        selectedStatus === "all" || issue.status === selectedStatus;

      const matchesCategory =
        selectedCategory === "all" || issue.category === selectedCategory;

      const matchesBarangay =
        selectedBarangay === "All Barangays" || issue.barangay === selectedBarangay;

      return matchesSearch && matchesStatus && matchesCategory && matchesBarangay;
    });
  }, [issues, searchQuery, selectedStatus, selectedCategory, selectedBarangay]);

  // Bulk selection logic
  const isAllSelected =
    filteredIssues.length > 0 &&
    filteredIssues.every((issue) => selectedIds.includes(issue.id));

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredIssues.map((i) => i.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedIds.length} report(s)?`)) {
      onBulkDelete(selectedIds);
      setSelectedIds([]);
    }
  };

  const handleBulkStatusChange = (status: IssueStatus) => {
    if (selectedIds.length === 0) return;
    onBulkUpdateStatus(selectedIds, status);
    setSelectedIds([]);
  };

  return (
    <div className="space-y-4">
      {/* Search & Filters Toolbar */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between border rounded-2xl p-4 bg-card shadow-xs">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by ID, title, description, reporter..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-10 pl-9 pr-4 text-xs"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-36 sm:w-40">
            <Select
              options={STATUS_OPTIONS.map((s) => s.label)}
              value={
                STATUS_OPTIONS.find((s) => s.value === selectedStatus)?.label || "All Statuses"
              }
              onChange={(label) => {
                const found = STATUS_OPTIONS.find((s) => s.label === label);
                setSelectedStatus(found ? found.value : "all");
              }}
            />
          </div>

          <div className="w-36 sm:w-40">
            <Select
              options={CATEGORY_OPTIONS.map((c) => c.label)}
              value={
                CATEGORY_OPTIONS.find((c) => c.value === selectedCategory)?.label || "All Categories"
              }
              onChange={(label) => {
                const found = CATEGORY_OPTIONS.find((c) => c.label === label);
                setSelectedCategory(found ? found.value : "all");
              }}
            />
          </div>

          <div className="w-40 sm:w-44">
            <Select
              options={BARANGAYS_LIST}
              value={selectedBarangay}
              onChange={setSelectedBarangay}
            />
          </div>
        </div>
      </div>

      {/* Bulk Action Toolbar Bar (Visible when items selected) */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs animate-in fade-in">
          <div className="flex items-center gap-2 text-foreground font-semibold">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0a4a2e] text-white text-[10px]">
              {selectedIds.length}
            </span>
            <span>{selectedIds.length} report(s) selected</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted-foreground text-[11px] font-medium">Bulk set status:</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkStatusChange("open")}
              className="h-8 text-xs font-semibold border-rose-300 text-rose-700 hover:bg-rose-50"
            >
              Mark Open
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkStatusChange("in_progress")}
              className="h-8 text-xs font-semibold border-amber-300 text-amber-700 hover:bg-amber-50"
            >
              In Progress
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkStatusChange("resolved")}
              className="h-8 text-xs font-semibold border-emerald-300 text-emerald-700 hover:bg-emerald-50"
            >
              Resolved
            </Button>
            <div className="h-4 w-px bg-border mx-1" />
            <Button
              size="sm"
              variant="outline"
              onClick={handleBulkDelete}
              className="h-8 text-xs font-semibold text-rose-600 border-rose-300 hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              Delete Selected
            </Button>
          </div>
        </div>
      )}

      {/* Main Data Table */}
      <div className="overflow-x-auto rounded-2xl border bg-card shadow-xs">
        <table className="w-full text-left text-xs text-foreground">
          <thead className="border-b bg-muted/40 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-4 w-10 text-center">
                <button onClick={toggleSelectAll} className="text-muted-foreground hover:text-foreground">
                  {isAllSelected ? (
                    <CheckSquare className="h-4 w-4 text-[#0a4a2e] dark:text-emerald-400" />
                  ) : (
                    <Square className="h-4 w-4" />
                  )}
                </button>
              </th>
              <th className="p-4">ID</th>
              <th className="p-4">Report Details</th>
              <th className="p-4">Category</th>
              <th className="p-4">Barangay</th>
              <th className="p-4">Reporter</th>
              <th className="p-4">Status</th>
              <th className="p-4">Date</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredIssues.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-12 text-center text-muted-foreground">
                  <p className="font-serif text-base font-bold text-foreground">No reports found</p>
                  <p className="mt-1 text-xs">Try adjusting your search queries or filter settings.</p>
                </td>
              </tr>
            ) : (
              filteredIssues.map((issue) => {
                const categoryConfig = CATEGORY_CONFIG[issue.category] || CATEGORY_CONFIG.infrastructure;
                const CategoryIcon = categoryConfig.Icon;
                const isSelected = selectedIds.includes(issue.id);

                return (
                  <tr
                    key={issue.id}
                    className={`transition-colors hover:bg-muted/30 ${
                      isSelected ? "bg-emerald-50/40 dark:bg-emerald-950/20" : ""
                    }`}
                  >
                    {/* Checkbox */}
                    <td className="p-4 text-center">
                      <button
                        onClick={() => toggleSelectRow(issue.id)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        {isSelected ? (
                          <CheckSquare className="h-4 w-4 text-[#0a4a2e] dark:text-emerald-400" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </button>
                    </td>

                    {/* ID */}
                    <td className="p-4 font-mono font-bold text-foreground">
                      <span title={issue.id} className="rounded bg-muted px-2 py-0.5 border text-[11px]">
                        {formatIssueId(issue.id, issue.category)}
                      </span>
                    </td>

                    {/* Title & Image */}
                    <td className="p-4 min-w-[220px]">
                      <div className="flex items-center gap-3">
                        {issue.imageUrl && (
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border bg-muted">
                            <img
                              src={issue.imageUrl}
                              alt={issue.title}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground leading-snug truncate max-w-xs">
                            {issue.title}
                          </p>
                          <p className="text-[10px] text-muted-foreground truncate max-w-xs">
                            {issue.address}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category Badge */}
                    <td className="p-4 shrink-0">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${categoryConfig.badgeClass}`}>
                        <CategoryIcon className="h-3 w-3" />
                        {categoryConfig.label}
                      </span>
                    </td>

                    {/* Barangay */}
                    <td className="p-4 font-medium">{issue.barangay}</td>

                    {/* Reporter */}
                    <td className="p-4">
                      <div>
                        <p className="font-semibold">{issue.reporterName}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {issue.isAnonymous ? "Anonymous" : "Verified"}
                        </p>
                      </div>
                    </td>

                    {/* Admin Status Dropdown */}
                    <td className="p-4">
                      <select
                        value={issue.status}
                        onChange={(e) => onUpdateStatus(issue.id, e.target.value as IssueStatus)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold outline-none transition-colors cursor-pointer ${
                          issue.status === "open"
                            ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-400"
                            : issue.status === "in_progress"
                            ? "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-400"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-400"
                        }`}
                      >
                        <option value="open">🔴 Open</option>
                        <option value="in_progress">🟠 In Progress</option>
                        <option value="resolved">🟢 Resolved</option>
                      </select>
                    </td>

                    {/* Date */}
                    <td className="p-4 text-muted-foreground text-[11px]">
                      {issue.reportedAt}
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => onInspectIssue(issue)}
                          className="h-8 w-8 text-muted-foreground hover:text-foreground"
                          title="Inspect details"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            if (confirmDeleteId === issue.id) {
                              onDeleteIssue(issue.id);
                              setConfirmDeleteId(null);
                            } else {
                              setConfirmDeleteId(issue.id);
                              setTimeout(() => setConfirmDeleteId(null), 3000);
                            }
                          }}
                          className={`h-8 w-8 transition-colors ${
                            confirmDeleteId === issue.id
                              ? "bg-rose-100 text-rose-600 dark:bg-rose-950"
                              : "text-muted-foreground hover:text-rose-600"
                          }`}
                          title={confirmDeleteId === issue.id ? "Click again to confirm" : "Delete report"}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
