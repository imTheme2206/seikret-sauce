import { useMonster, useMonsterList } from "./use-monsters";

/**
 * The monster catalogue plus one monster's detail. A requested id the
 * catalogue no longer lists is treated as no monster.
 */
export const useMonsterBrowser = (requestedId: string | null) => {
  const list = useMonsterList();
  const monsterId = list.monsters.some((item) => item.id === requestedId)
    ? requestedId
    : null;
  const { monster, isLoading, error } = useMonster(monsterId);

  return { list, monsterId, monster, isLoading, error };
};

export type MonsterBrowserState = ReturnType<typeof useMonsterBrowser>;
