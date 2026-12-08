"use client";

import { ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type PropertyImageProps = { src: string | null; alt: string; className?: string };

export function PropertyImage({ src, alt, className }: PropertyImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || src === failedSrc) {
    return (
      <div className={cn("grid place-content-center justify-items-center gap-2 bg-muted text-muted-foreground", className)}>
        <ImageOff className="size-8" aria-hidden />
        <span className="text-sm">Sin imagen</span>
      </div>
    );
  }

  return (
    // Los agentes pueden usar cualquier dominio: next/image obligaría a abrir el optimizador a todos.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={cn("object-cover", className)}
      onError={() => setFailedSrc(src)}
      // Si la imagen falló antes de que React cargara, onError no se dispara.
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0) setFailedSrc(src);
      }}
    />
  );
}
