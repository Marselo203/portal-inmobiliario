"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, Textarea } from "@/components/ui/field";
import { toFieldErrors } from "@/lib/validation";
import { returnSchema } from "@/modules/properties/schema";
import { usePropertyAction } from "./use-property-action";

export function SupervisorActions({ propertyId }: { propertyId: string }) {
  const { run, pending } = usePropertyAction(propertyId);
  const [error, setError] = useState<string>();

  function handleReturn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = returnSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    setError(parsed.success ? undefined : toFieldErrors(parsed.error).observations);
    if (parsed.success) {
      void run({ path: "return", body: parsed.data, successMessage: "Propiedad devuelta al agente." });
    }
  }

  return (
    <section className="rounded-2xl border bg-surface p-5">
      <h2 className="text-lg font-bold">Revisión</h2>
      <form onSubmit={handleReturn} noValidate className="mt-3 grid gap-4">
        <Field
          name="observations"
          label="Observaciones"
          error={error}
          hint="Obligatorias para devolver la propiedad. No se guardan al aprobar."
        >
          {(control) => <Textarea {...control} maxLength={2000} />}
        </Field>
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="submit" variant="outline" disabled={pending}>
            Devolver al agente
          </Button>
          <ConfirmDialog
            trigger={<Button disabled={pending}>Aprobar y publicar</Button>}
            title="¿Aprobar y publicar?"
            description="La propiedad será visible en el portal público y ya no se podrá editar."
            confirmLabel="Aprobar"
            onConfirm={() => run({ path: "approve", successMessage: "Propiedad aprobada y publicada." })}
          />
        </div>
      </form>
    </section>
  );
}
