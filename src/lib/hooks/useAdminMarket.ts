'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSuiClient, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { useMemo, useCallback } from 'react';
import { AdminMarketService } from '@/services/admin-market.service';
import type {
  Market,
  MarketRegistry,
  MarketFilters,
  MarketSortBy,
  ResolveMarketParams,
  VoidMarketParams,
  SetCreationFeeParams,
  SetTreasuryParams,
} from '@/types/market';

// =============================================================================
// QUERY KEYS
// =============================================================================

const QUERY_KEYS = {
  registry: ['admin', 'registry'] as const,
  markets: ['admin', 'markets'] as const,
  market: (id: string) => ['admin', 'market', id] as const,
};

// =============================================================================
// SERVICE HOOK
// =============================================================================

function useAdminMarketService() {
  const client = useSuiClient();
  return useMemo(() => new AdminMarketService(client), [client]);
}

function useAdminMarketServiceWithSigner() {
  const client = useSuiClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMemo(
    () => new AdminMarketService(client).withSigner(signAndExecute),
    [client, signAndExecute]
  );
}

// =============================================================================
// INVALIDATION HOOK
// =============================================================================

export function useInvalidateAdminMarkets() {
  const queryClient = useQueryClient();

  const invalidateRegistry = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.registry });
  }, [queryClient]);

  const invalidateAll = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.markets });
  }, [queryClient]);

  const invalidateMarket = useCallback(
    (marketId: string) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.market(marketId) });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.markets });
    },
    [queryClient]
  );

  return { invalidateRegistry, invalidateAll, invalidateMarket };
}

// =============================================================================
// READ HOOKS
// =============================================================================

/**
 * Hook to fetch market registry
 */
export function useMarketRegistry() {
  const service = useAdminMarketService();

  return useQuery<MarketRegistry | null>({
    queryKey: QUERY_KEYS.registry,
    queryFn: () => service.getRegistry(),
    staleTime: 30_000, // 30 seconds
  });
}

/**
 * Hook to fetch all markets
 */
export function useMarkets(options?: {
  filters?: MarketFilters;
  sortBy?: MarketSortBy;
  limit?: number;
}) {
  const service = useAdminMarketService();

  return useQuery<Market[]>({
    queryKey: [...QUERY_KEYS.markets, options],
    queryFn: () => service.getMarkets(options),
    staleTime: 30_000,
  });
}

/**
 * Hook to fetch a single market
 */
export function useMarket(marketId: string | undefined) {
  const service = useAdminMarketService();

  return useQuery<Market | null>({
    queryKey: QUERY_KEYS.market(marketId || ''),
    queryFn: () => (marketId ? service.getMarket(marketId) : null),
    enabled: !!marketId,
    staleTime: 30_000,
  });
}

// =============================================================================
// ADMIN WRITE HOOKS
// =============================================================================

/**
 * Hook to resolve a market (Admin only)
 */
export function useResolveMarket() {
  const service = useAdminMarketServiceWithSigner();
  const { invalidateMarket, invalidateRegistry } = useInvalidateAdminMarkets();

  const mutation = useMutation({
    mutationFn: (params: ResolveMarketParams) => service.resolveMarket(params),
    onSuccess: (result, variables) => {
      if (result.success) {
        invalidateMarket(variables.marketId);
        invalidateRegistry();
      }
    },
  });

  return {
    resolveMarket: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to void a market (Admin only)
 */
export function useVoidMarket() {
  const service = useAdminMarketServiceWithSigner();
  const { invalidateMarket, invalidateRegistry } = useInvalidateAdminMarkets();

  const mutation = useMutation({
    mutationFn: (params: VoidMarketParams) => service.voidMarket(params),
    onSuccess: (result, variables) => {
      if (result.success) {
        invalidateMarket(variables.marketId);
        invalidateRegistry();
      }
    },
  });

  return {
    voidMarket: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to set creation fee (Admin only)
 */
export function useSetCreationFee() {
  const service = useAdminMarketServiceWithSigner();
  const { invalidateRegistry } = useInvalidateAdminMarkets();

  const mutation = useMutation({
    mutationFn: (params: SetCreationFeeParams) => service.setCreationFee(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidateRegistry();
      }
    },
  });

  return {
    setCreationFee: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to set treasury address (Admin only)
 */
export function useSetTreasury() {
  const service = useAdminMarketServiceWithSigner();
  const { invalidateRegistry } = useInvalidateAdminMarkets();

  const mutation = useMutation({
    mutationFn: (params: SetTreasuryParams) => service.setTreasury(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidateRegistry();
      }
    },
  });

  return {
    setTreasury: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to pause platform (Admin only)
 */
export function usePausePlatform() {
  const service = useAdminMarketServiceWithSigner();
  const { invalidateRegistry } = useInvalidateAdminMarkets();

  const mutation = useMutation({
    mutationFn: () => service.pause(),
    onSuccess: (result) => {
      if (result.success) {
        invalidateRegistry();
      }
    },
  });

  return {
    pause: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to unpause platform (Admin only)
 */
export function useUnpausePlatform() {
  const service = useAdminMarketServiceWithSigner();
  const { invalidateRegistry } = useInvalidateAdminMarkets();

  const mutation = useMutation({
    mutationFn: () => service.unpause(),
    onSuccess: (result) => {
      if (result.success) {
        invalidateRegistry();
      }
    },
  });

  return {
    unpause: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

// =============================================================================
// COMBINED HOOK
// =============================================================================

/**
 * Combined hook with all admin market actions
 */
export function useAdminMarketActions() {
  const resolve = useResolveMarket();
  const voidMarket = useVoidMarket();
  const setFee = useSetCreationFee();
  const setTreasury = useSetTreasury();
  const pause = usePausePlatform();
  const unpause = useUnpausePlatform();

  return {
    // Resolve
    resolveMarket: resolve.resolveMarket,
    isResolving: resolve.isLoading,
    resolveError: resolve.error,

    // Void
    voidMarket: voidMarket.voidMarket,
    isVoiding: voidMarket.isLoading,
    voidError: voidMarket.error,

    // Set Fee
    setCreationFee: setFee.setCreationFee,
    isSettingFee: setFee.isLoading,
    setFeeError: setFee.error,

    // Set Treasury
    setTreasury: setTreasury.setTreasury,
    isSettingTreasury: setTreasury.isLoading,
    setTreasuryError: setTreasury.error,

    // Pause
    pause: pause.pause,
    isPausing: pause.isLoading,
    pauseError: pause.error,

    // Unpause
    unpause: unpause.unpause,
    isUnpausing: unpause.isLoading,
    unpauseError: unpause.error,

    // Global loading state
    isLoading:
      resolve.isLoading ||
      voidMarket.isLoading ||
      setFee.isLoading ||
      setTreasury.isLoading ||
      pause.isLoading ||
      unpause.isLoading,
  };
}
