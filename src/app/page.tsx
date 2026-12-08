import Link from "next/link";
import { HomeHero } from "@/components/home-hero";
import { PropertyCard } from "@/components/property-card";
import { buttonStyles } from "@/components/ui/button";
import { searchPublishedProperties } from "@/modules/properties/public-service";
import { publicSearchSchema } from "@/modules/properties/schema";

const pageHref = (q: string, page: number) => `/?${new URLSearchParams({ ...(q && { q }), page: String(page) })}`;

function getSummary(q: string, total: number, isEmpty: boolean) {
  if (isEmpty) return q ? `No encontramos propiedades para «${q}»` : "No hay propiedades para mostrar";
  if (q) return `${total === 1 ? "1 propiedad" : `${total} propiedades`} para «${q}»`;
  return total === 1 ? "1 propiedad disponible" : `${total} propiedades disponibles`;
}

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const search = publicSearchSchema.parse(await searchParams);
  const { items, total, page, totalPages } = await searchPublishedProperties(search);
  const isEmpty = items.length === 0;

  return (
    <div className="grid gap-7">
      <HomeHero query={search.q} />
      <div className="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold sm:text-3xl">{getSummary(search.q, total, isEmpty)}</h2>
        {(search.q || (isEmpty && page > 1)) && (
          <Link href="/" className={buttonStyles({ variant: "outline" })}>
            Ver todas
          </Link>
        )}
      </div>

      {isEmpty ? (
        <p className="rounded-2xl bg-muted px-6 py-10 text-center text-lg">
          {search.q ? "Prueba con otra ciudad, otra zona o una palabra del título." : "Vuelve a visitarnos pronto."}
        </p>
      ) : (
        <>
          <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
          {totalPages > 1 && (
            <nav aria-label="Paginación" className="flex items-center justify-center gap-4">
              {page > 1 && (
                <Link href={pageHref(search.q, page - 1)} className={buttonStyles({ variant: "outline" })}>
                  Anterior
                </Link>
              )}
              <span>
                Página {page} de {totalPages}
              </span>
              {page < totalPages && (
                <Link href={pageHref(search.q, page + 1)} className={buttonStyles({ variant: "outline" })}>
                  Siguiente
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
