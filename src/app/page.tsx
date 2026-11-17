import {
  StorefrontClient,
  type StorefrontInitialFilters,
} from "@/components/StorefrontClient";
import { getStorefrontBootstrap } from "@/lib/supabase/queries";

interface HomePageProps {
  searchParams: Promise<StorefrontInitialFilters>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [initialData, resolvedParams] = await Promise.all([
    getStorefrontBootstrap(),
    searchParams,
  ]);

  return (
    <StorefrontClient
      initialData={initialData}
      initialFilters={resolvedParams}
    />
  );
}
