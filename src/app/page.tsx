import { Search } from "lucide-react";
import Link from "next/link";
import { PropertyCard } from "@/components/property-card";
import { Button, buttonStyles } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { MessagePage } from "@/components/ui/message-page";
import { searchPublishedProperties } from "@/modules/properties/public-service";
import { publicSearchSchema } from "@/modules/properties/schema";

const pageHref = (q: string, page: number) => `/?${new URLSearchParams({ ...(q && { q }), page: String(page) })}`;

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const search = publicSearchSchema.parse(await searchParams);
  const { items, total, page, totalPages } = await searchPublishedProperties(search);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4">
        <h1 className="text-3xl font-bold text-balance">Encuentra tu próxima propiedad en Bolivia</h1>
        <form role="search" className="flex max-w-xl gap-2">
          <Input
            type="search"
            name="q"
            key={search.q}
            defaultValue={search.q}
            maxLength={100}
            aria-label="Buscar por título, ciudad o zona"
            placeholder="Título, ciudad o zona"
          />
          <Button type="submit">
            <Search aria-hidden />
            Buscar
          </Button>
        </form>
      </div>

      {items.length === 0 ? (
        <MessagePage
          title="No hay propiedades para mostrar"
          description={search.q ? `Ningún resultado coincide con «${search.q}».` : "Vuelve a visitarnos pronto."}
        >
          {(search.q || page > 1) && (
            <Link href="/" className={buttonStyles({ variant: "outline" })}>
              Ver todas
            </Link>
          )}
        </MessagePage>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {total === 1 ? "1 propiedad" : `${total} propiedades`}
            {search.q && ` para «${search.q}»`}
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
          {totalPages > 1 && (
            <nav aria-label="Paginación" className="flex items-center justify-center gap-4 text-sm">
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
