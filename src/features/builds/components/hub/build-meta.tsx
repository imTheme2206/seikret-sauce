import { Typography } from "@/components/ui/typography";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, ChevronRight, Clock3, Link2 } from "lucide-react";
import { formatBuildDate } from "../../lib/utils";
import { BuildStatusTag } from "./build-status-tag";

type BuildStatusTagsProps = {
  isShared: boolean;
  isStale: boolean;
};

/** "Shared" and "Old catalog" tags, in the same order on every build surface. */
export const BuildStatusTags = ({ isShared, isStale }: BuildStatusTagsProps) =>
  isShared || isStale ? (
    <div className="flex flex-wrap items-center gap-2">
      {isShared && (
        <BuildStatusTag icon={Link2} label="Shared" tone="primary" />
      )}
      {isStale && (
        <BuildStatusTag
          icon={AlertTriangle}
          label="Old catalog"
          tone="warning"
          title="The catalog changed after this build was saved."
        />
      )}
    </div>
  ) : null;

/** "Revised 3 Nov 2026" in the quiet small-caps meta style. */
export const RevisedAt = ({ updatedAt }: { updatedAt: string }) => (
  <Typography
    as="span"
    className="flex items-center gap-1 text-[11px] uppercase tracking-[.15em] text-muted-foreground"
  >
    <Clock3 className="size-3" aria-hidden="true" />
    Revised {formatBuildDate(updatedAt)}
  </Typography>
);

type InspectLinkProps = {
  buildId: string;
  buildName: string;
};

/** Text link to a build's permalink; nudges right when its card is hovered. */
export const InspectLink = ({ buildId, buildName }: InspectLinkProps) => (
  <Link
    to="/b/$buildId"
    params={{ buildId }}
    aria-label={`Inspect ${buildName}`}
    className="flex items-center gap-1 rounded-sm text-xs font-medium text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
  >
    Inspect
    <ChevronRight
      className="size-4 transition-transform group-hover:translate-x-1"
      aria-hidden="true"
    />
  </Link>
);

/** The build's name as its permalink, tinted on card hover. */
export const BuildNameLink = ({ buildId, buildName }: InspectLinkProps) => (
  <Link
    to="/b/$buildId"
    params={{ buildId }}
    className="break-words text-xl font-semibold tracking-wide outline-none transition-colors group-hover:text-primary focus-visible:text-primary focus-visible:underline"
  >
    {buildName}
  </Link>
);
