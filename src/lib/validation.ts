import type { z } from "zod";
import type { FieldErrors } from "./errors";

/** Deja el primer mensaje de cada campo. Lo usan el formulario y la API. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    fieldErrors[field] ??= issue.message;
  }
  return fieldErrors;
}
