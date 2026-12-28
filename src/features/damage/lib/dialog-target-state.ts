/** What the simulation shows about the stored monster while things load or fail. */

import type { MonsterListItem } from "@/features/monsters/types";

type DialogTargetInput = {
  storedId: string | null;
  list: { data?: MonsterListItem[]; error?: unknown };
  selected: {
    monster: MonsterListItem | null;
    isLoading: boolean;
    isError: boolean;
  };
};

export const dialogTargetState = ({
  storedId,
  list,
  selected,
}: DialogTargetInput) => {
  // A stored monster the catalog dropped is "nothing chosen", not a failure.
  const isDropped =
    list.data !== undefined && !list.data.some(({ id }) => id === storedId);

  return {
    /** The picker's options; without the list, the loaded monster is still named. */
    monsters: list.data ?? (selected.monster ? [selected.monster] : []),
    isLoading: storedId !== null && selected.isLoading,
    isError:
      storedId !== null
        ? selected.isError && !isDropped
        : Boolean(list.error) && !list.data,
  };
};
