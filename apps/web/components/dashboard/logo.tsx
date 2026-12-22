import { cn } from "@/lib/utils";

/**
 * CreatorPulse AI Brand Emblem:
 * Royal Cobalt (#1E37CC) editorial tile with warm cream (#F3F0E6) "C" arc & luminous pulse wave.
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
      <rect x="4" y="4" width="56" height="56" rx="16" fill="#1E37CC" />
      <path
        d="M42.5 21.5C39.8 18.7 36.1 17 32 17C23.7 17 17 23.7 17 32C17 40.3 23.7 47 32 47C36.4 47 40.3 45.1 43 42.1"
        stroke="#F3F0E6"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M23.5 33H28L31 25.5L35 37.5L38 31H44.5"
        stroke="#93A8FF"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="46.5" cy="31" r="3.2" fill="#F3F0E6" />
    </svg>
  );
}
