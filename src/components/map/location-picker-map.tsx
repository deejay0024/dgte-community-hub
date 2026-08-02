"use client";

import { useEffect, useRef } from "react";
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
    <div className="relative h-full min-h-[350px] md:min-h-[480px] w-full overflow-hidden rounded-xl border bg-muted shadow-xs group">
      <div ref={mapRef} className="h-full w-full z-0" />

      {/* Floating Bottom Coordinates Bar */}
      <div className="absolute bottom-3 left-3 right-3 z-10 rounded-xl bg-background/95 p-3 backdrop-blur-md text-xs font-semibold text-foreground border shadow-md flex items-center justify-between transition-all group-hover:bg-background">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <span className="inline-block h-2 w-2 rounded-full bg-[#0a4a2e] animate-pulse" />
          <span>Click or drag pin to set location</span>
        </div>
        <div className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-[#0a4a2e] dark:bg-emerald-950 dark:text-emerald-300">
          {lat.toFixed(4)}, {lng.toFixed(4)}
        </div>
      </div>
    </div>
  );
}
