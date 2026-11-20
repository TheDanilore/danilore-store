"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { CategoryRow, ProductWithDetails } from "@/types/database";

interface CatalogContextValue {
  categories: CategoryRow[];
  products: ProductWithDetails[];
}

const CatalogContext = createContext<CatalogContextValue>({
  categories: [],
  products: [],
});

export function CatalogProvider({
  categories,
  products,
  children,
}: {
  categories: CategoryRow[];
  products: ProductWithDetails[];
  children: ReactNode;
}) {
  const value = useMemo(
    () => ({ categories, products }),
    [categories, products]
  );

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  return useContext(CatalogContext);
}
