/**
 * Says when two optimizer results are "the same loadout", so saving one twice
 * does not create a duplicate Build.
 */

import type { LoadoutResult, WeaponSkills } from "../types";

/** Sorts by UTF-16 code unit, so the order never depends on the viewer's locale. */
const byCodeUnit = (a: string, b: string): number =>
  a < b ? -1 : a > b ? 1 : 0;

/**
 * Canonical string of what a saved result is made of. `weapon` must be the one
 * the search used. Rank position, search rank, name, defense and the achieved
 * Set/Group levels are left out: they are labels or follow from these fields.
 */
export const resultIdentity = (
  result: LoadoutResult,
  weapon: WeaponSkills,
): string =>
  JSON.stringify([
    "optimizer-result:v1",
    result.armorNames,
    result.rarities,
    // The engine's decoration order follows the order skills were requested in.
    [...result.decoNames].sort(byCodeUnit),
    Object.entries(result.skills).sort(([a], [b]) => byCodeUnit(a, b)),
    weapon.set,
    weapon.group,
  ]);

/**
 * The `Idempotency-Key` for an identity. It is deterministic so the backend
 * recognises a result saved earlier (a reload, another tab or device) and
 * returns or names the existing Build instead of creating one. It is shaped as
 * a UUID (version 8, RFC 9562) because the API accepts nothing else. This
 * relies on the backend keeping the key for as long as the Build exists; if keys
 * ever expire, saving falls back to allowing duplicates.
 */
export const resultKey = async (
  identity: string,
): Promise<ReturnType<typeof crypto.randomUUID>> => {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(identity),
  );
  const bytes = new Uint8Array(digest, 0, 16);
  bytes[6] = (bytes[6]! & 0x0f) | 0x80;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}` as ReturnType<typeof crypto.randomUUID>;
};
