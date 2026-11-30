import { toast } from "@/hooks/use-toast";
import { useState } from "react";

type Deletable = { id: string; name: string };

type UseConfirmedDeleteOptions = {
  remove: (id: string) => Promise<void>;
  /** Noun for the toasts, e.g. "talisman" or "weapon". */
  noun: string;
  /** Where the record lived, for the success toast, e.g. "your equipment box". */
  place: string;
};

/**
 * Ask-then-delete flow for a saved record: which record awaits confirmation,
 * whether the delete is in flight, and success/failure toasts.
 */
export const useConfirmedDelete = <T extends Deletable>({
  remove,
  noun,
  place,
}: UseConfirmedDeleteOptions) => {
  const [pending, setPending] = useState<T | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const confirm = async () => {
    if (!pending) return;
    const record = pending;
    setDeletingId(record.id);
    try {
      await remove(record.id);
      toast({
        variant: "success",
        title: `${noun[0]!.toUpperCase()}${noun.slice(1)} deleted`,
        description: `${record.name} was removed from ${place}.`,
      });
      setPending(null);
    } catch (error) {
      toast({
        variant: "destructive",
        title: `Could not delete ${noun}`,
        description:
          error instanceof Error ? error.message : `Failed to delete ${noun}.`,
      });
    } finally {
      setDeletingId(null);
    }
  };

  return {
    pending,
    deletingId,
    isDeleting: deletingId !== null,
    request: (record: T) => setPending(record),
    cancel: () => setPending(null),
    confirm,
  };
};
