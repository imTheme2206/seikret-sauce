# Seikret Sauce

Domain language for the Monster Hunter Wilds loadout optimizer: the frontend collects a player's
desired skills and asks the backend search engine for ranked armor builds that achieve them.

## Language

**Regular Skill**:
A skill granted by armor pieces or decorations, requested as a target level (`skills` in the request).
_Avoid_: normal skill

**Set Skill**:
A skill that activates only when enough pieces of the same armor set are equipped; requested as a
required activation level, not a piece count.
_Avoid_: armor-set bonus

**Group Skill**:
Like a Set Skill but tied to a "group" of armor rather than a named set; activation level is usually 1.

**Activation Level**:
How many times a Set/Group Skill must trigger (the value sent in `setSkills`/`groupSkills` and
echoed back as `setSkills`/`groupSkills` in a result).
_Avoid_: piece count

**Pre-owned Piece Count**:
How many pieces toward a Set/Group Skill the player already has *before* the armor search runs —
chiefly an **equipped weapon** that carries that skill ("weapon contributes 1"). Sent as
`initialSetCounts`/`initialGroupCounts`. Distinct from Activation Level.
_Avoid_: initial count (use the full term to keep it separate from Activation Level)

**Build / Loadout Result**:
One ranked search result: six armor slots (head, chest, arms, waist, legs, talisman), the
decorations slotted, achieved skills, free/total decoration slots, base defense and elemental
defenses.
_Avoid_: set (ambiguous with Set Skill)

**Result identity**:
What makes two **Build / Loadout Results** the same saved loadout: armor names and rarities by slot, the
decorations (in any order), the skill levels and the weapon Set/Group Bonus the search used. Its hash is the
`Idempotency-Key` of the import (`loadout/lib/result-identity.ts`).

**Talisman**:
The sixth and final armor slot. Always has rarity `0` and is excluded from `defense`/`elementalDefenses`,
which cover the five body pieces only.

**Weapon**:
A catalog item of one of 14 weapon types, served by `/api/mh-wilds/weapons` and picked in the Build Editor
by type first, then by item (grouped by rarity). Carries base raw (and in-game display) damage, affinity,
element/status specials, sharpness (melee only), weapon-type decoration slots, ordinary weapon skills, and
type-specific data. Distinct from the **weapon bonus** pair below (backend ADR-0013).

**Artian customization**:
The in-game configuration of an Artian or Gogma Artian **Weapon** (catalog rows whose `artian` field is set, backend
ADR-0014): element, the Artian bonus of each forged part and up to five reinforcements (levels
I/II/III/EX on a Gogma Artian), edited in the panel under the weapon row (`artian-customization-panel.tsx`). The
weapon's effective damage, affinity and element are derived by `artian.ts` from the catalog row, that configuration and
the rules table served by `/api/mh-wilds/artian-rules` (the numbers are never restated in the frontend), and are what
the calculator, the snapshot and the saved Build carry. A Gogma Artian's rolled Set and Group Bonus are chosen in
the same panel and count +1 toward their bonuses; no other weapon carries a bonus. Element infusion is not a choice:
an Artian is always infused, so `elementInfusion` is derived (`withInfusion`: a chosen element on a kind that has an
infusion; bowguns have none). Saved rolls, drafts and Saved Builds stored without it are read as infused, and a Saved
Build is stored that way on its next save.

**Bonus requirement**:
The Set and/or Group Bonus of a **bonus-only weapon** (bonuses saved with no weapon: an optimizer import or an older
Build), as the Build was opened. Each counts one piece, and only a Gogma Artian can provide them. It is Build Editor
state kept beside the draft, never part of it or of a request (`builds/lib/weapon/weapon-requirement.ts`).

**Target**:
The monster the hunter is preparing for, chosen on `/monsters` or in the damage simulation from the catalog served by
`/api/mh-wilds/monsters` (backend ADR-0015), and optionally a **pinned part**. Without a pin the numbers are for the
**best part**: the highest total damage for this weapon and these skills at 100 motion value, ignoring **situational
parts** (all of them count only when a monster has nothing else). Choosing another monster drops the pin. It is
persisted beside the **Working Build** draft in `working-build.ts` (with the `questId` of the chosen **Quest HP**)
but is never part of a Saved Build; `useSelectedTarget()` resolves it to live catalog data,
and a pinned part the monster no longer has counts as no pin. A hitzone multiplier of 0.45 (shown as 45) or more for
the selected damage type is a **weak point**. The `/monsters` hitzone table is a sortable reference; parts are pinned
in the simulation's part table, which lists ordinary parts first and situational parts as their own group.
Only slash, blunt and pierce have weak points; element and stun values are never marked.

**Quest HP**:
A monster's solo HP in one quest, at the middle HP roll (`questHealth.quests` of the monster detail; absent, `null` or
empty when the API has none, and then nothing about it is shown). One tier (stars and variant) can have two values,
so a quest is chosen by `questId`. Without a choice it is the hardest **tempered** quest (stars, then HP), or else the
hardest normal one; arch-tempered is only chosen by hand. The simulation shows the hits it takes at 100 motion value on
the shown part, which compares builds and is not a hunt time. `/monsters` lists every quest; its "Base HP" is the value
before quest scaling.

**Situational part**:
A part that can only be hit while the monster is in some state: a `hide` without HP of its own, `*-hide`,
`waterfilm-*`, `frozen-*`, `tongue` and `mouth` (the list is `isSituational` in `monsters/lib/hitzone.ts`).
Gogmazios's `hide` parts have HP and are ordinary parts.

**Working Build**:
The unsaved Build Editor draft. A new build's draft is persisted to localStorage (`working-build.ts`) so picks
such as the **Weapon** survive a reload; it is sent to the API only when the hunter saves. The
chosen **Weapon** and the jewels seated in its slots are part of the saved Build and count toward the calculated
totals; a Saved Build from before weapons were catalog items carries only the bonus pair and still renders.

**Skill Catalog**:
The shared reference data returned by `/api/mh-wilds/skills`, containing Regular Skill definitions
and Set/Group Skill definitions. Frontend features consume derived category groups and lookup indexes
from one catalog rather than fetching or reclassifying the same definitions independently.

## Relationships

- A **Build** satisfies a set of requested **Regular Skills**, **Set Skills**, and **Group Skills**.
- The **Skill Catalog** is the frontend authority for skill names, levels, categories, icons, and
  Set/Group Skill thresholds.
- A **Set Skill**'s **Activation Level** is reached by combining armor pieces with any
  **Pre-owned Piece Count** the player brings in (e.g. an equipped weapon).
- **Pre-owned Piece Count** comes from the weapon Set Skill and Group Skill picked in the optimizer (two
  selects, persisted in localStorage). Each picked name is sent as `{<name>: 1}` in
  `initialSetCounts`/`initialGroupCounts`; an empty select sends no key. Saving an optimizer result sends
  only those two names (`weapon.setBonus`/`weapon.groupBonus`) to `POST /api/mh-wilds/builds/import`, not a
  weapon or an Artian configuration.
- Saving a result again creates no second Build while the first one exists: the backend returns it, or
  rejects the reused key and names it, and the card links to it. Only "Save another copy" (random key)
  duplicates. Everything sent with a save comes from the inputs of the search that produced the results,
  not from the current selects.
- **Limitation (decision, #04):** the weapon's own *skills* (e.g. a weapon granting Attack Boost) do **not**
  count toward the search's `skills` targets. The search request stays `skills`/`setSkills`/`groupSkills`/
  `initialSetCounts`/`initialGroupCounts`/`rank`; the engine only knows armor, talisman and decoration
  skills, so a hunter whose weapon already gives a skill should lower that target by hand. Counting weapon
  skills needs a backend `set-search` change (a pre-owned skill-level map) and is not done yet.
- Optimizer state saved in the earlier `weapon: {set, group}` shape still loads into the two selects; a saved
  equipped-weapon object loads as two empty selects, keeping the skills and rank (`loadout/lib/persistence.ts`).
- The Build Editor has one weapon card (type, then item). While it has a **Bonus requirement** and no
  **Weapon**, the bonuses stay in the draft and count in totals, and the card lists the saved weapons (of any
  type) that provide them. Equipping a **Weapon** replaces the bonuses with that weapon's own (none, unless it
  is a Gogma Artian roll); the card warns when one is missing, and Undo puts back the last selection that
  provided them. Saving the unsuitable weapon drops the requirement. Unequipping restores the required
  bonuses. "Remove requirement" clears them, with Undo until the Build is saved. An unsaved new-build draft loses its requirement if the page is reloaded after an
  unsuitable weapon was equipped. Read-only pages show a bonus-only weapon as "Needs a Gogma Artian weapon".

## Example dialogue

> **Dev:** "If I want Gore Magala's Tyranny at activation 1 and my weapon already gives one piece,
> do I send `setSkills` *and* `initialSetCounts`?"
> **Domain expert:** "Yes — `setSkills` is the activation you want; `initialSetCounts` is the head
> start your weapon gives. They're different axes. Pick that Set Bonus as the weapon Set Skill and
> the optimizer sends `initialSetCounts` for you; with the select empty it sends only `setSkills` and
> the engine finds all the pieces in armor."

## Flagged ambiguities

- `initialSetCounts` was originally populated by copying the desired `setSkills` levels — conflating
  **Activation Level** with **Pre-owned Piece Count**. Resolved: these are distinct; initial counts
  come from the optimizer's two weapon selects and are omitted when those are empty.
- "set" was used for both **Set Skill** and a search result — prefer **Build** for the result.
