import Link from "next/link";
import { getCurrentUser } from "@/modules/auth/current-user";
import { LogoutButton } from "./logout-button";

const linkStyles = "rounded-xl px-3 py-2 text-sm font-semibold hover:bg-background/60";

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <header className="bg-adobe">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 font-heading text-xl font-bold">
          <svg viewBox="0 0 34 34" className="size-8" aria-hidden>
            <path d="M1 15 11 5l10 10v17H1Z" className="fill-primary" />
            <path d="M21 12h12v20H21Z" className="fill-sun" />
            <path d="M8 22h6v10H8Z" className="fill-adobe" />
          </svg>
          Portal Inmobiliario
        </Link>
        <nav aria-label="Principal" className="-mx-3 flex items-center gap-1">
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
