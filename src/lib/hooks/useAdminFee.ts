'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSuiClient, useSignAndExecuteTransaction } from '@mysten/dapp-kit';
import { useMemo, useCallback } from 'react';
import { AdminFeeService } from '@/services/admin-fee.service';
import { useFeeAuth } from '@/providers/AdminAuthProvider';
import type {
  FeeRegistry,
  SetBaseFeeParams,
  SetProtocolShareParams,
  SetCreatorShareParams,
  SetReferralShareParams,
  SetMakerRebateParams,
  SetFeeTreasuryParams,
  AddFeeTierParams,
  UpdateFeeTierParams,
  RemoveFeeTierParams,
  AddFeeExemptionParams,
  RemoveFeeExemptionParams,
} from '@/types/fee';

// =============================================================================
// QUERY KEYS
// =============================================================================

const QUERY_KEYS = {
  feeRegistry: ['admin', 'fee', 'registry'] as const,
};

// =============================================================================
// SERVICE HOOK
// =============================================================================

function useAdminFeeService() {
  const client = useSuiClient();
  const { feeAdminCapId } = useFeeAuth();
  return useMemo(
    () => new AdminFeeService(client, feeAdminCapId || undefined),
    [client, feeAdminCapId]
  );
}

function useAdminFeeServiceWithSigner() {
  const client = useSuiClient();
  const { feeAdminCapId } = useFeeAuth();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransaction();

  return useMemo(() => {
    const service = new AdminFeeService(client, feeAdminCapId || undefined);
    return service.withSigner(signAndExecute);
  }, [client, feeAdminCapId, signAndExecute]);
}

// =============================================================================
// INVALIDATION HOOK
// =============================================================================

export function useInvalidateFeeRegistry() {
  const queryClient = useQueryClient();

  const invalidate = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.feeRegistry });
  }, [queryClient]);

  return { invalidate };
}

// =============================================================================
// READ HOOKS
// =============================================================================

/**
 * Hook to fetch fee registry
 */
export function useFeeRegistry() {
  const service = useAdminFeeService();

  return useQuery<FeeRegistry | null>({
    queryKey: QUERY_KEYS.feeRegistry,
    queryFn: () => service.getFeeRegistry(),
    staleTime: 30_000, // 30 seconds
  });
}

// =============================================================================
// ADMIN WRITE HOOKS
// =============================================================================

/**
 * Hook to set base trading fee (FeeAdmin only)
 */
export function useSetBaseFee() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: (params: SetBaseFeeParams) => service.setBaseFee(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    setBaseFee: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to set protocol share (FeeAdmin only)
 */
export function useSetProtocolShare() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: (params: SetProtocolShareParams) => service.setProtocolShare(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    setProtocolShare: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to set creator share (FeeAdmin only)
 */
export function useSetCreatorShare() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: (params: SetCreatorShareParams) => service.setCreatorShare(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    setCreatorShare: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to set referral share (FeeAdmin only)
 */
export function useSetReferralShare() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: (params: SetReferralShareParams) => service.setReferralShare(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    setReferralShare: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to set maker rebate (FeeAdmin only)
 */
export function useSetMakerRebate() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: (params: SetMakerRebateParams) => service.setMakerRebate(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    setMakerRebate: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to set fee treasury (FeeAdmin only)
 */
export function useSetFeeTreasury() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: (params: SetFeeTreasuryParams) => service.setTreasury(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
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
 * Hook to add fee tier (FeeAdmin only)
 */
export function useAddFeeTier() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: (params: AddFeeTierParams) => service.addFeeTier(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    addFeeTier: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to update fee tier (FeeAdmin only)
 */
export function useUpdateFeeTier() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: (params: UpdateFeeTierParams) => service.updateFeeTier(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    updateFeeTier: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to remove fee tier (FeeAdmin only)
 */
export function useRemoveFeeTier() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: (params: RemoveFeeTierParams) => service.removeFeeTier(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    removeFeeTier: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to add fee exemption (FeeAdmin only)
 */
export function useAddFeeExemption() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: (params: AddFeeExemptionParams) => service.addFeeExemption(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    addFeeExemption: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to remove fee exemption (FeeAdmin only)
 */
export function useRemoveFeeExemption() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: (params: RemoveFeeExemptionParams) => service.removeFeeExemption(params),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    removeFeeExemption: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to pause fee collection (FeeAdmin only)
 */
export function usePauseFees() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: () => service.pauseFees(),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    pauseFees: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.data?.error || mutation.error,
    isSuccess: mutation.data?.success,
    data: mutation.data,
    reset: mutation.reset,
  };
}

/**
 * Hook to unpause fee collection (FeeAdmin only)
 */
export function useUnpauseFees() {
  const service = useAdminFeeServiceWithSigner();
  const { invalidate } = useInvalidateFeeRegistry();

  const mutation = useMutation({
    mutationFn: () => service.unpauseFees(),
    onSuccess: (result) => {
      if (result.success) {
        invalidate();
      }
    },
  });

  return {
    unpauseFees: mutation.mutateAsync,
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
 * Combined hook with all admin fee actions
 */
export function useAdminFeeActions() {
  const setBaseFee = useSetBaseFee();
  const setProtocolShare = useSetProtocolShare();
  const setCreatorShare = useSetCreatorShare();
  const setReferralShare = useSetReferralShare();
  const setMakerRebate = useSetMakerRebate();
  const setTreasury = useSetFeeTreasury();
  const addTier = useAddFeeTier();
  const updateTier = useUpdateFeeTier();
  const removeTier = useRemoveFeeTier();
  const addExemption = useAddFeeExemption();
  const removeExemption = useRemoveFeeExemption();
  const pause = usePauseFees();
  const unpause = useUnpauseFees();

  return {
    // Base Fee
    setBaseFee: setBaseFee.setBaseFee,
    isSettingBaseFee: setBaseFee.isLoading,
    baseFeeError: setBaseFee.error,

    // Protocol Share
    setProtocolShare: setProtocolShare.setProtocolShare,
    isSettingProtocolShare: setProtocolShare.isLoading,
    protocolShareError: setProtocolShare.error,

    // Creator Share
    setCreatorShare: setCreatorShare.setCreatorShare,
    isSettingCreatorShare: setCreatorShare.isLoading,
    creatorShareError: setCreatorShare.error,

    // Referral Share
    setReferralShare: setReferralShare.setReferralShare,
    isSettingReferralShare: setReferralShare.isLoading,
    referralShareError: setReferralShare.error,

    // Maker Rebate
    setMakerRebate: setMakerRebate.setMakerRebate,
    isSettingMakerRebate: setMakerRebate.isLoading,
    makerRebateError: setMakerRebate.error,

    // Treasury
    setTreasury: setTreasury.setTreasury,
    isSettingTreasury: setTreasury.isLoading,
    treasuryError: setTreasury.error,

    // Fee Tiers
    addFeeTier: addTier.addFeeTier,
    isAddingTier: addTier.isLoading,
    addTierError: addTier.error,

    updateFeeTier: updateTier.updateFeeTier,
    isUpdatingTier: updateTier.isLoading,
    updateTierError: updateTier.error,

    removeFeeTier: removeTier.removeFeeTier,
    isRemovingTier: removeTier.isLoading,
    removeTierError: removeTier.error,

    // Exemptions
    addFeeExemption: addExemption.addFeeExemption,
    isAddingExemption: addExemption.isLoading,
    addExemptionError: addExemption.error,

    removeFeeExemption: removeExemption.removeFeeExemption,
    isRemovingExemption: removeExemption.isLoading,
    removeExemptionError: removeExemption.error,

    // Pause/Unpause
    pauseFees: pause.pauseFees,
    isPausingFees: pause.isLoading,
    pauseError: pause.error,

    unpauseFees: unpause.unpauseFees,
    isUnpausingFees: unpause.isLoading,
    unpauseError: unpause.error,

    // Global loading state
    isLoading:
      setBaseFee.isLoading ||
      setProtocolShare.isLoading ||
      setCreatorShare.isLoading ||
      setReferralShare.isLoading ||
      setMakerRebate.isLoading ||
      setTreasury.isLoading ||
      addTier.isLoading ||
      updateTier.isLoading ||
      removeTier.isLoading ||
      addExemption.isLoading ||
      removeExemption.isLoading ||
      pause.isLoading ||
      unpause.isLoading,
  };
}
