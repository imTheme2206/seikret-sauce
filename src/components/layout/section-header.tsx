import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

type SectionHeaderProps = {
  /** Heading id, for the section's `aria-labelledby`. */
  id?: string;
  icon?: LucideIcon;
  /** Small accented line above the title. */
  eyebrow?: string;
  title: React.ReactNode;
  description?: string;
  /** Quiet right-aligned status, e.g. "3 of 50 used". */
  meta?: React.ReactNode;
  /** Right-aligned call to action; sits after `meta`. */
  action?: React.ReactNode;
  /** Extra content under the title block, e.g. an inline error. */
  children?: React.ReactNode;
  size?: "md" | "lg";
  className?: string;
};

/**
 * Heading for a section inside a page — one step below `PageHeader`, with the
 * same eyebrow → display title rhythm and a rule underneath.
 */
export const SectionHeader = ({
  id,
  icon: Icon,
  eyebrow,
  title,
  description,
  meta,
  action,
  children,
  size = "md",
  className,
}: SectionHeaderProps) => (
  <div
    className={cn(
      "mb-4 flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-end",
      className,
    )}
  >
    <div className="min-w-0">
      {eyebrow && (
        <Typography
          as="div"
          className="mb-1 flex items-center gap-2 text-xs font-medium text-primary"
        >
          {Icon && <Icon className="size-3.5" aria-hidden="true" />}
          {eyebrow}
        </Typography>
      )}
      <Typography
        id={id}
        as="h2"
        className={cn(
          "font-display font-semibold tracking-wide",
          size === "lg" ? "text-2xl md:text-3xl" : "text-xl",
        )}
      >
        {title}
      </Typography>
      {description && (
        <Typography className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {description}
        </Typography>
      )}
      {children}
    </div>
    {(meta || action) && (
      <div className="flex shrink-0 items-center gap-4">
        {meta && (
          <Typography
            as="span"
            aria-live="polite"
            className="text-xs tabular-nums text-muted-foreground"
          >
            {meta}
          </Typography>
        )}
        {action}
      </div>
    )}
  </div>
);
