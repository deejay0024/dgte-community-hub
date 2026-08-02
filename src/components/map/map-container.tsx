"use client";

import dynamic from "next/dynamic";
import { CommunityIssue } from "@/types/issue";

interface MapContainerProps {
  issues: CommunityIssue[];
  selectedIssueId: string | null;
  onSelectIssue: (issue: CommunityIssue) => void;
}

const LeafletMapDynamic = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-slate-100 dark:bg-slate-900">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0a4a2e] border-t-transparent" />
        <p className="font-serif text-sm font-medium text-slate-600 dark:text-slate-400">
          Loading Dumaguete Map...
        </p>
      </div>
    </div>
  ),
});

export function MapContainer(props: MapContainerProps) {
  return <LeafletMapDynamic {...props} />;
}
