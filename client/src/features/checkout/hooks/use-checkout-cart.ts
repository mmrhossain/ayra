"use client";
import { useQuery, type QueryClient } from "@tanstack/react-query";
import { fetchMyCart } from "@/features/checkout/api";
import { useStorefrontOwner } from "@/hooks/useStorefrontCounts";

export const checkoutCartQueryKey = (ownerId: string | null) =>
  ["checkout-cart", ownerId] as const;

const checkoutCartCacheOptions = (ownerId: string, staleTime: number) => ({
  queryKey: checkoutCartQueryKey(ownerId),
  queryFn: fetchMyCart,
  staleTime,
  gcTime: 30_000,
});

export function prefetchCheckoutCart(queryClient: QueryClient, ownerId: string) {
  return queryClient.prefetchQuery(checkoutCartCacheOptions(ownerId, 3_000));
}

export function refreshCheckoutCart(queryClient: QueryClient, ownerId: string) {
  return queryClient.fetchQuery(checkoutCartCacheOptions(ownerId, 0));
}

// Mounted checkout consumers share one read. The cart is retained briefly so
// navigation prefetch can render immediately; order placement stays server-authoritative.
export function useCheckoutCart() {
  const { ownerId, ownerReady } = useStorefrontOwner();
  return useQuery({
    queryKey: checkoutCartQueryKey(ownerId),
    queryFn: fetchMyCart,
    enabled: ownerReady && Boolean(ownerId),
    staleTime: 3_000,
    gcTime: 30_000,
    refetchOnMount: true,
    refetchOnWindowFocus: false,
    retry: false,
  });
}
