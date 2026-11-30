import { Badge } from "@/components/ui/badge";
import type { LucideIcon } from "lucide-react";

type BuildStatusTagProps = {
  icon: LucideIcon;
  label: string;
  tone: "warning" | "primary";
  title?: string;
};

/** Small bordered status label for build cards and the permalink header. */
export const BuildStatusTag = ({
  icon: Icon,
  label,
  tone,
  title,
}: BuildStatusTagProps) => (
  <Badge
    variant={tone === "warning" ? "warning" : "status"}
    title={title}
    className="px-2 py-1 text-[11px] font-normal uppercase tracking-widest"
  >
    <Icon aria-hidden="true" />
    {label}
  </Badge>
);
