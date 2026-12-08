"use client";

import { Pencil, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button, buttonStyles } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { PropertyStatus } from "@/generated/prisma/enums";
import { usePropertyAction } from "./use-property-action";

export function AgentActions({ propertyId, status }: { propertyId: string; status: PropertyStatus }) {
  const { run, pending } = usePropertyAction(propertyId);
  const submitLabel = status === "RETURNED" ? "Reenviar a revisión" : "Enviar a revisión";

  return (
    <div className="flex flex-wrap gap-2">
      <ConfirmDialog
        trigger={
          <Button variant="outline" disabled={pending}>
            <Trash2 aria-hidden />
            Eliminar
          </Button>
        }
        title="¿Eliminar esta propiedad?"
        description="Se borrarán sus datos, su imagen y su historial. Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        variant="danger"
        onConfirm={() => run({ method: "DELETE", successMessage: "Propiedad eliminada.", redirectTo: "/panel" })}
      />
      <Link href={`/panel/propiedades/${propertyId}/editar`} className={buttonStyles({ variant: "outline" })}>
        <Pencil aria-hidden />
        Editar
      </Link>
      <ConfirmDialog
        trigger={
          <Button disabled={pending}>
            <Send aria-hidden />
            {submitLabel}
          </Button>
        }
        title={`¿${submitLabel}?`}
        description="No podrás editarla mientras el supervisor la revisa."
        confirmLabel="Enviar"
        onConfirm={() => run({ path: "submit", successMessage: "Propiedad enviada a revisión." })}
      />
    </div>
  );
}
