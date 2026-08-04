"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Expand, X, Minimize2 } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface LocationPickerMapProps {
  lat: number;
  lng: number;
  onLocationChange: (lat: number, lng: number) => void;
}

export function LocationPickerMap({
  lat,
  lng,
  onLocationChange,
}: LocationPickerMapProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  // Close expanded map on Escape (capture phase to prevent parent modal from closing)
  useEffect(() => {
    if (!isExpanded) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        setIsExpanded(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [isExpanded]);

  // Lock body scroll when expanded
  useEffect(() => {
    if (isExpanded) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isExpanded]);

  // Invalidate map size when expand state changes so tiles render correctly
  useEffect(() => {
    if (mapInstanceRef.current) {
      const timeout = setTimeout(() => {
        mapInstanceRef.current?.invalidateSize();
        if (markerRef.current) {
          mapInstanceRef.current?.panTo(markerRef.current.getLatLng());
        }
      }, 150);
      return () => clearTimeout(timeout);
    }
  }, [isExpanded]);

  const toggleExpanded = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapRef.current, {
        center: [lat, lng],
        zoom: 15,
        zoomControl: false,
        attributionControl: false,
      });

      // Add zoom control at top right to avoid left-side clutter
      L.control.zoom({ position: "topright" }).addTo(map);

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
          maxZoom: 19,
        }
      ).addTo(map);

      // Custom Pin Icon with Pulsing Effect
      const pinIcon = L.divIcon({
        className: "custom-picker-pin-wrapper",
        html: `
          <div style="position: relative; width: 36px; height: 36px;">
            <div style="
              position: absolute;
              inset: -4px;
              background-color: rgba(10, 74, 46, 0.3);
              border-radius: 50%;
              animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
            "></div>
            <div style="
              position: relative;
              width: 36px;
              height: 36px;
              background-color: #0a4a2e;
              border: 3px solid #ffffff;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              box-shadow: 0 4px 14px rgba(0,0,0,0.4);
              cursor: grab;
            ">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            </div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const marker = L.marker([lat, lng], {
        icon: pinIcon,
        draggable: true,
      }).addTo(map);

      // On marker drag
      marker.on("dragend", () => {
        const position = marker.getLatLng();
        onLocationChange(position.lat, position.lng);
      });

      // On map click
      map.on("click", (e: L.LeafletMouseEvent) => {
        marker.setLatLng(e.latlng);
        onLocationChange(e.latlng.lat, e.latlng.lng);
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update marker & view when lat/lng props change externally
  useEffect(() => {
    if (mapInstanceRef.current && markerRef.current) {
      const currentPos = markerRef.current.getLatLng();
      if (currentPos.lat !== lat || currentPos.lng !== lng) {
        markerRef.current.setLatLng([lat, lng]);
        mapInstanceRef.current.panTo([lat, lng]);
      }
    }
  }, [lat, lng]);

  return (
    <>
      {/* Backdrop overlay when expanded */}
      {isExpanded && (
        <div
          className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={toggleExpanded}
        />
      )}

      {/* Fullscreen header bar when expanded */}
      {isExpanded && (
        <div className="fixed top-0 left-0 right-0 z-[102] flex items-center justify-between bg-background/95 backdrop-blur-md border-b px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-[#0a4a2e] animate-pulse" />
            <span className="text-sm font-semibold text-foreground">
              Pin Location — Enlarged View
            </span>
          </div>
          <button
            type="button"
            onClick={toggleExpanded}
            className="flex items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground shadow-xs transition-all hover:bg-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
            Close
          </button>
        </div>
      )}

      {/* Map container — same DOM position always, just styled differently */}
      <div
        className={
          isExpanded
            ? "fixed inset-0 z-[101] pt-[52px] animate-in fade-in zoom-in-95 duration-200"
            : "relative h-full min-h-[350px] md:min-h-[480px] w-full overflow-hidden rounded-xl border bg-muted shadow-xs group"
        }
      >
        <div ref={mapRef} className="h-full w-full z-0" />

        {/* Expand / Collapse Button */}
        <button
          type="button"
          onClick={toggleExpanded}
          title={isExpanded ? "Minimize map" : "Enlarge map"}
          className="absolute top-3 left-3 z-20 flex h-8 w-8 items-center justify-center rounded-lg border bg-background/95 text-muted-foreground shadow-md backdrop-blur-md transition-all hover:bg-background hover:text-foreground hover:shadow-lg"
        >
          {isExpanded ? (
            <Minimize2 className="h-4 w-4" />
          ) : (
            <Expand className="h-4 w-4" />
          )}
        </button>

        {/* Floating Bottom Hint Pill */}
        <div className={`absolute left-1/2 -translate-x-1/2 z-10 rounded-full bg-[#0a4a2e]/90 dark:bg-emerald-900/90 backdrop-blur-md shadow-lg transition-all duration-300 group-hover:opacity-70 hover:!opacity-100 ${
          isExpanded ? "bottom-3 px-4 py-2" : "bottom-2 px-3 py-1.5"
        }`}>
          <div className={`flex items-center justify-center gap-1.5 text-white/90 font-medium tracking-wide whitespace-nowrap ${
            isExpanded ? "text-[11px]" : "text-[10px]"
          }`}>
            <svg xmlns="http://www.w3.org/2000/svg" width={isExpanded ? "12" : "10"} height={isExpanded ? "12" : "10"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 opacity-70"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
            <span>Click or drag pin to set location</span>
          </div>
        </div>
      </div>
    </>
  );
}
