import { FieldLegend } from "@/components/ui/field";

type FieldsetLegendProps = {
  label: string;
  required?: boolean;
  count: number;
  max: number;
};

/** Legend for a repeatable group: its name, required/optional, and "n/max" used. */
export const FieldsetLegend = ({
  label,
  required = false,
  count,
  max,
}: FieldsetLegendProps) => (
  <FieldLegend
    variant="label"
    className="mb-1 flex w-full items-baseline justify-between"
  >
    <span>
      {label}
      {required ? (
        <span className="text-destructive" aria-hidden="true">
          {" "}
          *
        </span>
      ) : (
        <span className="font-normal text-muted-foreground"> (optional)</span>
      )}
    </span>
    <span className="text-xs font-normal tabular-nums text-muted-foreground">
      {count}/{max}
    </span>
  </FieldLegend>
);
