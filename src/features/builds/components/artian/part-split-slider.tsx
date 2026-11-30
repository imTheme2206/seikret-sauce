import { Slider } from "@/components/ui/slider";
import { ArtianField } from "./artian-field";
import { ARTIAN_PART_COUNT } from "./constants";

type PartSplitSliderProps = {
  attackParts: number;
  affinityParts: number;
  onChange: (split: { attackParts: number; affinityParts: number }) => void;
};

const STOPS = Array.from(
  { length: ARTIAN_PART_COUNT + 1 },
  (_, affinity) => affinity,
);

/** How the three forged parts split between the Attack and Affinity bonus. */
export const PartSplitSlider = ({
  attackParts,
  affinityParts,
  onChange,
}: PartSplitSliderProps) => (
  <ArtianField label="Artian bonus parts">
    <div className="space-y-3 rounded-sm border border-border/70 bg-background/50 px-3 py-3">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-foreground">Attack</span>
        <span className="tabular-nums text-muted-foreground" aria-live="polite">
          {attackParts} Attack · {affinityParts} Affinity
        </span>
        <span className="font-medium text-foreground">Affinity</span>
      </div>
      <Slider
        min={0}
        max={ARTIAN_PART_COUNT}
        step={1}
        value={[affinityParts]}
        thumbProps={{
          "aria-label": "Artian bonus part split",
          "aria-valuetext": `${attackParts} attack parts, ${affinityParts} affinity parts`,
        }}
        onValueChange={([next]) => {
          if (next === undefined) return;
          onChange({
            attackParts: ARTIAN_PART_COUNT - next,
            affinityParts: next,
          });
        }}
      />
      <div
        className="flex justify-between text-[10px] tabular-nums text-muted-foreground"
        aria-hidden="true"
      >
        {STOPS.map((affinity) => (
          <span key={affinity}>
            {ARTIAN_PART_COUNT - affinity} / {affinity}
          </span>
        ))}
      </div>
    </div>
  </ArtianField>
);
