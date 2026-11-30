import { cn } from "@/lib/utils";

type IconTileProps = React.PropsWithChildren<{
  /** `sm` for dense grids and card headers, `md` for equipment rows. */
  size?: "sm" | "md";
  className?: string;
}>;

const SIZES = {
  sm: "size-8",
  md: "size-10",
} as const;

/**
 * The bordered, faintly gold square that frames an equipment glyph — gear
 * position, weapon kind or talisman — everywhere a piece is named.
 */
export const IconTile = ({
  size = "md",
  className,
  children,
}: IconTileProps) => (
  <span
    aria-hidden="true"
    className={cn(
      "grid shrink-0 place-items-center rounded-sm border border-primary/25 bg-primary/[.08]",
      SIZES[size],
      className,
    )}
  >
    {children}
  </span>
);
