import "server-only";
import { parseInput, readFormData } from "@/lib/http";
import { MAX_IMAGE_BYTES } from "@/modules/uploads/constants";
import { propertySchema } from "./schema";

// Margen para los campos de texto que acompañan a la imagen.
const MAX_REQUEST_BYTES = MAX_IMAGE_BYTES + 1024 * 1024;

export async function readPropertyForm(request: Request) {
  const { image, ...fields } = Object.fromEntries(await readFormData(request, MAX_REQUEST_BYTES));
  return {
    input: parseInput(propertySchema, fields),
    file: image instanceof File ? image : null,
  };
}
