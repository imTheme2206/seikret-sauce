import { Spinner } from "@/components/ui/spinner";
import { CountedTextField } from "@/components/form/counted-text-field";
import { FormAlert } from "@/components/form/form-alert";
import { SlotIcon } from "@/components/gear/slot-icon";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { FieldSet } from "@/components/ui/field";
import { Typography } from "@/components/ui/typography";
import type { SkillCatalog } from "@/features/skills/skill-catalog";
import { Plus } from "lucide-react";
import { useTalismanForm } from "../hooks/use-talisman-form";
import { TALISMAN_NAME_LIMIT } from "../lib/talisman-form";
import {
  MAX_SKILLS_PER_TALISMAN,
  MAX_SLOTS_PER_TALISMAN,
  type CreateTalismanInput,
} from "../types";
import { FieldsetLegend } from "./talisman-form/fieldset-legend";
import { SkillRow } from "./talisman-form/skill-row";
import { SlotRow } from "./talisman-form/slot-row";

type TalismanFormProps = {
  catalog: SkillCatalog | undefined;
  isLoadingSkills: boolean;
  /** The box is full; forging is blocked until a talisman is deleted. */
  isAtLimit: boolean;
  onCreate: (input: CreateTalismanInput) => Promise<void>;
};

/** Create form for a custom talisman: name, 1–3 skills, up to 3 decoration slots. */
export const TalismanForm = ({
  catalog,
  isLoadingSkills,
  isAtLimit,
  onCreate,
}: TalismanFormProps) => {
  const form = useTalismanForm({ catalog, isAtLimit, onCreate });
  const limitId = `${form.formId}-limit`;

  return (
    <Card className="frame-corners min-w-0 gap-0 rounded-sm border-border bg-card py-0 shadow-none">
      <CardHeader className="flex-row items-start gap-3 border-b border-border p-5">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 rotate-45 place-items-center border border-gold/60 bg-background"
        >
          <span className="-rotate-45">
            <SlotIcon position="talisman" color="var(--primary)" size={22} />
          </span>
        </span>
        <div className="ml-1">
          <Typography
            as="h2"
            className="font-display text-lg font-semibold tracking-wide"
          >
            Forge a talisman
          </Typography>
          <Typography className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
            Copy a talisman you own in-game: its name, skills and decoration
            slots.
          </Typography>
        </div>
      </CardHeader>

      <CardContent className="p-5">
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void form.submit();
          }}
          className="flex flex-col gap-6"
        >
          <CountedTextField
            id={`${form.formId}-name`}
            label="Name"
            required
            inputRef={form.nameRef}
            value={form.name}
            maxLength={TALISMAN_NAME_LIMIT}
            placeholder="e.g. Challenger Charm"
            error={form.errors.name}
            onChange={form.setName}
          />

          <FieldSet className="gap-3">
            <FieldsetLegend
              label="Skills"
              required
              count={form.skillRows.length}
              max={MAX_SKILLS_PER_TALISMAN}
            />
            {form.skillRows.map((row, index) => (
              <SkillRow
                key={index}
                id={form.skillFieldId(index)}
                index={index}
                row={row}
                skills={form.skills}
                skill={catalog?.byId.get(row.skillId)}
                takenIds={
                  new Set(
                    form.skillRows
                      .filter((_, i) => i !== index)
                      .map((other) => other.skillId),
                  )
                }
                error={form.errors.skills[index]}
                isLoadingSkills={isLoadingSkills}
                canRemove={form.skillRows.length > 1}
                onChange={(patch) => form.updateSkill(index, patch)}
                onRemove={() => form.removeSkill(index)}
              />
            ))}
            <Button
              variant="outline"
              size="sm"
              type="button"
              disabled={form.skillRows.length >= MAX_SKILLS_PER_TALISMAN}
              onClick={form.addSkill}
              className="self-start"
            >
              <Plus /> Add skill
            </Button>
          </FieldSet>

          <FieldSet className="gap-3">
            <FieldsetLegend
              label="Decoration slots"
              count={form.slotRows.length}
              max={MAX_SLOTS_PER_TALISMAN}
            />
            {form.slotRows.map((slot, index) => (
              <SlotRow
                key={index}
                index={index}
                slot={slot}
                onChange={(patch) => form.updateSlot(index, patch)}
                onRemove={() => form.removeSlot(index)}
              />
            ))}
            <Button
              variant="outline"
              size="sm"
              type="button"
              disabled={form.slotRows.length >= MAX_SLOTS_PER_TALISMAN}
              onClick={form.addSlot}
              className="self-start"
            >
              <Plus /> Add slot
            </Button>
          </FieldSet>

          {form.submitError && <FormAlert>{form.submitError}</FormAlert>}

          <div>
            <Button
              type="submit"
              className="h-10 w-full font-semibold"
              disabled={form.isSubmitting || isAtLimit}
              aria-describedby={isAtLimit ? limitId : undefined}
            >
              {form.isSubmitting && <Spinner aria-hidden="true" />}
              {form.isSubmitting ? "Forging talisman…" : "Forge talisman"}
            </Button>
            {isAtLimit && (
              <Typography
                id={limitId}
                className="mt-2 text-center text-xs text-muted-foreground"
              >
                Your talisman box is full. Delete one to forge another.
              </Typography>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
