import { formatBob, formatCalendarDate, formatDate, formatRate, formatUsd } from "@/lib/format";
import type { PublicProperty } from "@/modules/properties/dto";
import { PropertyImage } from "./property-image";

/** Ficha completa. La comparten el portal público y el panel. */
export function PropertyDetails({ property, badge }: { property: PublicProperty; badge?: React.ReactNode }) {
  const facts = [
    ["Categoría", property.category.name],
    ["Ciudad", property.city],
    ["Zona", property.zone],
    ["Agente a cargo", property.agentName],
    ["Fecha de publicación", property.publishedAt ? formatDate(property.publishedAt) : "Aún no publicada"],
  ];

  return (
    <article className="grid gap-6">
      <div className="grid justify-items-start gap-2">
        {badge}
        <h1 className="text-2xl font-bold text-balance sm:text-3xl">{property.title}</h1>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        <PropertyImage
          src={property.imageUrl}
          alt={`Imagen de ${property.title}`}
          className="aspect-[4/3] w-full rounded-lg"
        />
        <div className="rounded-lg border bg-surface p-5">
          <p className="text-3xl font-bold text-primary">{formatUsd(property.priceUsd)}</p>
          <p className="mt-1 text-lg">{formatBob(property.priceBob)}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Tipo de cambio oficial: {formatRate(property.exchangeRate)} por dólar, del{" "}
            {formatCalendarDate(property.exchangeRateDate)}.
          </p>
          <dl className="mt-5 divide-y border-t">
            {facts.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-2.5 text-sm">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <section>
        <h2 className="text-lg font-bold">Descripción</h2>
        <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line">{property.description}</p>
      </section>
    </article>
  );
}
