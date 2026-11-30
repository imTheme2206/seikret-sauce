import { ValidationError, type AnySchema } from "yup";

/** First message per field path, e.g. `{ name: "…", "skills[1].skillId": "…" }`. */
export type FieldErrors = Partial<Record<string, string>>;

/**
 * Runs a Yup schema over form values and collects every failing field, so a
 * form can show all its errors at once. `context` feeds rules that depend on
 * data outside the form (e.g. the catalog's Artian rules).
 */
export const collectErrors = (
  schema: AnySchema,
  values: unknown,
  context?: Record<string, unknown>,
): FieldErrors => {
  try {
    schema.validateSync(values, { abortEarly: false, context });
    return {};
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error;
    const failures = error.inner.length > 0 ? error.inner : [error];
    return failures.reduce<FieldErrors>((errors, failure) => {
      const path = failure.path ?? "";
      if (!errors[path]) errors[path] = failure.message;
      return errors;
    }, {});
  }
};

/** The first error in `order` — the order the hunter can fix them in. */
export const firstError = (
  errors: FieldErrors,
  order: readonly string[],
): string | null => {
  for (const path of order) {
    const message = errors[path];
    if (message) return message;
  }
  return null;
};

export const hasErrors = (errors: FieldErrors): boolean =>
  Object.values(errors).some(Boolean);
