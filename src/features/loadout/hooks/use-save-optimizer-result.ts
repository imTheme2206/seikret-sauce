import { useRef, useState } from "react";
import { useBuildApi } from "@/features/builds/hooks/use-build-api";
import { buildErrorMessage } from "@/features/builds/lib/errors";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "@/hooks/use-toast";
import { resultIdentity, resultKey } from "../lib/result-identity";
import {
  recordFromBuild,
  recordFromError,
  toImportBody,
  type SavedRecord,
} from "../lib/save-result";
import { copyName, resultName } from "../lib/utils";
import type { LoadoutResult } from "../types";
import type { SearchedInputs } from "./use-search-sets";

export type ResultSaveState = {
  saved?: SavedRecord;
  isSaving: boolean;
};

type SavedState = {
  userId: string | undefined;
  /** Keyed by result identity, so a repeated search still shows what was saved. */
  records: Record<string, SavedRecord>;
};

/**
 * Saves an optimizer result via `POST /api/mh-wilds/builds/import`, carrying the
 * starting Set/Group pieces the search used into the Build. `result` is the raw
 * `LoadoutResult` sent through untouched — name→id resolution and
 * decoration packing are the backend's job now (see
 * `docs/adr/0001-result-type-mirrors-api-dto.md` and the retired
 * `optimizer-to-build.ts`, which used to do this on the client).
 *
 * A first save sends a key derived from the result (`lib/result-identity.ts`),
 * so saving it again cannot create a duplicate; only `saveCopy` does that.
 */
export const useSaveOptimizerResult = (searched: SearchedInputs | null) => {
  const { session, signInWithDiscord } = useAuth();
  const { importBuild } = useBuildApi();
  const userId = session?.user.id;
  const [savedState, setSavedState] = useState<SavedState>({
    userId,
    records: {},
  });
  const [savingIdentity, setSavingIdentity] = useState<string | null>(null);
  /**
   * The save in flight, which also blocks a second click that lands before React
   * re-renders. An account switch drops it, so a reply that no longer matches
   * belongs to the previous account.
   */
  const pendingSave = useRef<object | null>(null);
  const accountId = useRef(userId);

  if (accountId.current !== userId) {
    accountId.current = userId;
    pendingSave.current = null;
  }
  // Another account must not see these; reset during render, before anything shows.
  if (savedState.userId !== userId) {
    setSavedState({ userId, records: {} });
    setSavingIdentity(null);
  }

  const save = async (
    result: LoadoutResult,
    index: number,
    asCopy: boolean,
  ) => {
    if (!session) {
      await signInWithDiscord();
      return;
    }
    if (!searched || pendingSave.current) return;
    const ticket = {};
    pendingSave.current = ticket;

    const identity = resultIdentity(result, searched.weapon);
    setSavingIdentity(identity);
    const baseName = resultName(Object.values(searched.selected), index + 1);
    const name = asCopy ? copyName(baseName) : baseName;
    const record = (saved: SavedRecord) =>
      setSavedState((state) => ({
        userId: state.userId,
        records: { ...state.records, [identity]: saved },
      }));
    const reportAlreadySaved = () =>
      toast({
        title: "Already in My Loadouts",
        description: "No duplicate was created.",
      });

    try {
      const build = await importBuild(
        toImportBody(result, searched.weapon, name),
        asCopy ? crypto.randomUUID() : await resultKey(identity),
      );
      if (pendingSave.current !== ticket) return;
      const saved = recordFromBuild(build);
      record(saved);
      if (saved.outcome === "already") reportAlreadySaved();
      else
        toast({
          variant: "success",
          title: "Saved to My Loadouts",
          description: `${name} is in My Loadouts.`,
        });
    } catch (error) {
      if (pendingSave.current !== ticket) return;
      const existing = recordFromError(error);
      if (existing) {
        record(existing);
        reportAlreadySaved();
        return;
      }
      toast({
        variant: "destructive",
        title: "Could not save optimizer result",
        description: buildErrorMessage(
          error,
          error instanceof Error
            ? error.message
            : "The loadout could not be saved.",
        ),
      });
    } finally {
      if (pendingSave.current === ticket) {
        pendingSave.current = null;
        setSavingIdentity(null);
      }
    }
  };

  const saveStateFor = (result: LoadoutResult): ResultSaveState => {
    if (!searched) return { isSaving: false };
    const identity = resultIdentity(result, searched.weapon);
    return {
      saved:
        savedState.userId === userId
          ? savedState.records[identity]
          : undefined,
      isSaving: savingIdentity === identity,
    };
  };

  return {
    isSignedIn: Boolean(session),
    isBusy: savingIdentity !== null,
    saveStateFor,
    saveResult: (result: LoadoutResult, index: number) =>
      save(result, index, false),
    saveCopy: (result: LoadoutResult, index: number) =>
      save(result, index, true),
  };
};
