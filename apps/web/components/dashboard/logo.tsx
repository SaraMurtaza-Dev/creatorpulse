import { cn } from "@/lib/utils";

/**
 * CreatorPulse AI Brand Emblem:
 * Minimalist editorial "C" arc paired with an organic pulse wave & dusty-rose signal node.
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
      {/* Rounded editorial square tile */}
      <rect x="4" y="4" width="56" height="56" rx="16" fill="#1C1917" />

      {/* Minimalist open "C" creator arc */}
      <path
        d="M42.5 21.5C39.8 18.7 36.1 17 32 17C23.7 17 17 23.7 17 32C17 40.3 23.7 47 32 47C36.4 47 40.3 45.1 43 42.1"
        stroke="#FAF9F7"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Clean Pulse wave rising inside */}
      <path
        d="M23.5 33H28L31 25.5L35 37.5L38 31H44.5"
        stroke="#D19A9A"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Signature warm blush AI spark dot */}
      <circle cx="46.5" cy="31" r="3.2" fill="#E6B8B8" />
    </svg>
  );
}
