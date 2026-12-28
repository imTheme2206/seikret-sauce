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

/*
 * Below `md` each row becomes a grid: skill (with what it adds) and the two
 * deltas, then the uptime slider on its own line. Changing `display` can drop
 * table semantics, so the roles are spelled out.
 */
const ROW =
  "grid grid-cols-[minmax(0,1fr)_3.5rem_4.5rem] items-start md:table-row";
const WIDE_ONLY = "hidden md:table-cell";
const DELTA = "text-right tabular-nums";

/** Each modelled skill: its uptime, what it adds, and its leave-one-out deltas. */
export const SkillUptimeTable = ({
  rows,
  uptimes,
  onUptime,
}: SkillUptimeTableProps) => (
  <Table role="table" className="block md:table">
    <TableHeader role="rowgroup" className="block md:table-header-group">
      <TableRow role="row" className={ROW}>
        <TableHead role="columnheader">Skill</TableHead>
        <TableHead role="columnheader" className={WIDE_ONLY}>
          Uptime
        </TableHead>
        <TableHead role="columnheader" className={WIDE_ONLY}>
          Adds
        </TableHead>
        <TableHead role="columnheader" className="text-right">
          Raw
        </TableHead>
        <TableHead role="columnheader" className="text-right">
          Element
        </TableHead>
      </TableRow>
    </TableHeader>
    <TableBody role="rowgroup" className="block md:table-row-group">
      {rows.map((row) => {
        const adds = efrBonusLines(row.applied).join(", ") || "-";
        return (
          <TableRow key={row.skill} role="row" className={ROW}>
            <TableCell role="cell" className="font-medium whitespace-normal">
              {row.skill} {row.level}
              {row.approximate && (
                <Badge variant="outline" className="ml-2">
                  approx.
                </Badge>
              )}
              <span className="block text-xs font-normal text-muted-foreground md:hidden">
                {adds}
              </span>
            </TableCell>
            <TableCell
              role="cell"
              className="order-last col-span-full md:order-none"
            >
              <SkillUptimeCell
                row={row}
                uptimes={uptimes}
                onUptime={onUptime}
              />
            </TableCell>
            <TableCell
              role="cell"
              className="hidden text-xs whitespace-normal text-muted-foreground md:table-cell"
            >
              {adds}
            </TableCell>
            <TableCell role="cell" className={DELTA}>
              {formatEfrDelta(row.rawDelta)}
            </TableCell>
            <TableCell role="cell" className={DELTA}>
              {formatEfrDelta(row.elementDelta)}
            </TableCell>
          </TableRow>
        );
      })}
    </TableBody>
  </Table>
);
