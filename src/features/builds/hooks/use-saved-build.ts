import { useMemo } from "react";
import useSWR from "swr";
import { useApi } from "@/hooks/use-api";
import { withInfusedSnapshot } from "../lib/artian/artian";
import { toBuildApiError } from "../lib/errors";
import { buildKeys } from "./keys";
import type { SavedBuild } from "../types";
import { useArtianRules } from "./use-catalog";

/** One saved build by id — public builds included, hence no auth gate. */
export const useSavedBuild = (id: string | undefined) => {
  const { api } = useApi();

  const fetchBuild = async () => {
    try {
      return (
        await api("/api/mh-wilds/builds/{id}").method("get").create()({
          id: id!,
        })
      ).data;
    } catch (error) {
      throw toBuildApiError(error);
    }
  };

  const result = useSWR<SavedBuild>(
    id ? buildKeys.detail(id) : null,
    fetchBuild,
    { revalidateOnFocus: false },
  );

  /**
   * Fetches past the cache. Unlike a bare `mutate()`, a failure rejects and
   * leaves the cached build and `error` as they were.
   */
  const reload = () => result.mutate(fetchBuild(), { revalidate: false });

  // Only a snapshot stored without its infusion needs the rules table.
  const config = result.data?.composition.positions.weapon?.customization?.config;
  const rules = useArtianRules(
    Boolean(config?.element) && !config?.elementInfusion,
  );
  const build = useMemo(
    () =>
      result.data && rules.data
        ? withInfusedSnapshot(result.data, rules.data)
        : result.data,
    [result.data, rules.data],
  );

  return {
    ...result,
    // A failing request turns `isLoading` back on at every retry; only the first load waits.
    isLoading: result.isLoading || (rules.isLoading && !rules.error),
    build,
    reload,
  };
};
