import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Spinner } from "@/components/ui/spinner";
import { Trash2 } from "lucide-react";

type ConfirmDeleteDialogProps = {
  /** The record's display name; the dialog is open while it is set. */
  name: string | null;
  /** What deleting costs the hunter, in one or two plain sentences. */
  description: string;
  confirmLabel: string;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/**
 * The one confirmation the app asks for: permanently removing a saved record.
 * An alert dialog, so a stray click outside can't dismiss it, focus starts on
 * Cancel, and it stays open while the delete is in flight.
 */
export const ConfirmDeleteDialog = ({
  name,
  description,
  confirmLabel,
  isDeleting,
  onConfirm,
  onCancel,
}: ConfirmDeleteDialogProps) => (
  <AlertDialog
    open={name !== null}
    onOpenChange={(open) => {
      if (!open && !isDeleting) onCancel();
    }}
  >
    <AlertDialogContent className="rounded-sm sm:max-w-md">
      <AlertDialogHeader>
        <AlertDialogTitle>Delete “{name}”?</AlertDialogTitle>
        <AlertDialogDescription>{description}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
        <AlertDialogAction
          variant="destructive"
          disabled={isDeleting}
          onClick={(event) => {
            // Radix closes on Action; stay open until the delete settles.
            event.preventDefault();
            onConfirm();
          }}
        >
          {isDeleting ? (
            <Spinner aria-hidden="true" />
          ) : (
            <Trash2 className="size-4" />
          )}
          {isDeleting ? "Deleting…" : confirmLabel}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);
