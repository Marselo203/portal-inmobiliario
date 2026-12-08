"use client";

import { Button } from "@/components/ui/button";
import { MessagePage } from "@/components/ui/message-page";

export default function ErrorPage() {
  return (
    <MessagePage title="No se pudo cargar la página" description="Ocurrió un error inesperado. Inténtalo de nuevo.">
      {/* reset() no vuelve a pedir los datos al servidor; recargar sí. */}
      <Button onClick={() => window.location.reload()}>Reintentar</Button>
    </MessagePage>
  );
}
