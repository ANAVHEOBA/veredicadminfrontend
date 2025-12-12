// =============================================================================
// MARKET TYPES
// =============================================================================

// Market status enum values from contract
export type MarketStatus = 'open' | 'trading_ended' | 'resolved' | 'voided';

// Resolution type enum values
export type ResolutionType = 'admin' | 'oracle';

// Market outcome
export type MarketOutcome = 'yes' | 'no' | null;

// On-chain market data (raw from Sui)
export interface MarketOnChain {
  id: string;
  market_id: number;
  question: string;
  description: string;
  image_url: string;
  category: string;
  tags: string[];
  outcome_yes_label: string;
  outcome_no_label: string;
  created_at: number;
  end_time: number;
  resolution_time: number;
  timeframe: string;
  resolution_type: number;
  resolution_source: string;
  winning_outcome: number;
  resolved_at: number;
  resolver: string;
  total_volume: number;
  total_collateral: number;
  fee_bps: number;
  status: number;
  creator: string;
}

// Transformed market for UI
export interface Market {
  id: string;
  marketId: number;
  title: string;
  description: string;
  creator: string;
  resolutionType: ResolutionType;
  status: MarketStatus;
  outcome: MarketOutcome;
  endTime: Date;
  resolvedAt: Date | null;
  createdAt: Date;
  volume: string;
  volumeRaw: number;
  category: string;
  image: string;
  outcomeYesLabel: string;
  outcomeNoLabel: string;
  totalCollateral: number;
  feeBps: number;
}

// Market registry on-chain
export interface MarketRegistryOnChain {
  id: string;
  market_count: number;
  total_volume: number;
  total_collateral: number;
  creation_fee: number;
  treasury: string;
  paused: boolean;
}

// Transformed registry for UI
export interface MarketRegistry {
  id: string;
  marketCount: number;
  totalVolume: number;
  totalVolumeFormatted: string;
  totalCollateral: number;
  creationFee: number;
  creationFeeFormatted: string;
  treasury: string;
  isPaused: boolean;
}

// =============================================================================
// ADMIN ACTION PARAMS
// =============================================================================

export interface ResolveMarketParams {
  marketId: string;
  outcome: 'yes' | 'no';
}

export interface VoidMarketParams {
  marketId: string;
  reason: string;
}

export interface SetCreationFeeParams {
  newFee: number; // In MIST (1 SUI = 1_000_000_000 MIST)
}

export interface SetTreasuryParams {
  newTreasury: string;
}

// =============================================================================
// FILTER & SORT
// =============================================================================

export interface MarketFilters {
  status?: MarketStatus | MarketStatus[];
  creator?: string;
  resolutionType?: ResolutionType;
  category?: string;
  search?: string;
}

export type MarketSortBy = 'newest' | 'ending_soon' | 'volume' | 'trending';
