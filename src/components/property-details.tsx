import { MapPin } from "lucide-react";
import { formatBob, formatCalendarDate, formatDate, formatRate, formatUsd } from "@/lib/format";
import type { PublicProperty } from "@/modules/properties/dto";
import { PropertyImage } from "./property-image";

const getInitials = (name: string) => name.split(" ", 2).map((word) => word[0]).join("");

/** Ficha completa. La comparten el portal público y el panel. */
export function PropertyDetails({ property, badge }: { property: PublicProperty; badge?: React.ReactNode }) {
  const facts = [
    ["Categoría", property.category.name],
    ["Ciudad", property.city],
    ["Zona", property.zone],
    ["Fecha de publicación", property.publishedAt ? formatDate(property.publishedAt) : "Aún no publicada"],
  ];

  return (
    <article className="grid gap-8">
      <div className="grid justify-items-start gap-3">
        {badge}
        <h1 className="max-w-4xl text-3xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl">
          {property.title}
        </h1>
        <p className="flex gap-1.5 text-lg text-muted-foreground">
          <MapPin className="mt-1.5 size-4 shrink-0" aria-hidden />
          {property.zone}, {property.city}
        </p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_1fr] lg:gap-11">
        <PropertyImage
          src={property.imageUrl}
          alt={`Imagen de ${property.title}`}
          className="aspect-[8/7] w-full rounded-3xl"
        />
        <div className="overflow-hidden rounded-b-3xl">
          {/* El recorte dibuja el techo de una casa. */}
          <div className="bg-adobe px-6 pt-23 pb-6 [clip-path:polygon(50%_0,100%_4rem,100%_100%,0_100%,0_4rem)]">
            <p className="font-heading text-3xl font-extrabold text-primary-hover sm:text-4xl">
              {formatUsd(property.priceUsd)}
            </p>
            <p className="mt-1 text-xl font-semibold">{formatBob(property.priceBob)}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Tipo de cambio oficial: {formatRate(property.exchangeRate)} por dólar, del{" "}
              {formatCalendarDate(property.exchangeRateDate)}.
            </p>
          </div>
          <div className="bg-muted px-6 pt-5 pb-3">
            <div className="flex items-center gap-3.5">
              <span
                className="grid size-13 shrink-0 place-content-center rounded-full bg-sun font-heading text-lg font-bold"
                aria-hidden
              >
                {getInitials(property.agentName)}
              </span>
              <p>
                <span className="block text-sm text-muted-foreground">Agente a cargo</span>
                <strong className="text-lg leading-tight">{property.agentName}</strong>
              </p>
            </div>
            <dl className="mt-5 divide-y border-t">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-3">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
      <section>
        <h2 className="text-2xl font-bold">Descripción</h2>
        <p className="mt-2 max-w-prose text-lg leading-relaxed whitespace-pre-line">{property.description}</p>
      </section>
    </article>
  );
}
