"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();

  async function logout() {
    const result = await apiRequest("/api/auth/logout", "POST");
    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <button type="button" className={className} onClick={logout}>
      Cerrar sesión
    </button>
  );
}
