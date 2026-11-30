import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import { CircleAlert } from "lucide-react";

type FormAlertProps = React.PropsWithChildren<{ className?: string }>;

/** A form-level failure (save rejected, request failed) that keeps the hunter's input. */
export const FormAlert = ({ className, children }: FormAlertProps) => (
  <Typography
    role="alert"
    className={cn(
      "flex items-start gap-2 rounded-sm border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-foreground",
      className,
    )}
  >
    <CircleAlert
      className="mt-px size-3.5 shrink-0 text-destructive"
      aria-hidden="true"
    />
    {children}
  </Typography>
);
