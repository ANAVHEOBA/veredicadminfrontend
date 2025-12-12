// =============================================================================
// FEE TYPES
// =============================================================================

// Fee tier for volume-based discounts
export interface FeeTier {
  name: string;
  minVolume: number;        // In MIST
  minVolumeFormatted: string;
  feeBps: number;           // Fee in basis points
  makerRebateBps: number;   // Maker rebate in basis points
}

// On-chain fee tier (raw from Sui)
export interface FeeTierOnChain {
  name: string;
  min_volume: string;       // u64 as string
  fee_bps: number;
  maker_rebate_bps: number;
}

// On-chain fee registry (raw from Sui)
export interface FeeRegistryOnChain {
  id: string;
  admin: string;
  protocol_treasury: string;
  base_fee_bps: number;
  protocol_share_bps: number;
  creator_share_bps: number;
  referral_share_bps: number;
  maker_rebate_bps: number;
  tiers: FeeTierOnChain[];
  total_fees_collected: string;   // u64 as string
  paused: boolean;
}

// Transformed fee registry for UI
export interface FeeRegistry {
  id: string;
  admin: string;
  protocolTreasury: string;
  // Fee rates
  baseFeeBps: number;
  baseFeePercent: string;
  protocolShareBps: number;
  protocolSharePercent: string;
  creatorShareBps: number;
  creatorSharePercent: string;
  referralShareBps: number;
  referralSharePercent: string;
  makerRebateBps: number;
  makerRebatePercent: string;
  // Tiers
  tiers: FeeTier[];
  // Stats
  totalFeesCollected: number;
  totalFeesCollectedFormatted: string;
  // Status
  isPaused: boolean;
}

// =============================================================================
// ADMIN ACTION PARAMS
// =============================================================================

export interface SetBaseFeeParams {
  newFeeBps: number;  // 0-1000 (0-10%)
}

export interface SetProtocolShareParams {
  newShareBps: number;  // Must ensure total shares = 10000
}

export interface SetCreatorShareParams {
  newShareBps: number;
}

export interface SetReferralShareParams {
  newShareBps: number;
}

export interface SetMakerRebateParams {
  newRebateBps: number;  // 0-50 (0-0.5%)
}

export interface SetFeeTreasuryParams {
  newTreasury: string;
}

export interface AddFeeTierParams {
  name: string;
  minVolume: number;       // In MIST
  feeBps: number;
  makerRebateBps: number;
}

export interface UpdateFeeTierParams {
  tierIndex: number;
  name: string;
  minVolume: number;
  feeBps: number;
  makerRebateBps: number;
}

export interface RemoveFeeTierParams {
  tierIndex: number;
}

export interface AddFeeExemptionParams {
  address: string;
  reason: string;
}

export interface RemoveFeeExemptionParams {
  address: string;
}
