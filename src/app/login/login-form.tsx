"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { apiRequest } from "@/lib/api-client";
import type { FieldErrors } from "@/lib/errors";
import { toFieldErrors } from "@/lib/validation";
import { loginSchema } from "@/modules/auth/schema";

export function LoginForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = loginSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    setMessage("");
    setErrors(parsed.success ? {} : toFieldErrors(parsed.error));
    if (!parsed.success) return;

    setPending(true);
    const result = await apiRequest("/api/auth/login", "POST", parsed.data);
    if (result.ok) {
      router.push("/panel");
      router.refresh();
      return;
    }
    setPending(false);
    setErrors(result.error.fieldErrors ?? {});
    setMessage(result.error.message);
  }

  return (
    // method="post" evita que la contraseña acabe en la URL si se envía antes de cargar React.
    <form method="post" onSubmit={handleSubmit} noValidate className="grid gap-4">
      <Field name="email" label="Correo" error={errors.email}>
        {(control) => <Input {...control} type="email" autoComplete="username" />}
      </Field>
      <Field name="password" label="Contraseña" error={errors.password}>
        {(control) => <Input {...control} type="password" autoComplete="current-password" />}
      </Field>
      {message && (
        <p role="alert" className="text-sm text-danger">
          {message}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Ingresando…" : "Ingresar"}
      </Button>
    </form>
  );
}
