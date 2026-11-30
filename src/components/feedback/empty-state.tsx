import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  compact?: boolean;
  tone?: "default" | "error";
  className?: string;
};

/**
 * Reusable empty / gated / error state on shadcn `Empty`. A dashed, framed
 * panel with a gold diamond glyph, so it reads as "nothing here yet" rather
 * than floating between page rules.
 */
export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  compact = false,
  tone = "default",
  className,
}: EmptyStateProps) => {
  const isError = tone === "error";

  return (
    <Empty
      role={isError ? "alert" : undefined}
      className={cn(
        "gap-5 rounded-sm border px-6 py-10 md:p-10",
        isError ? "border-destructive/50" : "border-border",
        compact ? "min-h-48" : "min-h-64",
        className,
      )}
    >
      <EmptyHeader className="max-w-md">
        {Icon && (
          <EmptyMedia
            aria-hidden="true"
            className={cn(
              "mb-2 size-10 rotate-45 border",
              isError
                ? "border-destructive/50 text-destructive"
                : "border-gold/60 text-primary",
            )}
          >
            <Icon className="size-4 -rotate-45" />
          </EmptyMedia>
        )}
        <EmptyTitle
          className={isError ? "text-destructive" : "text-foreground"}
        >
          <h2>{title}</h2>
        </EmptyTitle>
        <EmptyDescription className="leading-6">{description}</EmptyDescription>
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
};
