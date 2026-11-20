"use client";

import { useEffect } from "react";
import { RouteErrorFallback } from "@/components/ui/RouteErrorFallback";

interface ProductErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ProductError({ error, reset }: ProductErrorProps) {
  useEffect(() => {
    console.error("Error cargando ficha de producto:", error);
  }, [error]);

  return (
    <RouteErrorFallback
      tone="dark"
      heading="No pudimos cargar esta pieza"
      description="Hubo un inconveniente temporal consultando los detalles del producto. Reintenta ahora o explora el catálogo disponible."
      retryLabel="Reintentar pieza"
      secondaryHref="/catalogo"
      secondaryLabel="Ver catálogo"
      onRetry={reset}
    />
  );
}
