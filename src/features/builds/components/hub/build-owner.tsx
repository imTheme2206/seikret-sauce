import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Typography } from "@/components/ui/typography";
import { UserRound } from "lucide-react";
import type { BuildSummary } from "../../types";

type BuildOwnerProps = {
  owner: NonNullable<BuildSummary["owner"]>;
};

/** Avatar and display name of the hunter who shared a build. */
export const BuildOwner = ({ owner }: BuildOwnerProps) => (
  <div className="flex items-center gap-2">
    <Avatar size="sm" className="border border-border">
      <AvatarImage src={owner.avatarUrl ?? undefined} alt="" />
      <AvatarFallback>
        <UserRound className="size-3" aria-hidden="true" />
      </AvatarFallback>
    </Avatar>
    <Typography as="span" className="text-xs font-medium text-muted-foreground">
      {owner.displayName ?? "Unknown hunter"}
    </Typography>
  </div>
);
