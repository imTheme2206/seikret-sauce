import type { SharpnessColor } from "@/features/damage";
import { useState } from "react";

/**
 * The hunter's damage-simulation assumptions: per-skill uptimes and the
 * sharpness colour. Shared by the live EFR line and the full dialog so both
 * show the same number.
 */
export const useDamageSettings = () => {
  const [uptimes, setUptimes] = useState<Record<string, number>>({});
  const [sharpness, setSharpness] = useState<SharpnessColor | null>(null);

  return {
    uptimes,
    sharpness,
    setSharpness,
    setUptime: (key: string, uptime: number) =>
      setUptimes((current) => ({ ...current, [key]: uptime })),
  };
};

export type DamageSettings = ReturnType<typeof useDamageSettings>;
