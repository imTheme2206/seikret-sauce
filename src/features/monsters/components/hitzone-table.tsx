import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Typography } from "@/components/ui/typography";
import { ELEMENTS } from "@/lib/game/mh-wilds";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp } from "lucide-react";
import { useMemo, useState } from "react";
import {
  DAMAGE_TYPES,
  formatHitzone,
  isWeakPoint,
  partLabels,
  sortPartsBy,
  WEAK_POINT_THRESHOLD,
  type DamageTypeConfig,
  type PartSortKey,
  type SortDirection,
} from "../lib/hitzone";
import type { MonsterPart } from "../types";
import { DamageTypeIcon } from "./monster-type-icon";

/** Phones can't fit nine values, so they show one group of columns at a time. */
type PhoneView = "physical" | "element";

const inView = (group: DamageTypeConfig["group"], view: PhoneView): boolean =>
  (group === "element") === (view === "element");

type Sort = { key: PartSortKey; direction: SortDirection };

/** Names read A to Z first; numbers highest first. */
const firstDirection = (key: PartSortKey): SortDirection =>
  key === "part" ? "ascending" : "descending";

const sortedBy = (key: PartSortKey): Sort => ({
  key,
  direction: firstDirection(key),
});

type SortHeaderProps = {
  column: PartSortKey;
  sort: Sort;
  onSort: (column: PartSortKey) => void;
  className?: string;
  title?: string;
  children: React.ReactNode;
};

const SortHeader = ({
  column,
  sort,
  onSort,
  className,
  title,
  children,
}: SortHeaderProps) => {
  const active = sort.key === column;
  const Arrow = sort.direction === "ascending" ? ArrowUp : ArrowDown;

  return (
    <TableHead
      aria-sort={active ? sort.direction : undefined}
      className={cn("px-0.5 lg:px-1", className)}
    >
      <button
        type="button"
        title={title}
        onClick={() => onSort(column)}
        className={cn(
          "inline-flex min-h-9 cursor-pointer items-center gap-0.5 rounded-sm px-0.5 align-middle focus-visible:outline-2 focus-visible:outline-ring",
          active && "text-primary underline underline-offset-4",
        )}
      >
        {children}
        {active && <Arrow className="size-3 shrink-0" aria-hidden="true" />}
      </button>
    </TableHead>
  );
};

type HitzoneTableProps = {
  parts: MonsterPart[];
};

/** Reference table of every part's hitzones; physical weak points are highlighted. */
export const HitzoneTable = ({ parts }: HitzoneTableProps) => {
  const [sort, setSort] = useState<Sort>(sortedBy("slash"));
  const [view, setView] = useState<PhoneView>("physical");
  const labels = useMemo(() => partLabels(parts), [parts]);
  const rows = useMemo(
    () => sortPartsBy(parts, sort.key, sort.direction),
    [parts, sort],
  );

  const toggleSort = (key: PartSortKey) =>
    setSort((current) =>
      current.key === key
        ? {
            key,
            direction:
              current.direction === "ascending" ? "descending" : "ascending",
          }
        : sortedBy(key),
    );

  const changeView = (next: PhoneView) => {
    setView(next);
    // Don't stay sorted by a column the switch just hid.
    const sorted = DAMAGE_TYPES.find(({ type }) => type === sort.key);
    if (sorted && !inView(sorted.group, next)) {
      setSort(sortedBy(next === "element" ? "fire" : "slash"));
    }
  };

  const phoneColumn = (group: DamageTypeConfig["group"]) =>
    inView(group, view) ? undefined : "hidden md:table-cell";

  if (parts.length === 0) {
    return (
      <Typography className="px-1.5 text-sm text-muted-foreground">
        No hitzone data for this monster yet.
      </Typography>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={view}
        // Radix reports "" when the active item is clicked again; keep the current view.
        onValueChange={(next) => next && changeView(next as PhoneView)}
        aria-label="Columns shown"
        className="w-full md:hidden"
      >
        <ToggleGroupItem value="physical">Physical</ToggleGroupItem>
        <ToggleGroupItem value="element">Element</ToggleGroupItem>
      </ToggleGroup>

      <Table>
        <TableHeader>
          <TableRow>
            <SortHeader column="part" sort={sort} onSort={toggleSort}>
              Part
            </SortHeader>
            <SortHeader
              column="health"
              sort={sort}
              onSort={toggleSort}
              className="hidden text-right whitespace-normal md:table-cell"
            >
              Base part HP
            </SortHeader>
            {DAMAGE_TYPES.map(({ type, label, group }) => {
              const element = ELEMENTS.find((entry) => entry.key === type);
              return (
                <SortHeader
                  key={type}
                  column={type}
                  sort={sort}
                  onSort={toggleSort}
                  title={label}
                  className={cn("text-right", phoneColumn(group))}
                >
                  {/* Icons below lg so the value columns stay narrow. */}
                  <DamageTypeIcon type={type} className="size-4 lg:hidden" />
                  <span
                    className="sr-only lg:not-sr-only"
                    style={element ? { color: element.color } : undefined}
                  >
                    {label}
                  </span>
                </SortHeader>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((part) => (
            <TableRow key={part.id}>
              <TableCell className="px-1.5 font-medium leading-snug whitespace-normal">
                {labels.get(part.id)}
                <span className="block text-[11px] font-normal text-muted-foreground md:hidden">
                  Base part HP {part.health ?? "-"}
                </span>
              </TableCell>
              <TableCell className="hidden text-right text-muted-foreground tabular-nums md:table-cell">
                {part.health ?? "-"}
              </TableCell>
              {DAMAGE_TYPES.map(({ type, group }) => {
                // Only the physical types have weak points, not element or stun.
                const weak = group === "physical" && isWeakPoint(part, type);
                return (
                  <TableCell
                    key={type}
                    className={cn(
                      "px-1 text-right tabular-nums lg:px-2",
                      sort.key === type && "bg-primary/5",
                      weak && "bg-primary/20 font-semibold text-primary",
                      part.multipliers[type] === 0 && "text-muted-foreground",
                      phoneColumn(group),
                    )}
                  >
                    {formatHitzone(part.multipliers[type])}
                    {weak && <span className="sr-only"> (weak point)</span>}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Typography className="px-1.5 text-xs text-muted-foreground">
        Highlighted cells are weak points: slash, blunt or pierce of{" "}
        {formatHitzone(WEAK_POINT_THRESHOLD)} or more.
      </Typography>
    </div>
  );
};
