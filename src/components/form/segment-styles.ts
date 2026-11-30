/**
 * Segmented-control item styling shared by every ToggleGroup and tab strip
 * that picks one option from a short list (rank, slot type, slot level, skill
 * category). Gold border and wash mark the active segment.
 */
export const SEGMENT_ITEM_CLASS =
  "h-8 min-w-0 rounded-sm border border-border px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=on]:border-primary/70 data-[state=on]:bg-primary/10 data-[state=on]:text-primary data-[state=active]:border-primary/70 data-[state=active]:bg-primary/10 data-[state=active]:text-primary";
