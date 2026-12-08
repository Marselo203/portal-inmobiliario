import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getEnv } from "@/lib/env";
import { invalidData } from "@/lib/errors";
import { MAX_IMAGE_BYTES } from "./constants";
import { detectImageType, IMAGE_CONTENT_TYPES, type ImageExtension } from "./image-type";

const PUBLIC_PREFIX = "/api/uploads/";
// Solo se aceptan nombres generados aquí, lo que impide salir de la carpeta.
const FILE_NAME = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

const resolvePath = (fileName: string) =>
  path.join(/* turbopackIgnore: true */ path.resolve(getEnv().UPLOAD_DIR), fileName);

/** Guarda la imagen y devuelve la ruta pública con la que se consulta. */
export async function saveImage(file: File): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) throw invalidData({ image: "La imagen no puede superar los 5 MB." });

  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = detectImageType(bytes);
  if (!extension) throw invalidData({ image: "El archivo debe ser una imagen JPG, PNG o WebP." });

  const fileName = `${randomUUID()}.${extension}`;
  await mkdir(getEnv().UPLOAD_DIR, { recursive: true });
  await writeFile(resolvePath(fileName), bytes);
  return PUBLIC_PREFIX + fileName;
}

export async function readImage(fileName: string) {
  const extension = FILE_NAME.exec(fileName)?.[1] as ImageExtension | undefined;
  if (!extension) return null;
  try {
    return { bytes: await readFile(resolvePath(fileName)), contentType: IMAGE_CONTENT_TYPES[extension] };
  } catch {
    return null;
  }
}

/** Borra el archivo si es propio. Un fallo no interrumpe la operación: solo deja un archivo sin uso. */
export async function deleteImage(imageUrl: string | null) {
  if (!imageUrl?.startsWith(PUBLIC_PREFIX)) return;
  const fileName = imageUrl.slice(PUBLIC_PREFIX.length);
  if (!FILE_NAME.test(fileName)) return;
  await unlink(resolvePath(fileName)).catch((error) => console.error("No se pudo borrar la imagen:", error));
}
