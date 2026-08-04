export interface UserProfile {
  id: string;
  name: string;
  email: string;
  barangay: string;
  avatarUrl?: string;
  joinedAt: string;
  isAdmin: boolean;
}
