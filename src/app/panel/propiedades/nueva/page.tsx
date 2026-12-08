import type { Metadata } from "next";
import { PropertyForm } from "@/components/property-form";
import { requirePageUser } from "@/modules/auth/current-user";
import { getPropertyFormOptions } from "@/modules/properties/form-options";

export const metadata: Metadata = { title: "Nueva propiedad" };

export default async function NewPropertyPage() {
  await requirePageUser("AGENT");
  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <h1 className="text-2xl font-bold">Nueva propiedad</h1>
      <PropertyForm {...await getPropertyFormOptions()} />
    </div>
  );
}
