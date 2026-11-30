import { SlotIcon } from "@/components/gear/slot-icon";
import { Typography } from "@/components/ui/typography";
import { POSITION_LABELS, rarityColor } from "@/lib/game/mh-wilds";
import { cn } from "@/lib/utils";
import type { DecorationAssignment, EditorGearRow } from "../../types";
import { slotSizes } from "../../lib/utils";
import { DecorationSlotGrid } from "./decoration-slot-grid";
import { EditorRowSection } from "./editor-row-section";
import { GearPicker } from "./gear-picker";
import { GearPickerTrigger } from "./gear-picker-trigger";
import { GearSkillLine } from "../gear/gear-skill-line";
import { HunterPanel } from "@/components/layout/hunter-panel";
import { SlotPips } from "@/components/gear/slot-pips";

type EditorGearRowProps = {
  row: EditorGearRow;
  onSelect: (value: string) => void;
  onDecoration: (assignment: DecorationAssignment) => void;
};

/** One editable position: pick the piece, then fill its decoration slots. */
export const EditorGearRowCard = ({
  row,
  onSelect,
  onDecoration,
}: EditorGearRowProps) => {
  const label = POSITION_LABELS[row.position];
  const noun = label.toLowerCase();

  return (
    <HunterPanel className="grid md:grid-cols-[minmax(150px,.5fr)_minmax(300px,1.2fr)]">
      <GearPicker
        value={row.value}
        groups={row.groups}
        placeholder={`Select ${noun} equipment`}
        emptyLabel="Leave empty"
        searchPlaceholder={`Search ${noun} or skill…`}
        ariaLabel={`Select ${label} equipment`}
        renderIcon={(option) => (
          <SlotIcon
            position={row.position}
            color={rarityColor(option?.rarity ?? 0)}
            size={16}
          />
        )}
        onChange={onSelect}
        trigger={
          <GearPickerTrigger
            aria-label={`${row.name ? "Change" : "Browse"} ${label} equipment`}
            icon={
              <SlotIcon
                position={row.position}
                color={rarityColor(row.rarity ?? 0)}
                size={22}
              />
            }
            caption={`${label} equipment`}
            name={row.name || undefined}
            emptyLabel={`No ${noun} equipped`}
            actionLabel={row.name ? "Change equipment" : "Browse equipment"}
            rarity={row.rarity}
            className={cn(
              "border-b border-border md:border-b-0 md:border-r",
              !row.name && "md:col-span-2 md:border-r-0",
            )}
          >
            {row.slots.length > 0 && (
              <span className="mt-2 block">
                <SlotPips slots={slotSizes(row.slots)} />
              </span>
            )}
          </GearPickerTrigger>
        }
      />

      {row.name && (
        <div className="min-w-0 space-y-4 p-4 sm:p-5">
          <EditorRowSection label={`${label} skills`} title="Armor skills">
            {row.skills.length > 0 || row.bonuses.length > 0 ? (
              <GearSkillLine
                skills={row.skills}
                bonuses={row.bonuses}
                stacked
              />
            ) : (
              <Typography className="text-sm text-muted-foreground">
                No skills on this piece.
              </Typography>
            )}
          </EditorRowSection>

          {row.slots.length > 0 && (
            <EditorRowSection
              label={`${label} decoration slots`}
              title="Decoration slots"
              className="border-t border-border pt-4"
            >
              <DecorationSlotGrid
                slots={row.slots}
                label={label}
                onDecoration={onDecoration}
              />
            </EditorRowSection>
          )}
        </div>
      )}
    </HunterPanel>
  );
};
