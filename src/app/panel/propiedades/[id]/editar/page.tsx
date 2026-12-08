import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PropertyForm } from "@/components/property-form";
import { orNotFound } from "@/lib/page";
import { requirePageUser } from "@/modules/auth/current-user";
import { getPropertyFormOptions } from "@/modules/properties/form-options";
import { getPanelProperty } from "@/modules/properties/panel-service";
import { canManage } from "@/modules/properties/workflow";

export const metadata: Metadata = { title: "Editar propiedad" };

export default async function EditPropertyPage({ params }: PageProps<"/panel/propiedades/[id]/editar">) {
  const user = await requirePageUser("AGENT");
  const property = await orNotFound(getPanelProperty(user, (await params).id));
  if (!canManage(user, property)) redirect(`/panel/propiedades/${property.id}`);

  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <h1 className="text-2xl font-bold">Editar propiedad</h1>
      <PropertyForm {...await getPropertyFormOptions()} property={property} />
    </div>
  );
}
