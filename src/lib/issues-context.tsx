"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import { CommunityIssue, IssueStatus, IssueCategory } from "@/types/issue";
import { createClient } from "@/lib/supabase/client";
import { timeAgo } from "@/lib/date-utils";

interface IssuesContextValue {
  issues: CommunityIssue[];
  loading: boolean;
  error: string | null;
  addIssue: (newIssue: Partial<CommunityIssue>) => Promise<CommunityIssue | null>;
  updateIssueStatus: (id: string, status: IssueStatus) => Promise<void>;
  deleteIssue: (id: string) => Promise<void>;
  deleteMultipleIssues: (ids: string[]) => Promise<void>;
  updateMultipleStatuses: (ids: string[], status: IssueStatus) => Promise<void>;
}

const IssuesContext = createContext<IssuesContextValue | undefined>(undefined);

/**
 * Maps a snake_case database row to the camelCase CommunityIssue interface.
 * This is the single conversion point — all UI components continue to use CommunityIssue unchanged.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDbRowToIssue(row: any): CommunityIssue {
  return {
    id: row.id,
    title: row.title,
    category: row.category as IssueCategory,
    status: row.status as IssueStatus,
    barangay: row.barangay,
    address: row.address || "",
    lat: row.lat,
    lng: row.lng,
    upvotes: row.upvotes ?? 1,
    confirmations: row.confirmations ?? 1,
    reportedAt: timeAgo(row.created_at),
    reporterName: row.reporter_name || "Anonymous Resident",
    reporterId: row.reporter_id || null,
    isAnonymous: row.is_anonymous ?? false,
    description: row.description || "",
    imageUrl: row.image_url || undefined,
    updatesCount: row.updates_count ?? 0,
  };
}

export function IssuesProvider({ children }: { children: ReactNode }) {
  const [issues, setIssues] = useState<CommunityIssue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Initial fetch
  useEffect(() => {
    const fetchIssues = async () => {
      setLoading(true);
      const { data, error: fetchError } = await supabase
        .from("issues")
        .select("*")
        .order("created_at", { ascending: false });

      if (fetchError) {
        setError(fetchError.message);
        setLoading(false);
        return;
      }

      setIssues((data || []).map(mapDbRowToIssue));
      setLoading(false);
    };

    fetchIssues();
  }, [supabase]);

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel("issues-realtime")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "issues" },
        (payload) => {
          const newIssue = mapDbRowToIssue(payload.new);
          setIssues((prev) => {
            // Avoid duplicates (in case the inserter already added it optimistically)
            if (prev.some((i) => i.id === newIssue.id)) return prev;
            return [newIssue, ...prev];
          });
        }
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "issues" },
        (payload) => {
          const updated = mapDbRowToIssue(payload.new);
          setIssues((prev) =>
            prev.map((i) => (i.id === updated.id ? updated : i))
          );
        }
      )
      .on(
        "postgres_changes",
        { event: "DELETE", schema: "public", table: "issues" },
        (payload) => {
          const deletedId = (payload.old as { id: string }).id;
          setIssues((prev) => prev.filter((i) => i.id !== deletedId));
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [supabase]);

  const addIssue = useCallback(
    async (newIssueData: Partial<CommunityIssue>): Promise<CommunityIssue | null> => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("You must be signed in to submit a report.");
        return null;
      }

      const insertData = {
        title: newIssueData.title || "Untitled Issue",
        category: newIssueData.category || "infrastructure",
        status: "open",
        barangay: newIssueData.barangay || "Piapi",
        address: newIssueData.address || "Dumaguete City",
        lat: newIssueData.lat || 9.3068,
        lng: newIssueData.lng || 123.3054,
        description: newIssueData.description || "",
        image_url: newIssueData.imageUrl || null,
        is_anonymous: newIssueData.isAnonymous ?? true,
        reporter_id: user.id,
        reporter_name: newIssueData.reporterName || "Anonymous Resident",
      };

      const { data, error: insertError } = await supabase
        .from("issues")
        .insert(insertData)
        .select()
        .single();

      if (insertError) {
        setError(insertError.message);
        return null;
      }

      const created = mapDbRowToIssue(data);
      // Optimistically add (realtime will also fire, but dedup handles it)
      setIssues((prev) => [created, ...prev]);
      return created;
    },
    [supabase]
  );

  const updateIssueStatus = useCallback(
    async (id: string, status: IssueStatus) => {
      // Optimistic update
      setIssues((prev) =>
        prev.map((issue) => (issue.id === id ? { ...issue, status } : issue))
      );

      const { error: updateError } = await supabase
        .from("issues")
        .update({ status })
        .eq("id", id);

      if (updateError) {
        setError(updateError.message);
        // Revert optimistic update by refetching
        const { data } = await supabase
          .from("issues")
          .select("*")
          .order("created_at", { ascending: false });
        if (data) setIssues(data.map(mapDbRowToIssue));
      }
    },
    [supabase]
  );

  const deleteIssue = useCallback(
    async (id: string) => {
      // Optimistic removal
      setIssues((prev) => prev.filter((issue) => issue.id !== id));

      const { error: deleteError } = await supabase
        .from("issues")
        .delete()
        .eq("id", id);

      if (deleteError) {
        setError(deleteError.message);
        // Refetch on failure
        const { data } = await supabase
          .from("issues")
          .select("*")
          .order("created_at", { ascending: false });
        if (data) setIssues(data.map(mapDbRowToIssue));
      }
    },
    [supabase]
  );

  const deleteMultipleIssues = useCallback(
    async (ids: string[]) => {
      const idSet = new Set(ids);
      setIssues((prev) => prev.filter((issue) => !idSet.has(issue.id)));

      const { error: deleteError } = await supabase
        .from("issues")
        .delete()
        .in("id", ids);

      if (deleteError) {
        setError(deleteError.message);
        const { data } = await supabase
          .from("issues")
          .select("*")
          .order("created_at", { ascending: false });
        if (data) setIssues(data.map(mapDbRowToIssue));
      }
    },
    [supabase]
  );

  const updateMultipleStatuses = useCallback(
    async (ids: string[], status: IssueStatus) => {
      const idSet = new Set(ids);
      setIssues((prev) =>
        prev.map((issue) =>
          idSet.has(issue.id) ? { ...issue, status } : issue
        )
      );

      const { error: updateError } = await supabase
        .from("issues")
        .update({ status })
        .in("id", ids);

      if (updateError) {
        setError(updateError.message);
        const { data } = await supabase
          .from("issues")
          .select("*")
          .order("created_at", { ascending: false });
        if (data) setIssues(data.map(mapDbRowToIssue));
      }
    },
    [supabase]
  );

  return (
    <IssuesContext.Provider
      value={{
        issues,
        loading,
        error,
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
