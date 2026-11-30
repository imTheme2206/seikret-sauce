import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Typography } from "@/components/ui/typography";
import { FieldError } from "./field-error";

type CountedTextFieldProps = {
  id: string;
  label: string;
  value: string;
  maxLength: number;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  inputRef?: React.Ref<HTMLInputElement>;
};

/**
 * Labelled single-line text field with a live character count, a required
 * marker and an inline error — the name field of every forge form.
 */
export const CountedTextField = ({
  id,
  label,
  value,
  maxLength,
  onChange,
  placeholder,
  required = false,
  error,
  inputRef,
}: CountedTextFieldProps) => {
  const errorId = `${id}-error`;

  return (
    <Field data-invalid={Boolean(error) || undefined} className="gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <FieldLabel htmlFor={id} className="gap-1">
          {label}
          {required ? (
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          ) : (
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          )}
        </FieldLabel>
        <Typography
          as="span"
          className="text-xs tabular-nums text-muted-foreground"
          aria-hidden="true"
        >
          {value.length}/{maxLength}
        </Typography>
      </div>
      <Input
        id={id}
        ref={inputRef}
        value={value}
        maxLength={maxLength}
        required={required}
        aria-required={required || undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-sm bg-background/70"
      />
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </Field>
  );
};
