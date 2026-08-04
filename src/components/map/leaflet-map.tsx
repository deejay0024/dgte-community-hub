"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CommunityIssue, IssueCategory } from "@/types/issue";
import { CATEGORY_CONFIG } from "./category-config";

interface LeafletMapProps {
  issues: CommunityIssue[];
  selectedIssueId: string | null;
  onSelectIssue: (issue: CommunityIssue) => void;
  center?: [number, number];
  zoom?: number;
}

export default function LeafletMap({
  issues,
  selectedIssueId,
  onSelectIssue,
  center = [9.3068, 123.3054], // Dumaguete City Center
  zoom = 14,
}: LeafletMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [id: string]: L.Marker }>({});

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: center,
        zoom: zoom,
        zoomControl: false,
      });

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
          subdomains: "abcd",
          maxZoom: 19,
        }
      ).addTo(map);

      L.control.zoom({ position: "topright" }).addTo(map);
      mapInstanceRef.current = map;
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Smoothly fly to selected issue on map whenever selectedIssueId changes
  const lastPannedIdRef = useRef<string | null>(null);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedIssueId) return;

    if (lastPannedIdRef.current === selectedIssueId) return;
    lastPannedIdRef.current = selectedIssueId;

    const selectedIssue = issues.find((i) => i.id === selectedIssueId);
    if (selectedIssue && typeof selectedIssue.lat === "number" && typeof selectedIssue.lng === "number") {
      map.flyTo([selectedIssue.lat, selectedIssue.lng], 16, {
        duration: 1.2,
        easeLinearity: 0.25,
      });
    }
  }, [selectedIssueId, issues]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear old markers
    Object.values(markersRef.current).forEach((marker) => marker.remove());
    markersRef.current = {};

    // Add new markers
    issues.forEach((issue) => {
      const config = CATEGORY_CONFIG[issue.category] || CATEGORY_CONFIG.infrastructure;

      const isSelected = issue.id === selectedIssueId;
      const size = isSelected ? 40 : 32;

      const customIcon = L.divIcon({
        className: "custom-leaflet-marker",
        html: `
          <div style="
            width: ${size}px;
            height: ${size}px;
            background-color: ${config.color};
            border: 2.5px solid ${isSelected ? "#ffffff" : "#ffffff"};
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            box-shadow: 0 4px 10px rgba(0,0,0,0.25);
            transition: all 0.2s ease;
            position: relative;
            transform: translate(-50%, -50%);
          ">
            <div style="display: flex; align-items: center; justify-content: center;">
              ${config.svgIconString}
            </div>
            ${
              isSelected
                ? `<div style="
                    position: absolute;
                    inset: -5px;
                    border: 2px solid ${config.color};
                    border-radius: 50%;
                    animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;
                    opacity: 0.75;
                  "></div>`
                : ""
            }
          </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });

      const marker = L.marker([issue.lat, issue.lng], { icon: customIcon })
        .addTo(map)
        .on("click", () => {
          onSelectIssue(issue);
        });

      marker.bindTooltip(
        `<div style="font-family: var(--font-sans); font-size: 12px; font-weight: 600; padding: 2px 4px;">
          <strong>${issue.title}</strong>
          <div style="color: #64748b; font-size: 11px; font-weight: 400;">${issue.barangay}</div>
        </div>`,
        { direction: "top", offset: [0, -15] }
      );

      markersRef.current[issue.id] = marker;
    });
  }, [issues, selectedIssueId, onSelectIssue]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
    </div>
  );
}
