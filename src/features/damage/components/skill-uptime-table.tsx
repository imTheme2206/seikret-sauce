import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { SkillRow } from "@/features/damage";
import { formatEfrDelta } from "../lib/efr-format";
import { efrBonusLines } from "../lib/efr-view";
import { SkillUptimeCell } from "./skill-uptime-cell";

type SkillUptimeTableProps = {
  rows: SkillRow[];
  uptimes: Record<string, number>;
  onUptime: (key: string, uptime: number) => void;
};

/** Each modelled skill: its uptime, what it adds, and its leave-one-out deltas. */
export const SkillUptimeTable = ({
  rows,
  uptimes,
  onUptime,
}: SkillUptimeTableProps) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Skill</TableHead>
        <TableHead>Uptime</TableHead>
        <TableHead>Adds</TableHead>
        <TableHead className="text-right">Raw</TableHead>
        <TableHead className="text-right">Element</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {rows.map((row) => (
        <TableRow key={row.skill}>
          <TableCell className="font-medium">
            {row.skill} {row.level}
            {row.approximate && (
              <Badge variant="outline" className="ml-2">
                approx.
              </Badge>
            )}
          </TableCell>
          <TableCell>
            <SkillUptimeCell row={row} uptimes={uptimes} onUptime={onUptime} />
          </TableCell>
          <TableCell className="text-xs text-muted-foreground">
            {efrBonusLines(row.applied).join(", ") || "-"}
          </TableCell>
          <TableCell className="text-right tabular-nums">
            {formatEfrDelta(row.rawDelta)}
          </TableCell>
          <TableCell className="text-right tabular-nums">
            {formatEfrDelta(row.elementDelta)}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);
