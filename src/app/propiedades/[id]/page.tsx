import type { Metadata } from "next";
import Link from "next/link";
import { cache } from "react";
import { PropertyDetails } from "@/components/property-details";
import { orNotFound } from "@/lib/page";
import { getPublishedProperty } from "@/modules/properties/public-service";

type Props = PageProps<"/propiedades/[id]">;

// La página y sus metadatos comparten una sola consulta.
const loadProperty = cache((id: string) => orNotFound(getPublishedProperty(id)));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const property = await loadProperty((await params).id);
  return { title: property.title, description: property.description.slice(0, 160) };
}

export default async function PropertyPage({ params }: Props) {
  const property = await loadProperty((await params).id);
  return (
    <div className="grid gap-4">
      <Link href="/" className="text-sm font-semibold text-brand hover:underline">
        Volver a propiedades
      </Link>
      <PropertyDetails property={property} />
    </div>
  );
}
