import Image from "next/image";
import { MapPin } from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Campanario Branding Panel — auth left side                         */
/*  Belfry photo background with green overlay + branding              */
/* ------------------------------------------------------------------ */
export function AuthPanel() {
  return (
    <div className="relative flex h-full flex-col bg-[#0a4a2e]">
      {/* ===== Background image with green overlay ===== */}
      <div className="absolute inset-0">
        <Image
          src="/images/belfry3.jpg"
          alt="Dumaguete Belfry"
          fill
          className="object-cover"
          priority
        />
        {/* Green tint overlay */}
        <div className="absolute inset-0 bg-[#0a4a2e]/60" />
        {/* Bottom gradient for text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#042e1a]/90 via-[#042e1a]/30 to-transparent" />
      </div>

      {/* ===== Content ===== */}
      <div className="relative z-10 flex flex-1 flex-col justify-between p-8 xl:p-10">
        {/* Top — Logo + Brand name */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 border border-white/20 backdrop-blur-sm">
            <MapPin className="h-5 w-5 text-white" />
          </div>
          <h1 className="font-serif text-2xl font-bold tracking-tight text-white">
            Campanario
          </h1>
        </div>

        {/* Bottom — Heading + Description */}
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-bold leading-snug text-white">
            Empowering the Citizens of
            <br />
            Dumaguete.
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-white/75">
            Campanario is a secure, direct channel to report infrastructure,
            safety, and community concerns directly to local authorities.
          </p>
        </div>
      </div>
    </div>
  );
}
