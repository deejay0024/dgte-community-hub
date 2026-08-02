"use client";

import dynamic from "next/dynamic";

const DynamicLocationPickerMap = dynamic(
  () =>
    import("./location-picker-map").then((mod) => mod.LocationPickerMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[350px] md:min-h-[480px] w-full items-center justify-center rounded-xl border bg-muted/40 text-xs font-semibold text-muted-foreground animate-pulse">
        Loading location map picker...
      </div>
    ),
  }
);

interface LocationPickerContainerProps {
  lat: number;
  lng: number;
  onLocationChange: (lat: number, lng: number) => void;
}

export function LocationPickerContainer({
  lat,
  lng,
  onLocationChange,
}: LocationPickerContainerProps) {
  return (
    <DynamicLocationPickerMap
      lat={lat}
      lng={lng}
      onLocationChange={onLocationChange}
    />
  );
}
