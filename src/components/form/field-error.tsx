import { FieldError as FieldErrorBase } from "@/components/ui/field";
import { CircleAlert } from "lucide-react";

type FieldErrorProps = React.PropsWithChildren<{ id: string }>;

/** Inline validation message under a field; link it with `aria-describedby`. */
export const FieldError = ({ id, children }: FieldErrorProps) => (
  <FieldErrorBase id={id} className="flex items-center gap-1.5 text-xs">
    <CircleAlert className="size-3.5 shrink-0" aria-hidden="true" />
    {children}
  </FieldErrorBase>
);
