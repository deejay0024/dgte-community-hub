"use client";

import { ReactNode } from "react";
import { UserProvider } from "@/lib/user-context";
import { IssuesProvider } from "@/lib/issues-context";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <UserProvider>
      <IssuesProvider>{children}</IssuesProvider>
    </UserProvider>
  );
}
