import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Typography } from "@/components/ui/typography";
import { Check, Copy, ExternalLink, LogIn, Save } from "lucide-react";
import { useCallback, useLayoutEffect, useRef } from "react";
import type { SavedRecord } from "../../lib/save-result";

type SaveActionsProps = {
  isSignedIn: boolean;
  saved?: SavedRecord;
  /** This result is being saved. */
  isSaving: boolean;
  /** Any result is being saved; only one save runs at a time. */
  isBusy: boolean;
  onSave: () => Promise<void>;
  onSaveCopy: () => Promise<void>;
};

/** The save row at the foot of an expanded result. */
export const SaveActions = ({
  isSignedIn,
  saved,
  isSaving,
  isBusy,
  onSave,
  onSaveCopy,
}: SaveActionsProps) => {
  const viewLink = useRef<HTMLAnchorElement>(null);
  const saveHadFocus = useRef(false);
  // The cleanup runs while the leaving button is still in the document.
  const saveButton = useCallback((node: HTMLButtonElement) => {
    saveHadFocus.current = false;
    return () => {
      saveHadFocus.current = document.activeElement === node;
    };
  }, []);

  useLayoutEffect(() => {
    // preventScroll: the link can be off screen on a phone, and the page must stay put.
    if (saveHadFocus.current) viewLink.current?.focus({ preventScroll: true });
    saveHadFocus.current = false;
  }, [saved]);

  const isShowingSaved = isSignedIn && saved;

  return (
    <div className="border-t border-border/70 pt-4">
      {isShowingSaved ? (
        // "View loadout" takes the save button's spot; the copy button must not.
        <div
          key="saved"
          className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
        >
          <div className="flex min-w-0 flex-col gap-3 sm:items-start">
            <div className="flex min-h-10 flex-col justify-center sm:min-h-8">
              <Typography
                as="p"
                className="flex items-center gap-1.5 text-sm font-medium text-foreground"
              >
                <Check aria-hidden="true" className="size-4 text-primary" />
                In My Loadouts
              </Typography>
              {saved.outcome === "already" && (
                <Typography as="p" className="text-xs text-muted-foreground">
                  You saved this result before. That loadout may have been
                  renamed or edited since.
                </Typography>
              )}
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              aria-disabled={isBusy}
              onClick={() => void onSaveCopy()}
              className="aria-disabled:opacity-50 max-sm:h-10 max-sm:w-full"
            >
              {isSaving ? (
                <Spinner aria-hidden="true" />
              ) : (
                <Copy className="size-4" />
              )}
              {isSaving ? "Saving…" : "Save another copy"}
            </Button>
          </div>
          <Button asChild size="sm" className="max-sm:h-10 max-sm:w-full">
            {/* A new tab: results live in component state and would be lost. */}
            <a
              ref={viewLink}
              href={`/b/${saved.buildId}`}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink className="size-4" />
              View loadout
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          </Button>
        </div>
      ) : (
        <div key="unsaved" className="flex justify-end">
          {/* aria-disabled while saving, so the button keeps keyboard focus. */}
          <Button
            ref={saveButton}
            type="button"
            size="sm"
            disabled={isBusy && !isSaving}
            aria-disabled={isBusy}
            onClick={() => void onSave()}
            className="shadow-none aria-disabled:opacity-50 max-sm:h-10 max-sm:w-full"
          >
            {isSaving ? (
              <Spinner aria-hidden="true" />
            ) : isSignedIn ? (
              <Save className="size-4" />
            ) : (
              <LogIn className="size-4" />
            )}
            {isSaving
              ? "Saving…"
              : isSignedIn
                ? "Add to My Loadouts"
                : "Sign in to save"}
          </Button>
        </div>
      )}
    </div>
  );
};
