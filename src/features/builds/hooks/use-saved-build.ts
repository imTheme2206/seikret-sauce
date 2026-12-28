import useSWR from "swr";
import { useApi } from "@/hooks/use-api";
import { toBuildApiError } from "../lib/errors";
import { buildKeys } from "./keys";
import type { SavedBuild } from "../types";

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

  return { ...result, build: result.data, reload };
};
