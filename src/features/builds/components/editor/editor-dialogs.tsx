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
import type { BuildEditorController } from "../../hooks/editor/use-build-editor";

type EditorDialogsProps = {
  controller: BuildEditorController;
};

/** Leaving with unsaved edits, and saving over a newer revision: both discard work. */
export const EditorDialogs = ({ controller }: EditorDialogsProps) => (
  <>
    <AlertDialog
      open={controller.leaveGuard.status === "blocked"}
      onOpenChange={(open) => !open && controller.leaveGuard.reset?.()}
    >
      <AlertDialogContent className="rounded-sm sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
          <AlertDialogDescription>
            Your changes to this loadout haven&apos;t been saved and will be
            lost.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep editing</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={(event) => {
              // Navigation closes the dialog; Radix's auto-close would reset the blocker first.
              event.preventDefault();
              controller.leaveGuard.proceed?.();
            }}
          >
            Discard and leave
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>

    <AlertDialog
      open={controller.hasRevisionConflict}
      onOpenChange={controller.setHasRevisionConflict}
    >
      <AlertDialogContent className="rounded-sm sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>A newer revision exists</AlertDialogTitle>
          <AlertDialogDescription>
            This loadout changed elsewhere after you opened it. Reloading
            replaces your unsaved edits with the newest saved revision.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep editing</AlertDialogCancel>
          <AlertDialogAction onClick={() => void controller.reloadNewest()}>
            Reload newest revision
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>
);
