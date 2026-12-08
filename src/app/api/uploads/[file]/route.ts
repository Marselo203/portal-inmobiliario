import { NextResponse } from "next/server";
import { AppError } from "@/lib/errors";
import { route } from "@/lib/http";
import { readImage } from "@/modules/uploads/storage";

export const GET = route<RouteContext<"/api/uploads/[file]">>(async (_request, { params }) => {
  const { file } = await params;
  const image = await readImage(file);
  if (!image) throw new AppError(404, "La imagen no existe.");
  return new NextResponse(new Uint8Array(image.bytes), {
    headers: {
      "Content-Type": image.contentType,
      // El nombre es único por archivo, así que el contenido nunca cambia.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
});
