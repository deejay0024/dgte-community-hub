"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { UserProfile } from "@/types/user";

interface UserContextValue {
  user: UserProfile | null;
  isLoggedIn: boolean;
  loading: boolean;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextValue | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  // Fetch user profile from the profiles table
  const fetchProfile = useCallback(
    async (userId: string) => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error || !data) {
        setUser(null);
        return;
      }

      setUser({
        id: data.id,
        name: data.full_name || "",
        email: data.email || "",
        barangay: data.barangay || "Piapi",
        avatarUrl: data.avatar_url || undefined,
        joinedAt: new Date(data.created_at).toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        }),
        isAdmin: data.is_admin || false,
      });
    },
    [supabase]
  );

  // Initial session check + auth state listener
  useEffect(() => {
    const initializeAuth = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (authUser) {
        await fetchProfile(authUser.id);
      }
      setLoading(false);
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        await fetchProfile(session.user.id);
      } else if (event === "SIGNED_OUT") {
        setUser(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase, fetchProfile]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    router.push("/login");
  }, [supabase, router]);

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      if (!user) return;

      const dbUpdates: Record<string, unknown> = {};
      if (updates.name !== undefined) dbUpdates.full_name = updates.name;
      if (updates.email !== undefined) dbUpdates.email = updates.email;
      if (updates.barangay !== undefined) dbUpdates.barangay = updates.barangay;
      if (updates.avatarUrl !== undefined)
        dbUpdates.avatar_url = updates.avatarUrl;

      const { error } = await supabase
        .from("profiles")
        .update(dbUpdates)
        .eq("id", user.id);

      if (!error) {
        setUser((prev) => (prev ? { ...prev, ...updates } : null));
      }
    },
    [supabase, user]
  );

  const refreshUser = useCallback(async () => {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser();
    if (authUser) {
      await fetchProfile(authUser.id);
    }
  }, [supabase, fetchProfile]);

  return (
    <UserContext.Provider
      value={{
        user,
        isLoggedIn: user !== null,
        loading,
        logout,
        updateProfile,
        refreshUser,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (ctx === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return ctx;
}
