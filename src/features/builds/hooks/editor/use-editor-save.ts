import { useHotkeys } from "@/hooks/use-hotkeys";
import { useRef } from "react";
import type { BuildEditorController } from "./use-build-editor";

/**
 * Save with ⌘S / Ctrl+S or the save buttons; on a blocked save, move focus to
 * the field that blocks it so the hunter sees why.
 */
export const useEditorSave = (controller: BuildEditorController) => {
  const nameInputRef = useRef<HTMLInputElement>(null);
  const equipmentErrorRef = useRef<HTMLParagraphElement>(null);

  const save = async () => {
    const invalidField = await controller.save();
    if (invalidField === "name") nameInputRef.current?.focus();
    if (invalidField === "equipment") {
      // Wait a frame so the freshly rendered error exists.
      requestAnimationFrame(() => {
        equipmentErrorRef.current?.scrollIntoView({ block: "center" });
        equipmentErrorRef.current?.focus();
      });
    }
  };

  useHotkeys([{ key: "s", mod: true, allowWhileTyping: true, handler: save }]);

  return { save, nameInputRef, equipmentErrorRef };
};
