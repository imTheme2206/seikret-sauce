import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Check, CircleSlash } from "lucide-react";
import { useState } from "react";
import {
  ALL_RARITIES,
  filterGearOptionsByRarity,
  findGearOption,
  gearOptionRarities,
  matchesGearSearch,
} from "../../lib/gear/gear-picker-options";
import type { GearOption, GearOptionGroup } from "../../types";
import { FieldTrigger } from "./gear-picker/field-trigger";
import { GearPickerOption } from "./gear-picker/gear-picker-option";
import { RarityFilter } from "./gear-picker/rarity-filter";

type GearPickerProps = {
  value: string;
  groups: GearOptionGroup[];
  /** Trigger text while nothing is equipped. */
  placeholder: string;
  /** Label of the "unequip" choice at the top of the list. */
  emptyLabel: string;
  searchPlaceholder: string;
  /** Glyph for an option — the position glyph for armour, a jewel for decorations. */
  renderIcon?: (option: GearOption | null) => React.ReactNode;
  onChange: (value: string) => void;
  ariaLabel?: string;
  className?: string;
  /** Optional full-area trigger for equipment rows. */
  trigger?: React.ReactElement;
};

/** Item search dialog: searchable, rarity-filterable list of what fits one slot. */
export const GearPicker = ({
  value,
  groups,
  placeholder,
  emptyLabel,
  searchPlaceholder,
  renderIcon,
  onChange,
  ariaLabel,
  className,
  trigger,
}: GearPickerProps) => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [rarityFilter, setRarityFilter] = useState(ALL_RARITIES);
  const selected = findGearOption(groups, value);
  const hasOptions = groups.some((group) => group.options.length > 0);
  const rarities = gearOptionRarities(groups);
  const visibleGroups = filterGearOptionsByRarity(groups, rarityFilter);

  const resetFilters = () => {
    setSearchTerm("");
    setRarityFilter(ALL_RARITIES);
  };

  const choose = (next: string) => {
    onChange(next);
    resetFilters();
    setOpen(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) resetFilters();
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <FieldTrigger
            aria-label={ariaLabel}
            icon={renderIcon?.(selected) ?? null}
            selectedName={selected?.name}
            placeholder={placeholder}
            className={className}
          />
        )}
      </DialogTrigger>

      <DialogContent className="grid h-[min(85dvh,860px)] max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0 sm:max-w-4xl">
        <DialogHeader className="border-b border-border px-5 py-5 pr-12 text-left sm:px-6">
          <DialogTitle className="font-display">Item Search</DialogTitle>
          <DialogDescription>{ariaLabel ?? placeholder}</DialogDescription>
        </DialogHeader>
        <Command
          className="min-h-0 rounded-none bg-transparent [&_[data-slot=command-input-wrapper]]:h-10"
          filter={matchesGearSearch}
        >
          <div className="flex shrink-0 flex-col gap-3 border-b border-border px-4 py-3 sm:flex-row sm:items-center sm:px-6">
            <div className="min-w-0 flex-1 rounded-sm border border-input bg-background/60">
              <CommandInput
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                value={searchTerm}
                onValueChange={setSearchTerm}
                className="h-10"
              />
            </div>
            {rarities.length > 0 && (
              <RarityFilter
                rarities={rarities}
                value={rarityFilter}
                onChange={setRarityFilter}
              />
            )}
          </div>
          <CommandList className="min-h-0 max-h-none flex-1 px-4 pb-4 sm:px-6">
            <CommandEmpty>Nothing matches that search.</CommandEmpty>

            <CommandGroup>
              <CommandItem
                value={emptyLabel}
                onSelect={() => choose("")}
                className="mb-2 min-h-12 border border-border/70 px-4"
              >
                <CircleSlash className="size-3.5 text-muted-foreground" />
                <span className="flex-1 text-muted-foreground">
                  {emptyLabel}
                </span>
                {!selected && <Check className="size-3.5 text-primary" />}
              </CommandItem>
            </CommandGroup>

            {!hasOptions && !searchTerm && (
              <p className="px-4 py-12 text-center text-sm text-muted-foreground">
                No equipment options available for this slot.
              </p>
            )}

            {visibleGroups.map((group) => (
              <CommandGroup key={group.label} heading={group.label}>
                {group.options.map((option) => (
                  <GearPickerOption
                    key={option.id}
                    option={option}
                    isSelected={option.id === value}
                    icon={renderIcon?.(option) ?? null}
                    onSelect={() => choose(option.id)}
                  />
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
};
