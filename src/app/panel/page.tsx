import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PropertyImage } from "@/components/property-image";
import { StatusBadge } from "@/components/status-badge";
import { buttonStyles } from "@/components/ui/button";
import { MessagePage } from "@/components/ui/message-page";
import type { PropertyStatus, Role } from "@/generated/prisma/enums";
import { formatBob, formatDate, formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { requirePageUser } from "@/modules/auth/current-user";
import { listPanelProperties } from "@/modules/properties/panel-service";

export const metadata: Metadata = { title: "Panel" };

type Filter = { slug: string; label: string; status?: PropertyStatus };

/** El primer filtro de cada rol es el que se muestra al entrar. */
const FILTERS: Record<Role, [Filter, ...Filter[]]> = {
  AGENT: [
    { slug: "todas", label: "Todas" },
    { slug: "borradores", label: "Borradores", status: "DRAFT" },
    { slug: "en-revision", label: "En revisión", status: "IN_REVIEW" },
    { slug: "devueltas", label: "Devueltas", status: "RETURNED" },
    { slug: "aprobadas", label: "Aprobadas", status: "APPROVED" },
  ],
  SUPERVISOR: [
    { slug: "por-revisar", label: "Por revisar", status: "IN_REVIEW" },
    { slug: "devueltas", label: "Devueltas", status: "RETURNED" },
    { slug: "aprobadas", label: "Aprobadas", status: "APPROVED" },
  ],
};

export default async function PanelPage({ searchParams }: PageProps<"/panel">) {
  const user = await requirePageUser();
  const { filtro } = await searchParams;
  const filters = FILTERS[user.role];
  const active = filters.find((filter) => filter.slug === filtro) ?? filters[0];
  const properties = await listPanelProperties(user, active.status);
  const isAgent = user.role === "AGENT";

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{isAgent ? "Mis propiedades" : "Revisión de propiedades"}</h1>
          <p className="text-sm text-muted-foreground">
            {user.name}, {isAgent ? "agente" : "supervisor"}
          </p>
        </div>
        {isAgent && (
          <Link href="/panel/propiedades/nueva" className={buttonStyles()}>
            <Plus aria-hidden />
            Nueva propiedad
          </Link>
        )}
      </div>

      <nav aria-label="Filtrar por estado" className="flex gap-1 overflow-x-auto border-b">
        {filters.map((filter) => (
          <Link
            key={filter.slug}
            href={`/panel?filtro=${filter.slug}`}
            aria-current={filter === active ? "page" : undefined}
            className={cn(
              "border-b-2 border-transparent px-3 py-2 text-sm font-semibold whitespace-nowrap text-muted-foreground hover:text-foreground",
              filter === active && "border-primary text-foreground",
            )}
          >
            {filter.label}
          </Link>
        ))}
      </nav>

      {properties.length === 0 ? (
        <MessagePage
          title="No hay propiedades en esta lista"
          description={isAgent ? "Registra una propiedad para comenzar." : "Aquí verás las que cambien a este estado."}
        />
      ) : (
        <ul className="divide-y rounded-2xl border bg-surface">
          {properties.map((property) => (
            <li key={property.id} className="relative flex gap-4 p-4 hover:bg-muted/50">
              <PropertyImage
                src={property.imageUrl}
                alt=""
                className="size-20 shrink-0 rounded-xl [&_span]:hidden"
              />
              <div className="grid min-w-0 flex-1 content-center gap-1 sm:grid-cols-[1fr_auto] sm:gap-x-6">
                <div className="min-w-0">
                  <Link
                    href={`/panel/propiedades/${property.id}`}
                    className="font-bold after:absolute after:inset-0"
                  >
                    {property.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    {property.category.name} en {property.zone}, {property.city}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {!isAgent && `${property.agentName}. `}Actualizada el {formatDate(property.updatedAt)}
                  </p>
                </div>
                <div className="sm:text-right">
                  <StatusBadge status={property.status} />
                  <p className="mt-1 font-semibold">{formatUsd(property.priceUsd)}</p>
                  <p className="text-sm text-muted-foreground">{formatBob(property.priceBob)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
