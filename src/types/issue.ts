export type IssueCategory =
  | "infrastructure"
  | "safety"
  | "sanitation"
  | "utilities"
  | "traffic";

export type IssueStatus = "open" | "in_progress" | "resolved";

export interface CommunityIssue {
  id: string;
  title: string;
  category: IssueCategory;
  status: IssueStatus;
  barangay: string;
  address: string;
  lat: number;
  lng: number;
  upvotes: number;
  confirmations: number;
  reportedAt: string;
  reporterName: string;
  reporterId?: string | null;
  isAnonymous: boolean;
  description: string;
  imageUrl?: string;
  updatesCount: number;
}
