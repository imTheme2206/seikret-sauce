import { Spinner } from "@/components/ui/spinner";
import { Typography } from "@/components/ui/typography";
import { AlertTriangle, type LucideIcon } from "lucide-react";

/** Full-height spinner for a screen that cannot render until its record arrives. */
export const ScreenLoader = () => {
  return (
    <div className="grid h-full place-items-center" aria-busy="true">
      <Spinner className="size-7 text-primary" aria-label="Loading" />
    </div>
  );
};

/** Full-height failure state for a screen whose record could not be loaded. */
export const ScreenError = ({
  icon: Icon = AlertTriangle,
  title,
  body,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  body?: string;
  action?: React.ReactNode;
}) => {
  return (
    <div className="grid h-full place-items-center p-6 text-center">
      <div>
        <Icon className="mx-auto mb-4 size-7 text-destructive" />
        <Typography as="h1" className="text-2xl">
          {title}
        </Typography>
        {body && (
          <Typography className="mt-2 text-sm text-muted-foreground">
            {body}
          </Typography>
        )}
        {action && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
};
