import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { useId } from "react";

type InfusionToggleProps = {
  checked: boolean;
  canInfuse: boolean;
  onChange: (checked: boolean) => void;
};

/** Element infusion: only available once an element that can be infused is chosen. */
export const InfusionToggle = ({
  checked,
  canInfuse,
  onChange,
}: InfusionToggleProps) => {
  const id = useId();

  return (
    <Field
      orientation="horizontal"
      data-disabled={!canInfuse || undefined}
      className="rounded-sm border border-border/70 bg-background/50 px-3 py-2.5"
    >
      <FieldContent className="gap-0.5">
        <FieldLabel htmlFor={id} className="text-xs">
          Element infusion
        </FieldLabel>
        <FieldDescription className="text-xs">
          {canInfuse
            ? "Boosts the selected element"
            : "Choose an element to enable"}
        </FieldDescription>
      </FieldContent>
      <Switch
        id={id}
        checked={checked}
        disabled={!canInfuse}
        onCheckedChange={onChange}
      />
    </Field>
  );
};
