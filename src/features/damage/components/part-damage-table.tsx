import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { titleCase } from "@/features/builds/lib/weapon/weapon-rows";
import { formatHitzone } from "@/features/monsters/lib/hitzone";
import { cn } from "@/lib/utils";
import { useId } from "react";
import { formatEfr } from "../lib/efr-format";
import type { PartRanking, RankedPart } from "../lib/rank-parts";

type PartDamageTableProps = {
  ranking: PartRanking;
  labels: Map<string, string>;
  /** The part whose numbers the headline shows. */
  shownPartId: string | null;
  isPinned: boolean;
  /** Pin a part, or go back to the best one with `null`. */
  onSelectPart: (partId: string | null) => void;
  /** The weapon's element, if it has one; adds the element columns. */
  element: string | null;
};

// Native radios, drawn with the theme's tokens; forced-colors mode keeps its own.
const RADIO =
  "mt-0.5 size-4 shrink-0 cursor-pointer appearance-none rounded-full border border-muted-foreground bg-transparent outline-none checked:border-primary checked:bg-[radial-gradient(circle,var(--primary)_45%,transparent_50%)] focus-visible:ring-[3px] focus-visible:ring-ring/50 forced-colors:appearance-auto";
const WIDE_ONLY = "hidden text-right tabular-nums md:table-cell";

const WeakPointText = () => <span className="sr-only"> (weak point)</span>;

/**
 * This build's damage on every part, best first. The radios pin a part; each
 * row's label is stretched over the row so a click anywhere selects it.
 */
export const PartDamageTable = ({
  ranking,
  labels,
  shownPartId,
  isPinned,
  onSelectPart,
  element,
}: PartDamageTableProps) => {
  const name = useId();
  const { rows, best } = ranking;
  const damageType = titleCase(rows[0]?.result.damageType ?? "");

  // All situational (or none): one plain list.
  const grouped =
    rows.some((row) => row.situational) && rows.some((row) => !row.situational);

  const renderRow = ({ part, result, situational }: RankedPart) => {
    const id = `${name}-${part.id}`;
    const isShown = part.id === shownPartId;
    const hitzone = formatHitzone(result.hitzone);
    const elementHitzone =
      result.elementHitzone === null
        ? null
        : formatHitzone(result.elementHitzone);

    return (
      <TableRow
        key={part.id}
        data-state={isShown ? "selected" : undefined}
        // The transform makes the row the box the label stretches over
        // (`relative` alone does not do that for rows everywhere).
        className="relative [transform:translate(0)] has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-ring"
      >
        <TableCell
          className={cn(
            "border-l-4 border-l-transparent whitespace-normal",
            isShown && "border-l-primary",
          )}
        >
          <div className="flex items-start gap-2">
            <input
              type="radio"
              id={id}
              name={name}
              className={RADIO}
              checked={isPinned && isShown}
              onChange={() => onSelectPart(part.id)}
            />
            <label
              htmlFor={id}
              className="min-w-0 flex-1 cursor-pointer after:absolute after:inset-0"
            >
              <span className="font-medium">{labels.get(part.id)}</span>
              {grouped && situational && (
                <span className="sr-only"> (situational)</span>
              )}
              <span className="block text-xs text-muted-foreground md:hidden">
                <span
                  className={cn(
                    result.weakPoint && "font-semibold text-primary",
                  )}
                >
                  {damageType} {hitzone}
                  {result.weakPoint && <WeakPointText />}
                </span>
                {element && ` · ${titleCase(element)} ${elementHitzone}`}
              </span>
            </label>
          </div>
        </TableCell>
        <TableCell className="text-right font-semibold tabular-nums">
          {formatEfr(result.total)}
        </TableCell>
        <TableCell className={WIDE_ONLY}>
          {formatEfr(result.effectiveRaw)}
        </TableCell>
        {element && (
          <TableCell className={WIDE_ONLY}>
            {formatEfr(result.effectiveElement)}
          </TableCell>
        )}
        <TableCell
          className={cn(
            WIDE_ONLY,
            result.weakPoint && "font-semibold text-primary",
          )}
        >
          {hitzone}
          {result.weakPoint && <WeakPointText />}
        </TableCell>
        {element && (
          <TableCell className={WIDE_ONLY}>{elementHitzone}</TableCell>
        )}
      </TableRow>
    );
  };

  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="sr-only">Target part</legend>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <label className="flex cursor-pointer items-start gap-2 py-1 text-sm">
          <input
            type="radio"
            name={name}
            className={RADIO}
            checked={!isPinned}
            onChange={() => onSelectPart(null)}
          />
          <span>
            <span className="font-medium">Best part</span>
            {best && (
              <span className="text-muted-foreground">
                {" "}
                ({labels.get(best.part.id)})
              </span>
            )}
          </span>
        </label>
        {isPinned && shownPartId && (
          <span className="text-xs font-medium text-primary">
            Pinned: {labels.get(shownPartId)}
          </span>
        )}
      </div>

      <Table>
        <TableCaption className="sr-only">
          Damage per hit at 100 motion value on each part
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Part</TableHead>
            <TableHead className="text-right">Damage</TableHead>
            <TableHead className={WIDE_ONLY}>Raw</TableHead>
            {element && <TableHead className={WIDE_ONLY}>Element</TableHead>}
            <TableHead className={WIDE_ONLY}>{damageType} zone</TableHead>
            {element && (
              <TableHead className={WIDE_ONLY}>
                {titleCase(element)} zone
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {(grouped ? rows.filter((row) => !row.situational) : rows).map(
            renderRow,
          )}
        </TableBody>
        {grouped && (
          <TableBody className="border-t">
            <TableRow className="hover:bg-transparent">
              {/* Two cells: a single wide span would add columns on phones. */}
              <TableHead
                scope="rowgroup"
                colSpan={2}
                className="h-auto pt-4 pb-2 whitespace-normal"
              >
                Situational parts
                <span className="block text-xs font-normal text-muted-foreground">
                  Can only be hit while the monster is in certain states.
                </span>
              </TableHead>
              <td colSpan={element ? 4 : 2} className="hidden md:table-cell" />
            </TableRow>
            {rows.filter((row) => row.situational).map(renderRow)}
          </TableBody>
        )}
      </Table>
    </fieldset>
  );
};
