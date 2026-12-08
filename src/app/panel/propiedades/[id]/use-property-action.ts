"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";

type Action = {
  path?: "submit" | "approve" | "return";
  method?: "POST" | "DELETE";
  body?: object;
  successMessage: string;
  redirectTo?: string;
};

/** Ejecuta una acción sobre la propiedad y actualiza la página con el nuevo estado. */
export function usePropertyAction(propertyId: string) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function run({ path, method = "POST", body, successMessage, redirectTo }: Action) {
    setPending(true);
    const url = `/api/panel/properties/${propertyId}${path ? `/${path}` : ""}`;
    const result = await apiRequest<unknown>(url, method, body);
    setPending(false);

    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }
    toast.success(successMessage);
    if (redirectTo) router.push(redirectTo);
    router.refresh();
  }

  return { run, pending };
}
