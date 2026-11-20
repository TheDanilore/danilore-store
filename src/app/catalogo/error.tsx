"use client";

import { useEffect } from "react";
import { RouteErrorFallback } from "@/components/ui/RouteErrorFallback";

interface CatalogoErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function CatalogoError({ error, reset }: CatalogoErrorProps) {
  useEffect(() => {
    console.error("Error cargando /catalogo:", error);
  }, [error]);

  return (
    <RouteErrorFallback
      tone="light"
      heading="No pudimos cargar el catálogo en este momento"
      description="Ocurrió un inconveniente temporal al consultar el inventario. Intenta recargar o vuelve a la portada del estudio."
      retryLabel="Reintentar catálogo"
      secondaryHref="/"
      secondaryLabel="Volver al inicio"
      onRetry={reset}
    />
  );
}
