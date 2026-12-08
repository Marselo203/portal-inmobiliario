import { ArrowLeft } from "lucide-react";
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
      <Link href="/" className="flex items-center gap-2 justify-self-start font-semibold text-primary hover:underline">
        <ArrowLeft className="size-4" aria-hidden />
        Volver a propiedades
      </Link>
      <PropertyDetails property={property} />
    </div>
  );
}
