import { MapPin } from "lucide-react";
import Link from "next/link";
import { formatBob, formatUsd } from "@/lib/format";
import type { PublicProperty } from "@/modules/properties/dto";
import { PropertyImage } from "./property-image";

export function PropertyCard({ property }: { property: PublicProperty }) {
  return (
    <article className="relative flex flex-col overflow-hidden rounded-lg border bg-surface transition-shadow hover:shadow-md">
      <PropertyImage src={property.imageUrl} alt="" className="aspect-[4/3] w-full" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-sm font-semibold text-brand">{property.category.name}</p>
        <h2 className="text-lg leading-snug font-bold">
          <Link href={`/propiedades/${property.id}`} className="after:absolute after:inset-0">
            {property.title}
          </Link>
        </h2>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" aria-hidden />
          {property.zone}, {property.city}
        </p>
        <div className="mt-auto pt-2">
          <p className="text-xl font-bold text-primary">{formatUsd(property.priceUsd)}</p>
          <p className="text-sm text-muted-foreground">{formatBob(property.priceBob)}</p>
        </div>
      </div>
    </article>
  );
}
