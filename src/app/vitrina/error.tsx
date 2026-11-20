"use client";

import { useEffect } from "react";
import { RouteErrorFallback } from "@/components/ui/RouteErrorFallback";

interface VitrinaErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function VitrinaError({ error, reset }: VitrinaErrorProps) {
  useEffect(() => {
    console.error("Error cargando /vitrina:", error);
  }, [error]);

  return (
    <RouteErrorFallback
      tone="dark"
      heading="No pudimos iluminar la vitrina en este momento"
      description="Ocurrió un inconveniente temporal al cargar las piezas de exhibición. Puedes reintentar ahora o explorar el catálogo completo."
      retryLabel="Reintentar vitrina"
      secondaryHref="/catalogo"
      secondaryLabel="Ir al catálogo"
      onRetry={reset}
    />
  );
}
