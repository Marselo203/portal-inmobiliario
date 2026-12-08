import { MapPin } from "lucide-react";
import Link from "next/link";
import { formatBob, formatUsd } from "@/lib/format";
import type { PublicProperty } from "@/modules/properties/dto";
import { PropertyImage } from "./property-image";

export function PropertyCard({ property }: { property: PublicProperty }) {
  return (
    <article className="group relative grid content-start gap-3.5">
      <div className="relative">
        <PropertyImage src={property.imageUrl} alt="" className="aspect-[3/2] w-full rounded-2xl" />
        <p className="absolute bottom-3 left-3 rounded-full bg-background px-3 py-1 text-sm font-semibold">
          {property.category.name}
        </p>
      </div>
      <div className="grid gap-1">
        <h3 className="text-xl leading-tight font-bold text-balance group-hover:underline">
          <Link href={`/propiedades/${property.id}`} className="after:absolute after:inset-0">
            {property.title}
          </Link>
        </h3>
        <p className="flex gap-1.5 text-muted-foreground">
          <MapPin className="mt-1 size-4 shrink-0" aria-hidden />
          {property.zone}, {property.city}
        </p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
          <strong className="text-xl text-primary">{formatUsd(property.priceUsd)}</strong>
          <span className="text-muted-foreground">{formatBob(property.priceBob)}</span>
        </p>
      </div>
    </article>
  );
}
