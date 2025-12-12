// =============================================================================
// ORACLE TYPES
// =============================================================================

// Request status
export type RequestStatus = 'pending' | 'proposed' | 'disputed' | 'finalized' | 'cancelled';

// Provider types
export type ProviderType = 'optimistic' | 'price_feed' | 'api';

// Price comparison types
export type ComparisonType = 'greater' | 'less' | 'equal' | 'greater_or_equal' | 'less_or_equal';

// Outcome type
export type OracleOutcome = 'yes' | 'no' | null;

// =============================================================================
// ORACLE PROVIDER
// =============================================================================

export interface OracleProviderOnChain {
  name: string;
  provider_type: number;
  is_active: boolean;
  min_bond: string;          // u64 as string
  dispute_window: string;    // u64 as string (ms)
  total_resolutions: string; // u64 as string
}

export interface OracleProvider {
  name: string;
  providerType: ProviderType;
  providerTypeRaw: number;
  isActive: boolean;
  minBond: number;
  minBondFormatted: string;
  disputeWindow: number;           // in ms
  disputeWindowFormatted: string;  // e.g., "2 hours"
  totalResolutions: number;
}

// =============================================================================
// ORACLE REGISTRY
// =============================================================================

export interface OracleRegistryOnChain {
  id: string;
  admin: string;
  default_bond: string;           // u64 as string
  default_dispute_window: string; // u64 as string (ms)
  total_requests: string;         // u64 as string
}

export interface OracleRegistry {
  id: string;
  admin: string;
  defaultBond: number;
  defaultBondFormatted: string;
  defaultDisputeWindow: number;         // in ms
  defaultDisputeWindowFormatted: string;
  totalRequests: number;
  providers: OracleProvider[];
}

// =============================================================================
// RESOLUTION REQUEST
// =============================================================================

export interface ResolutionRequestOnChain {
  id: string;
  request_id: string;        // u64 as string
  market_id: string;         // u64 as string
  oracle_source: string;
  requester: string;
  requester_bond: string;    // Balance value
  request_time: string;      // u64 as string (ms)
  status: number;
  proposed_outcome: number;
  proposer: string;
  proposer_bond: string;
  proposal_time: string;
  dispute_deadline: string;
  disputer: string;
  disputer_bond: string;
  final_outcome: number;
  resolved_time: string;
}

export interface ResolutionRequest {
  id: string;
  requestId: number;
  marketId: number;
  oracleSource: string;
  requester: string;
  requesterBond: number;
  requesterBondFormatted: string;
  requestTime: Date;
  status: RequestStatus;
  statusRaw: number;
  proposedOutcome: OracleOutcome;
  proposer: string;
  proposerBond: number;
  proposerBondFormatted: string;
  proposalTime: Date | null;
  disputeDeadline: Date | null;
  disputer: string;
  disputerBond: number;
  disputerBondFormatted: string;
  finalOutcome: OracleOutcome;
  resolvedTime: Date | null;
  // Computed fields
  isDisputable: boolean;
  canFinalize: boolean;
}

// =============================================================================
// ADMIN ACTION PARAMS
// =============================================================================

export interface RegisterProviderParams {
  name: string;
  providerType: number;  // 0=optimistic, 1=price_feed, 2=api
  minBond: number;       // in MIST
  disputeWindow: number; // in ms
}

export interface UpdateProviderParams {
  name: string;
  minBond: number;
  disputeWindow: number;
  isActive: boolean;
}

export interface DeactivateProviderParams {
  name: string;
}

export interface SetDefaultBondParams {
  newBond: number;  // in MIST
}

export interface SetDefaultDisputeWindowParams {
  newWindow: number;  // in ms
}

export interface FinalizeDisputedParams {
  requestId: string;
  marketId: string;
  finalOutcome: 'yes' | 'no';
}

export interface ResolvePriceFeedParams {
  marketId: string;
  price: number;
  threshold: number;
  comparison: number;  // 0=greater, 1=less, 2=equal, 3=>=, 4=<=
}

export interface EmergencyOverrideParams {
  requestId: string;
  marketId: string;
  finalOutcome: 'yes' | 'no';
  reason: string;
}

export interface EmergencyVoidParams {
  requestId: string;
  marketId: string;
  reason: string;
}
