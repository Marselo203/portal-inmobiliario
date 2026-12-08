import Image from "next/image";
import Link from "next/link";
import fieldPhoto from "@/assets/hero/campo.webp";
import housePhoto from "@/assets/hero/casa.webp";
import roomPhoto from "@/assets/hero/sala.webp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { cn } from "@/lib/utils";

const CITIES = ["Santa Cruz", "La Paz", "Cochabamba", "Sucre", "Tarija"];

/** Cada recorte dibuja un techo distinto: inclinado, a dos aguas y plano con chimenea. */
const HOUSES = [
  { photo: roomPhoto, className: "h-[clamp(150px,23vw,300px)] [clip-path:polygon(0_20%,100%_0,100%_100%,0_100%)]" },
  {
    photo: housePhoto,
    className: "h-[clamp(200px,31vw,400px)] [clip-path:polygon(50%_0,100%_21%,100%_100%,0_100%,0_21%)]",
  },
  {
    photo: fieldPhoto,
    className:
      "h-[clamp(125px,19vw,245px)] [clip-path:polygon(0_13%,60%_13%,60%_0,80%_0,80%_13%,100%_13%,100%_100%,0_100%)]",
  },
];

export function HomeHero({ query }: { query: string }) {
  return (
    // La sombra recortada extiende el fondo a todo el ancho sin crear desplazamiento horizontal.
    <section className="-mt-8 grid items-end gap-x-16 gap-y-7 bg-adobe shadow-[0_0_0_100vmax_var(--color-adobe)] [clip-path:inset(0_-100vmax)] lg:grid-cols-2">
      <div className="grid gap-5 pt-5 lg:py-14">
        <h1 className="text-4xl leading-[1.05] font-extrabold tracking-tight text-balance lg:text-[3.5rem]">
          Encuentra tu próxima propiedad en Bolivia
        </h1>
        <form role="search" className="flex gap-1.5 rounded-2xl bg-surface p-1.5">
          <Input
            type="search"
            name="q"
            key={query}
            defaultValue={query}
            maxLength={100}
            aria-label="Buscar por título, ciudad o zona"
            placeholder="Título, ciudad o zona"
            className="h-12 min-w-0 border-0 text-lg"
          />
          <Button type="submit" className="h-12">
            Buscar
          </Button>
        </form>
        <nav aria-label="Buscar por ciudad" className="flex flex-wrap gap-2">
          {CITIES.map((city) => (
            <Link
              key={city}
              href={`/?${new URLSearchParams({ q: city })}`}
              className="flex h-11 items-center rounded-full border border-primary px-4 font-semibold text-primary-hover transition-colors hover:bg-background/60"
            >
              {city}
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex items-end gap-2 lg:gap-3">
        {HOUSES.map(({ photo, className }) => (
          <Image
            key={photo.src}
            src={photo}
            alt=""
            unoptimized
            loading="eager"
            className={cn("min-w-0 flex-1 object-cover", className)}
          />
        ))}
      </div>
    </section>
  );
}
