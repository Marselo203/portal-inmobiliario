"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { PropertyImage } from "@/components/property-image";
import { Button, buttonStyles } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { apiRequest } from "@/lib/api-client";
import type { FieldErrors } from "@/lib/errors";
import { formatBob, formatRate } from "@/lib/format";
import { toFieldErrors } from "@/lib/validation";
import type { CategoryOption } from "@/modules/categories/service";
import type { PanelProperty } from "@/modules/properties/dto";
import { propertySchema, type ImageMode } from "@/modules/properties/schema";
import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/modules/uploads/constants";

type PropertyFormProps = {
  categories: CategoryOption[];
  /** Tasa vigente para estimar el precio; null si no se pudo obtener. */
  currentRate: string | null;
  property?: PanelProperty;
};

const IMAGE_MODE_LABELS: Record<ImageMode, string> = {
  keep: "Mantener la imagen actual",
  none: "Sin imagen",
  file: "Subir un archivo",
  url: "Usar una URL",
};

/** El servidor hace el cálculo definitivo al guardar; esto solo orienta al agente. */
function getPriceHint(priceUsd: string, currentRate: string | null, property?: PanelProperty) {
  const price = Number(priceUsd);
  if (!(price > 0)) return "Usa punto para los decimales.";
  if (property && price === Number(property.priceUsd)) return `Equivale a ${formatBob(property.priceBob)}.`;
  if (!currentRate) return "El precio en bolivianos se calculará al guardar.";
  return `Aproximadamente ${formatBob(String(price * Number(currentRate)))}, a ${formatRate(currentRate)} por dólar.`;
}

export function PropertyForm({ categories, currentRate, property }: PropertyFormProps) {
  const router = useRouter();
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [priceUsd, setPriceUsd] = useState(property?.priceUsd ?? "");
  const [imageMode, setImageMode] = useState<ImageMode>(property?.imageUrl ? "keep" : "none");

  const imageModes: ImageMode[] = property?.imageUrl ? ["keep", "file", "url", "none"] : ["none", "file", "url"];
  const cancelHref = property ? `/panel/propiedades/${property.id}` : "/panel";

  function validate(formData: FormData): FieldErrors {
    const { image, ...fields } = Object.fromEntries(formData);
    const parsed = propertySchema.safeParse(fields);
    const fieldErrors = parsed.success ? {} : toFieldErrors(parsed.error);
    if (imageMode === "file" && image instanceof File) {
      if (image.size === 0) fieldErrors.image = "Selecciona una imagen.";
      if (image.size > MAX_IMAGE_BYTES) fieldErrors.image = "La imagen no puede superar los 5 MB.";
    }
    return fieldErrors;
  }

  function showErrors(form: HTMLFormElement, fieldErrors: FieldErrors) {
    setErrors(fieldErrors);
    const firstInvalid = [...form.elements].find((element) => element.id && element.id in fieldErrors);
    if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const fieldErrors = validate(formData);
    showErrors(form, fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    setPending(true);
    const result = property
      ? await apiRequest<PanelProperty>(`/api/panel/properties/${property.id}`, "PUT", formData)
      : await apiRequest<PanelProperty>("/api/panel/properties", "POST", formData);

    if (!result.ok) {
      setPending(false);
      showErrors(form, result.error.fieldErrors ?? {});
      toast.error(result.error.message);
      return;
    }
    toast.success(property ? "Cambios guardados." : "Propiedad guardada como borrador.");
    router.push(`/panel/propiedades/${result.data.id}`);
    router.refresh();
  }

  return (
    <form
      onSubmit={handleSubmit}
      // Al corregir un campo desaparece su error.
      onChange={(event) => {
        const { id } = event.target as HTMLElement;
        setErrors((current) => ({ ...current, [id]: "" }));
      }}
      noValidate
      className="grid gap-5 rounded-2xl border bg-surface p-5 sm:grid-cols-2 sm:p-6"
    >
      <Field name="title" label="Título" error={errors.title} className="sm:col-span-2">
        {(control) => <Input {...control} defaultValue={property?.title} maxLength={150} />}
      </Field>

      <Field name="categoryId" label="Categoría" error={errors.categoryId}>
        {(control) => (
          <Select {...control} defaultValue={property?.category.id ?? ""}>
            <option value="" disabled>
              Selecciona una categoría
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field
        name="priceUsd"
        label="Precio (USD)"
        error={errors.priceUsd}
        hint={getPriceHint(priceUsd, currentRate, property)}
      >
        {(control) => (
          <Input
            {...control}
            inputMode="decimal"
            autoComplete="off"
            value={priceUsd}
            onChange={(event) => setPriceUsd(event.target.value)}
          />
        )}
      </Field>

      <Field name="city" label="Ciudad" error={errors.city}>
        {(control) => <Input {...control} defaultValue={property?.city} maxLength={80} />}
      </Field>
      <Field name="zone" label="Zona" error={errors.zone}>
        {(control) => <Input {...control} defaultValue={property?.zone} maxLength={120} />}
      </Field>

      <Field name="description" label="Descripción" error={errors.description} className="sm:col-span-2">
        {(control) => <Textarea {...control} defaultValue={property?.description} maxLength={5000} />}
      </Field>

      <Field name="imageMode" label="Imagen principal (opcional)">
        {(control) => (
          <Select
            {...control}
            value={imageMode}
            onChange={(event) => {
              setImageMode(event.target.value as ImageMode);
              setErrors({});
            }}
          >
            {imageModes.map((mode) => (
              <option key={mode} value={mode}>
                {IMAGE_MODE_LABELS[mode]}
              </option>
            ))}
          </Select>
        )}
      </Field>
      {imageMode === "file" && (
        <Field name="image" label="Archivo" error={errors.image} hint="JPG, PNG o WebP de hasta 5 MB.">
          {(control) => <Input {...control} type="file" accept={ACCEPTED_IMAGE_TYPES} className="py-2" />}
        </Field>
      )}
      {imageMode === "url" && (
        <Field name="image" label="URL de la imagen" error={errors.image} hint="Debe empezar con https://">
          {(control) => <Input {...control} name="imageUrl" type="url" maxLength={2048} placeholder="https://" />}
        </Field>
      )}
      {imageMode === "keep" && property && (
        <PropertyImage src={property.imageUrl} alt="Imagen actual" className="h-28 w-40 rounded-xl" />
      )}

      <div className="flex flex-wrap justify-end gap-2 border-t pt-5 sm:col-span-2">
        <Link href={cancelHref} className={buttonStyles({ variant: "outline" })}>
          Cancelar
        </Link>
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : property ? "Guardar cambios" : "Guardar borrador"}
        </Button>
      </div>
    </form>
  );
}
