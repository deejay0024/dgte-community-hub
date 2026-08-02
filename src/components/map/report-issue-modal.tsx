"use client";

import { useState, useRef, useEffect } from "react";
import {
  X,
  Building2,
  AlertTriangle,
  Trash2,
  Droplets,
  Car,
  Camera,
  Navigation,
  MapPin,
  Loader2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { LocationPickerContainer } from "./location-picker-container";
import { BARANGAYS_LIST } from "@/lib/mock-data";
import { CommunityIssue, IssueCategory } from "@/types/issue";

interface ReportIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitReport: (newReport: Partial<CommunityIssue>) => void;
}

const CATEGORY_SELECT_OPTIONS = [
  {
    value: "infrastructure",
    label: "Infrastructure",
    icon: <Building2 className="h-3.5 w-3.5 text-blue-600" />,
  },
  {
    value: "safety",
    label: "Public Safety",
    icon: <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />,
  },
  {
    value: "sanitation",
    label: "Sanitation",
    icon: <Trash2 className="h-3.5 w-3.5 text-emerald-600" />,
  },
  {
    value: "utilities",
    label: "Utilities",
    icon: <Droplets className="h-3.5 w-3.5 text-orange-600" />,
  },
  {
    value: "traffic",
    label: "Traffic",
    icon: <Car className="h-3.5 w-3.5 text-purple-600" />,
  },
];

const BARANGAY_COORDINATES: Record<string, { lat: number; lng: number }> = {
  "Barangay 1": { lat: 9.309, lng: 123.308 },
  "Barangay 2": { lat: 9.3075, lng: 123.3065 },
  "Barangay 3": { lat: 9.305, lng: 123.307 },
  "Barangay 4": { lat: 9.308, lng: 123.305 },
  Bantayan: { lat: 9.324, lng: 123.308 },
  Bagacad: { lat: 9.298, lng: 123.295 },
  Calindagan: { lat: 9.294, lng: 123.301 },
  Camanjac: { lat: 9.321, lng: 123.284 },
  "Candau-ay": { lat: 9.315, lng: 123.275 },
  Daro: { lat: 9.314, lng: 123.298 },
  Junob: { lat: 9.297, lng: 123.282 },
  Looc: { lat: 9.312, lng: 123.311 },
  Mangnao: { lat: 9.285, lng: 123.297 },
  Motong: { lat: 9.328, lng: 123.291 },
  Piapi: { lat: 9.318, lng: 123.309 },
  Pulantubig: { lat: 9.326, lng: 123.3 },
  "Tabuc-tubig": { lat: 9.291, lng: 123.304 },
  Taclobo: { lat: 9.303, lng: 123.293 },
};

export function ReportIssueModal({
  isOpen,
  onClose,
  onSubmitReport,
}: ReportIssueModalProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<IssueCategory>("infrastructure");
  const [barangay, setBarangay] = useState("Piapi");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Exact map pin coordinates
  const [lat, setLat] = useState<number>(9.318);
  const [lng, setLng] = useState<number>(123.309);
  const [isLocating, setIsLocating] = useState(false);
  const [locationStatus, setLocationStatus] = useState<string | null>(
    "Centered on Piapi"
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Keyboard shortcut listener (Escape to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleBarangayChange = (selected: string) => {
    setBarangay(selected);
    const defaultCoords = BARANGAY_COORDINATES[selected];
    if (defaultCoords) {
      setLat(defaultCoords.lat);
      setLng(defaultCoords.lng);
      setLocationStatus(`Pin moved to ${selected}`);
    }
  };

  const handleGetGPSLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("GPS not supported by browser");
      return;
    }

    setIsLocating(true);
    setLocationStatus("Detecting GPS position...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude);
        setLng(position.coords.longitude);
        setIsLocating(false);
        setLocationStatus("Pin placed at GPS location ✓");
      },
      () => {
        setIsLocating(false);
        setLocationStatus("Could not fetch GPS. Click map to set pin.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleFileSelect = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingPhoto(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemovePhoto = () => {
    setPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      onSubmitReport({
        title,
        category,
        barangay,
        address: address || `${barangay}, Dumaguete City`,
        description,
        isAnonymous,
        imageUrl: photoPreview || undefined,
        lat: Number(lat),
        lng: Number(lng),
        status: "open",
        upvotes: 1,
        confirmations: 1,
        reportedAt: "Just now",
        reporterName: isAnonymous ? "Anonymous Resident" : "Current User",
        updatesCount: 0,
      });

      setIsSubmitting(false);
      setPhotoPreview(null);
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-hidden rounded-2xl border bg-background shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b px-6 py-4 bg-muted/20">
          <div>
            <h2 className="font-serif text-xl font-bold tracking-tight text-foreground">
              Report a Civic Concern
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Pin exact location on the left map and describe the issue on the right.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title="Close modal (Esc)"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Split Body Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-y-auto md:overflow-hidden">
          {/* Left Column: Interactive Location Map Picker */}
          <div className="md:col-span-5 border-b md:border-b-0 md:border-r bg-muted/10 p-5 flex flex-col space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#0a4a2e] dark:text-emerald-400" />
                Select Pin Location
              </Label>

              <button
                type="button"
                onClick={handleGetGPSLocation}
                disabled={isLocating}
                className="flex items-center gap-1.5 rounded-md bg-[#0a4a2e]/10 px-2.5 py-1 text-xs font-semibold text-[#0a4a2e] hover:bg-[#0a4a2e]/20 dark:bg-emerald-950/40 dark:text-emerald-400 transition-colors disabled:opacity-50"
              >
                <Navigation className={`h-3 w-3 ${isLocating ? "animate-spin" : ""}`} />
                <span>{isLocating ? "Detecting..." : "Use My GPS"}</span>
              </button>
            </div>

            {/* Styled Status Pill Badge */}
            {locationStatus && (
              <div className="flex items-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-2.5 py-0.5 text-[11px] font-semibold text-[#0a4a2e] dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse" />
                  {locationStatus}
                </span>
              </div>
            )}

            {/* Map Canvas */}
            <div className="flex-1 w-full min-h-[300px] md:min-h-[400px]">
              <LocationPickerContainer
                lat={lat}
                lng={lng}
                onLocationChange={(newLat, newLng) => {
                  setLat(newLat);
                  setLng(newLng);
                  setLocationStatus("Location pin updated ✓");
                }}
              />
            </div>
          </div>

          {/* Right Column: Report Form Fields */}
          <div className="md:col-span-7 p-6 overflow-y-auto space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Issue Title *
                </Label>
                <Input
                  autoFocus
                  required
                  placeholder="e.g. Uncollected Garbage / Broken Streetlight"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-10 text-sm"
                />
              </div>

              {/* Category & Barangay */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Category
                  </Label>
                  <Select
                    options={CATEGORY_SELECT_OPTIONS}
                    value={category}
                    onChange={(val) => setCategory(val as IssueCategory)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Barangay
                  </Label>
                  <Select
                    options={BARANGAYS_LIST.filter((b) => b !== "All Barangays")}
                    value={barangay}
                    onChange={handleBarangayChange}
                  />
                </div>
              </div>

              {/* Street Address / Landmark */}
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Street / Landmark
                </Label>
                <Input
                  placeholder="e.g. Near SU Main Library / Silliman Ave"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="h-10 text-sm"
                />
              </div>

              {/* Photo Attachment Field with Drag & Drop */}
              <div className="space-y-1.5">
                <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Attach Photo (Optional)
                </Label>

                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />

                {photoPreview ? (
                  <div className="relative h-28 w-full overflow-hidden rounded-xl border bg-muted group">
                    <img
                      src={photoPreview}
                      alt="Report attachment preview"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="rounded-full bg-rose-600 p-2 text-white shadow-lg hover:bg-rose-700 transition-colors"
                        title="Remove photo"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`flex items-center gap-3 rounded-xl border-2 border-dashed p-3 transition-all cursor-pointer ${
                      isDraggingPhoto
                        ? "border-[#0a4a2e] bg-emerald-50/50 dark:bg-emerald-950/20"
                        : "border-input bg-muted/20 hover:bg-muted/40 hover:border-slate-400"
                    }`}
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-background border shadow-2xs text-muted-foreground shrink-0">
                      <Camera className="h-4 w-4 text-[#0a4a2e] dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-foreground">
                        Click or drag to attach photo
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        PNG, JPG or WEBP up to 10MB
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Description & Character Counter */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Description *
                  </Label>
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {description.length} / 500
                  </span>
                </div>
                <textarea
                  required
                  maxLength={500}
                  rows={3}
                  placeholder="Describe the issue, hazards, or details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-input bg-background p-3 text-sm transition-colors outline-none focus:border-[#0a4a2e] focus:ring-1 focus:ring-[#0a4a2e]/20 dark:focus:border-emerald-500 dark:focus:ring-emerald-500/20"
                />
              </div>

              {/* Options */}
              <div className="flex items-center justify-between rounded-lg border bg-muted/20 p-3">
                <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="rounded border-input text-[#0a4a2e] focus:ring-[#0a4a2e]"
                  />
                  Submit anonymously
                </label>
                <span className="text-[11px] text-muted-foreground">
                  Protects reporter identity
                </span>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="text-xs font-semibold"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#0a4a2e] text-white uppercase tracking-wider text-xs font-bold hover:bg-[#083d26] dark:bg-emerald-600 dark:hover:bg-emerald-700 min-w-[130px]"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Submitting...
                    </span>
                  ) : (
                    "Submit Report"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
