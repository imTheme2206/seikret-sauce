import { cn } from "@/lib/utils";

type BrandMarkProps = {
  className?: string;
};

/**
 * The Seikret Sauce crest — a brass diamond frame holding a drop of the secret
 * sauce. Same drawing as `src/favicon.svg`, but painted with theme tokens so
 * it sits correctly on the light and dark headers.
 */
export const BrandMark = ({ className }: BrandMarkProps) => (
  <svg
    viewBox="0 0 64 64"
    aria-hidden="true"
    className={cn("size-8 shrink-0", className)}
  >
    <rect width="64" height="64" rx="14" fill="var(--background)" />
    <rect
      x="13"
      y="13"
      width="38"
      height="38"
      rx="2"
      transform="rotate(45 32 32)"
      fill="var(--card)"
      stroke="var(--gold)"
      strokeWidth="4"
    />
    <path
      d="M32 14C32 14 43 27 43 36A11 11 0 0 1 21 36C21 27 32 14 32 14Z"
      fill="var(--primary)"
    />
    <path
      d="M26.5 36.5A6 6 0 0 0 31 42"
      fill="none"
      stroke="hsl(40 70% 88%)"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  </svg>
);
