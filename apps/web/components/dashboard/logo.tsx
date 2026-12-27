import { cn } from "@/lib/utils";

/**
 * CreatorPulse AI Brand Emblem:
 * Crisp Swiss-editorial radial pulse starburst in Royal Cobalt (#1E37CC) & Periwinkle (#5E7BFF).
 * Designed to scale cleanly from 20px favicons to monumental footer marks on light or dark surfaces.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="CreatorPulse AI Logo"
      className={cn("w-full h-full", className)}
    >
      {/* 4 Primary Cardinal Pulse Rays (Royal Cobalt) */}
      <rect x="28.5" y="4" width="7" height="19" rx="3.5" fill="#1E37CC" />
      <rect x="28.5" y="41" width="7" height="19" rx="3.5" fill="#1E37CC" />
      <rect x="4" y="28.5" width="19" height="7" rx="3.5" fill="#1E37CC" />
      <rect x="41" y="28.5" width="19" height="7" rx="3.5" fill="#1E37CC" />

      {/* 4 Secondary Diagonal Signal Rays (Kinetic Offset + Soft Cobalt) */}
      <rect
        x="29"
        y="7.5"
        width="6"
        height="15.5"
        rx="3"
        fill="#4E6BFF"
        transform="rotate(45 32 32)"
      />
      <rect
        x="29"
        y="41"
        width="6"
        height="15.5"
        rx="3"
        fill="#4E6BFF"
        transform="rotate(45 32 32)"
      />
      <rect
        x="7.5"
        y="29"
        width="15.5"
        height="6"
        rx="3"
        fill="#4E6BFF"
        transform="rotate(45 32 32)"
      />
      <rect
        x="41"
        y="29"
        width="15.5"
        height="6"
        rx="3"
        fill="#4E6BFF"
        transform="rotate(45 32 32)"
      />

      {/* Precision Center Pulse Core */}
      <circle cx="32" cy="32" r="5.5" fill="#1E37CC" />
    </svg>
  );
}
