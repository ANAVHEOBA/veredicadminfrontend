'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSuiClient, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { useMemo, useCallback } from 'react';
import { AdminOracleService } from '@/services/admin-oracle.service';
import { useOracleAuth } from '@/providers/AdminAuthProvider';
import type {
  OracleRegistry,
  ResolutionRequest,
  RegisterProviderParams,
  UpdateProviderParams,
  DeactivateProviderParams,
  SetDefaultBondParams,
  SetDefaultDisputeWindowParams,
  FinalizeDisputedParams,
  ResolvePriceFeedParams,
  EmergencyOverrideParams,
  EmergencyVoidParams,
} from '@/types/oracle';

// =============================================================================
// QUERY KEYS
// =============================================================================

const QUERY_KEYS = {
  oracleRegistry: ['admin', 'oracle', 'registry'] as const,
  resolutionRequests: ['admin', 'oracle', 'requests'] as const,
};

// =============================================================================
// SERVICE HOOK
// =============================================================================

function useAdminOracleService() {
  const client = useSuiClient();
  const { oracleAdminCapId } = useOracleAuth();
  return useMemo(
    () => new AdminOracleService(client, oracleAdminCapId || undefined),
    [client, oracleAdminCapId]
  );
}

function useAdminOracleServiceWithSigner() {
  const client = useSuiClient();
  const { oracleAdminCapId } = useOracleAuth();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMemo(() => {
    const service = new AdminOracleService(client, oracleAdminCapId || undefined);
    return service.withSigner(signAndExecute);
  }, [client, oracleAdminCapId, signAndExecute]);
}

// =============================================================================
// INVALIDATION HOOK
// =============================================================================

export function useInvalidateOracleRegistry() {
  const queryClient = useQueryClient();

  const invalidate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.oracleRegistry });
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.resolutionRequests });
  }, [queryClient]);

  return { invalidate };
}

// =============================================================================
// READ HOOKS
// =============================================================================

/**
 * Hook to fetch oracle registry
 */
export function useOracleRegistry() {
  const service = useAdminOracleService();

  return useQuery<OracleRegistry | null>({
    queryKey: QUERY_KEYS.oracleRegistry,
    queryFn: () => service.getOracleRegistry(),
    staleTime: 30_000,
  });
}

/**
 * Hook to fetch resolution requests
 */
export function useResolutionRequests() {
  const service = useAdminOracleService();

  return useQuery<ResolutionRequest[]>({
    queryKey: QUERY_KEYS.resolutionRequests,
    queryFn: () => service.getResolutionRequests(),
    staleTime: 30_000,
  });
}

// =============================================================================
// ADMIN WRITE HOOKS
// =============================================================================

/**
 * Hook to register a provider
 */
export function useRegisterProvider() {
  const service = useAdminOracleServiceWithSigner();
  const { invalidate } = useInvalidateOracleRegistry();

  const mutation = useMutation({
    mutationFn: (params: RegisterProviderParams) => service.registerProvider(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    registerProvider: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to update a provider
 */
export function useUpdateProvider() {
  const service = useAdminOracleServiceWithSigner();
  const { invalidate } = useInvalidateOracleRegistry();

  const mutation = useMutation({
    mutationFn: (params: UpdateProviderParams) => service.updateProvider(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    updateProvider: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to deactivate a provider
 */
export function useDeactivateProvider() {
  const service = useAdminOracleServiceWithSigner();
  const { invalidate } = useInvalidateOracleRegistry();

  const mutation = useMutation({
    mutationFn: (params: DeactivateProviderParams) => service.deactivateProvider(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    deactivateProvider: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to set default bond
 */
export function useSetDefaultBond() {
  const service = useAdminOracleServiceWithSigner();
  const { invalidate } = useInvalidateOracleRegistry();

  const mutation = useMutation({
    mutationFn: (params: SetDefaultBondParams) => service.setDefaultBond(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    setDefaultBond: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to set default dispute window
 */
export function useSetDefaultDisputeWindow() {
  const service = useAdminOracleServiceWithSigner();
  const { invalidate } = useInvalidateOracleRegistry();

  const mutation = useMutation({
    mutationFn: (params: SetDefaultDisputeWindowParams) => service.setDefaultDisputeWindow(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    setDefaultDisputeWindow: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to finalize disputed resolution
 */
export function useFinalizeDisputed() {
  const service = useAdminOracleServiceWithSigner();
  const { invalidate } = useInvalidateOracleRegistry();

  const mutation = useMutation({
    mutationFn: (params: FinalizeDisputedParams) => service.finalizeDisputed(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    finalizeDisputed: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to resolve by price feed
 */
export function useResolvePriceFeed() {
  const service = useAdminOracleServiceWithSigner();
  const { invalidate } = useInvalidateOracleRegistry();

  const mutation = useMutation({
    mutationFn: (params: ResolvePriceFeedParams) => service.resolvePriceFeed(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    resolvePriceFeed: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook for emergency override
 */
export function useEmergencyOverride() {
  const service = useAdminOracleServiceWithSigner();
  const { invalidate } = useInvalidateOracleRegistry();

  const mutation = useMutation({
    mutationFn: (params: EmergencyOverrideParams) => service.emergencyOverride(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    emergencyOverride: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook for emergency void
 */
export function useEmergencyVoid() {
  const service = useAdminOracleServiceWithSigner();
  const { invalidate } = useInvalidateOracleRegistry();

  const mutation = useMutation({
    mutationFn: (params: EmergencyVoidParams) => service.emergencyVoid(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    emergencyVoid: mutation.mutateAsync,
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
 * Combined hook with all admin oracle actions
 */
export function useAdminOracleActions() {
  const registerProvider = useRegisterProvider();
  const updateProvider = useUpdateProvider();
  const deactivateProvider = useDeactivateProvider();
  const setDefaultBond = useSetDefaultBond();
  const setDefaultDisputeWindow = useSetDefaultDisputeWindow();
  const finalizeDisputed = useFinalizeDisputed();
  const resolvePriceFeed = useResolvePriceFeed();
  const emergencyOverride = useEmergencyOverride();
  const emergencyVoid = useEmergencyVoid();

  return {
    // Provider management
    registerProvider: registerProvider.registerProvider,
    isRegisteringProvider: registerProvider.isLoading,
    registerProviderError: registerProvider.error,

    updateProvider: updateProvider.updateProvider,
    isUpdatingProvider: updateProvider.isLoading,
    updateProviderError: updateProvider.error,

    deactivateProvider: deactivateProvider.deactivateProvider,
    isDeactivatingProvider: deactivateProvider.isLoading,
    deactivateProviderError: deactivateProvider.error,

    // Settings
    setDefaultBond: setDefaultBond.setDefaultBond,
    isSettingDefaultBond: setDefaultBond.isLoading,
    defaultBondError: setDefaultBond.error,

    setDefaultDisputeWindow: setDefaultDisputeWindow.setDefaultDisputeWindow,
    isSettingDisputeWindow: setDefaultDisputeWindow.isLoading,
    disputeWindowError: setDefaultDisputeWindow.error,

    // Resolution
    finalizeDisputed: finalizeDisputed.finalizeDisputed,
    isFinalizingDisputed: finalizeDisputed.isLoading,
    finalizeDisputedError: finalizeDisputed.error,

    resolvePriceFeed: resolvePriceFeed.resolvePriceFeed,
    isResolvingPriceFeed: resolvePriceFeed.isLoading,
    resolvePriceFeedError: resolvePriceFeed.error,

    // Emergency
    emergencyOverride: emergencyOverride.emergencyOverride,
    isEmergencyOverriding: emergencyOverride.isLoading,
    emergencyOverrideError: emergencyOverride.error,

    emergencyVoid: emergencyVoid.emergencyVoid,
    isEmergencyVoiding: emergencyVoid.isLoading,
    emergencyVoidError: emergencyVoid.error,

    // Global loading state
    isLoading:
      registerProvider.isLoading ||
      updateProvider.isLoading ||
      deactivateProvider.isLoading ||
      setDefaultBond.isLoading ||
      setDefaultDisputeWindow.isLoading ||
      finalizeDisputed.isLoading ||
      resolvePriceFeed.isLoading ||
      emergencyOverride.isLoading ||
      emergencyVoid.isLoading,
  };
}
