import { Building2 } from "lucide-react";
import Link from "next/link";
import { getCurrentUser } from "@/modules/auth/current-user";
import { LogoutButton } from "./logout-button";

const linkStyles = "rounded-md px-3 py-2 text-sm font-semibold hover:bg-white/10";

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <header className="bg-primary text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <Building2 className="size-6" aria-hidden />
          Portal Inmobiliario
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-1">
          <Link href="/" className={linkStyles}>
            Propiedades
          </Link>
          {user ? (
            <>
              <Link href="/panel" className={linkStyles}>
                Panel
              </Link>
              <LogoutButton className={linkStyles} />
            </>
          ) : (
            <Link href="/login" className={linkStyles}>
              Iniciar sesión
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
