import type { Metadata } from "next";
import Link from "next/link";
import { PropertyDetails } from "@/components/property-details";
import { ReviewHistory } from "@/components/review-history";
import { StatusBadge } from "@/components/status-badge";
import { orNotFound } from "@/lib/page";
import { requirePageUser } from "@/modules/auth/current-user";
import { getPanelProperty } from "@/modules/properties/panel-service";
import { canManage, canReview } from "@/modules/properties/workflow";
import { AgentActions } from "./agent-actions";
import { SupervisorActions } from "./supervisor-actions";

export const metadata: Metadata = { title: "Detalle de propiedad" };

export default async function PanelPropertyPage({ params }: PageProps<"/panel/propiedades/[id]">) {
  const user = await requirePageUser();
  const property = await orNotFound(getPanelProperty(user, (await params).id));

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/panel" className="text-sm font-semibold text-primary hover:underline">
          Volver al panel
        </Link>
        {canManage(user, property) && <AgentActions propertyId={property.id} status={property.status} />}
        {property.status === "APPROVED" && (
          <Link href={`/propiedades/${property.id}`} className="text-sm font-semibold text-primary hover:underline">
            Ver en el portal
          </Link>
        )}
      </div>
      {property.status === "RETURNED" && property.reviews[0] && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
          <h2 className="font-bold">Observaciones por corregir</h2>
          <p className="mt-1 whitespace-pre-line">{property.reviews[0].observations}</p>
        </div>
      )}
      <PropertyDetails property={property} badge={<StatusBadge status={property.status} />} />
      {canReview(user, property) && <SupervisorActions propertyId={property.id} />}
      <ReviewHistory reviews={property.reviews} />
    </div>
  );
}
