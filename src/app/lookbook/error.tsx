"use client";

import { useEffect } from "react";
import { RouteErrorFallback } from "@/components/ui/RouteErrorFallback";

interface LookbookErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function LookbookError({ error, reset }: LookbookErrorProps) {
  useEffect(() => {
    console.error("Error cargando /lookbook:", error);
  }, [error]);

  return (
    <RouteErrorFallback
      tone="light"
      heading="No pudimos preparar la pasarela del Lookbook"
      description="Ocurrió un problema momentáneo cargando los conjuntos completos. Puedes reintentar ahora o explorar el catálogo completo."
      retryLabel="Reintentar Lookbook"
      secondaryHref="/catalogo"
      secondaryLabel="Ir al catálogo"
      onRetry={reset}
    />
  );
}
