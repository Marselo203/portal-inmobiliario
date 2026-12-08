import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/current-user";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/panel");
  return (
    <div className="mx-auto mt-6 max-w-sm rounded-2xl border bg-surface p-6">
      <h1 className="text-2xl font-bold">Iniciar sesión</h1>
      <p className="mt-1 mb-5 text-sm text-muted-foreground">Acceso para agentes y supervisores.</p>
      <LoginForm />
    </div>
  );
}
