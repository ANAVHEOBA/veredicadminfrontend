import { Transaction } from '@mysten/sui/transactions';
import { SuiClient } from '@mysten/sui/client';
import { CONTRACT_CONFIG, ORACLE_CONSTANTS, OUTCOME } from '@/lib/config';
import {
  TransactionService,
  TransactionResult,
  SignAndExecuteFn,
} from './transaction.service';
import type {
  OracleRegistry,
  OracleRegistryOnChain,
  OracleProvider,
  OracleProviderOnChain,
  ResolutionRequest,
  ResolutionRequestOnChain,
  RequestStatus,
  ProviderType,
  OracleOutcome,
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

const { PACKAGE_ID, ORACLE_REGISTRY } = CONTRACT_CONFIG;
const CLOCK_ID = '0x6';

// =============================================================================
// TRANSFORMS
// =============================================================================

function formatSUI(mist: number): string {
  const sui = mist / 1_000_000_000;
  if (sui >= 1) return `${sui.toFixed(4)} SUI`;
  return `${(mist / 1_000_000).toFixed(2)} MIST`;
}

function formatDuration(ms: number): string {
  const hours = ms / 3_600_000;
  if (hours >= 24) return `${(hours / 24).toFixed(1)} days`;
  if (hours >= 1) return `${hours.toFixed(1)} hours`;
  const minutes = ms / 60_000;
  return `${minutes.toFixed(0)} minutes`;
}

function parseProviderType(type: number): ProviderType {
  const map: Record<number, ProviderType> = {
    [ORACLE_CONSTANTS.PROVIDER_OPTIMISTIC]: 'optimistic',
    [ORACLE_CONSTANTS.PROVIDER_PRICE_FEED]: 'price_feed',
    [ORACLE_CONSTANTS.PROVIDER_API]: 'api',
  };
  return map[type] || 'optimistic';
}

function parseRequestStatus(status: number): RequestStatus {
  const map: Record<number, RequestStatus> = {
    [ORACLE_CONSTANTS.STATUS_PENDING]: 'pending',
    [ORACLE_CONSTANTS.STATUS_PROPOSED]: 'proposed',
    [ORACLE_CONSTANTS.STATUS_DISPUTED]: 'disputed',
    [ORACLE_CONSTANTS.STATUS_FINALIZED]: 'finalized',
    [ORACLE_CONSTANTS.STATUS_CANCELLED]: 'cancelled',
  };
  return map[status] || 'pending';
}

function parseOutcome(outcome: number): OracleOutcome {
  if (outcome === OUTCOME.YES) return 'yes';
  if (outcome === OUTCOME.NO) return 'no';
  return null;
}

function transformProvider(raw: OracleProviderOnChain): OracleProvider {
  const minBond = Number(raw.min_bond);
  const disputeWindow = Number(raw.dispute_window);
  return {
    name: raw.name,
    providerType: parseProviderType(raw.provider_type),
    providerTypeRaw: raw.provider_type,
    isActive: raw.is_active,
    minBond,
    minBondFormatted: formatSUI(minBond),
    disputeWindow,
    disputeWindowFormatted: formatDuration(disputeWindow),
    totalResolutions: Number(raw.total_resolutions),
  };
}

function transformRegistry(id: string, raw: OracleRegistryOnChain, providers: OracleProvider[]): OracleRegistry {
  const defaultBond = Number(raw.default_bond);
  const defaultDisputeWindow = Number(raw.default_dispute_window);
  return {
    id,
    admin: raw.admin,
    defaultBond,
    defaultBondFormatted: formatSUI(defaultBond),
    defaultDisputeWindow,
    defaultDisputeWindowFormatted: formatDuration(defaultDisputeWindow),
    totalRequests: Number(raw.total_requests),
    providers,
  };
}

function transformRequest(raw: ResolutionRequestOnChain): ResolutionRequest {
  const requesterBond = Number(raw.requester_bond);
  const proposerBond = Number(raw.proposer_bond);
  const disputerBond = Number(raw.disputer_bond);
  const status = parseRequestStatus(raw.status);
  const proposalTime = Number(raw.proposal_time);
  const disputeDeadline = Number(raw.dispute_deadline);
  const now = Date.now();

  return {
    id: raw.id,
    requestId: Number(raw.request_id),
    marketId: Number(raw.market_id),
    oracleSource: raw.oracle_source,
    requester: raw.requester,
    requesterBond,
    requesterBondFormatted: formatSUI(requesterBond),
    requestTime: new Date(Number(raw.request_time)),
    status,
    statusRaw: raw.status,
    proposedOutcome: parseOutcome(raw.proposed_outcome),
    proposer: raw.proposer,
    proposerBond,
    proposerBondFormatted: formatSUI(proposerBond),
    proposalTime: proposalTime > 0 ? new Date(proposalTime) : null,
    disputeDeadline: disputeDeadline > 0 ? new Date(disputeDeadline) : null,
    disputer: raw.disputer,
    disputerBond,
    disputerBondFormatted: formatSUI(disputerBond),
    finalOutcome: parseOutcome(raw.final_outcome),
    resolvedTime: Number(raw.resolved_time) > 0 ? new Date(Number(raw.resolved_time)) : null,
    // Computed
    isDisputable: status === 'proposed' && disputeDeadline > now,
    canFinalize: status === 'proposed' && disputeDeadline <= now,
  };
}

// =============================================================================
// ADMIN ORACLE SERVICE
// =============================================================================

export class AdminOracleService {
  private txService: TransactionService | null = null;

  constructor(
    private client: SuiClient,
    private oracleAdminCapId?: string
  ) {}

  /**
   * Initialize with transaction capabilities
   */
  withSigner(signAndExecute: SignAndExecuteFn): this {
    this.txService = new TransactionService(this.client, signAndExecute);
    return this;
  }

  /**
   * Set the OracleAdminCap ID
   */
  withOracleAdminCap(capId: string): this {
    this.oracleAdminCapId = capId;
    return this;
  }

  // ===========================================================================
  // READS
  // ===========================================================================

  /**
   * Get the oracle registry
   */
  async getOracleRegistry(): Promise<OracleRegistry | null> {
    try {
      const response = await this.client.getObject({
        id: ORACLE_REGISTRY,
        options: { showContent: true },
      });

      const content = response.data?.content;
      if (!content || content.dataType !== 'moveObject') return null;

      const fields = content.fields as any;
      if (!fields) return null;

      const raw: OracleRegistryOnChain = {
        id: ORACLE_REGISTRY,
        admin: fields.admin || '',
        default_bond: fields.default_bond || '0',
        default_dispute_window: fields.default_dispute_window || '0',
        total_requests: fields.total_requests || '0',
      };

      // Parse providers from the table if available
      const providers: OracleProvider[] = [];
      // Note: Providers are stored in a Table, we'd need to query them separately
      // For now, return empty array - providers can be fetched via events

      return transformRegistry(ORACLE_REGISTRY, raw, providers);
    } catch (error) {
      console.error('Failed to fetch oracle registry:', error);
      return null;
    }
  }

  /**
   * Get resolution requests from events
   */
  async getResolutionRequests(): Promise<ResolutionRequest[]> {
    try {
      const result = await this.client.queryEvents({
        query: {
          MoveEventType: `${PACKAGE_ID}::oracle_events::ResolutionRequested`,
        },
        limit: 50,
        order: 'descending',
      });

      const requests: ResolutionRequest[] = [];

      for (const event of result.data) {
        const parsed = event.parsedJson as any;
        if (parsed?.request_id) {
          // Get the full request object
          // Note: Request objects are shared, need to track their IDs from events
          requests.push({
            id: parsed.request_id || '',
            requestId: Number(parsed.request_id || 0),
            marketId: Number(parsed.market_id || 0),
            oracleSource: parsed.oracle_source || '',
            requester: parsed.requester || '',
            requesterBond: Number(parsed.bond || 0),
            requesterBondFormatted: formatSUI(Number(parsed.bond || 0)),
            requestTime: new Date(Number(event.timestampMs || 0)),
            status: 'pending',
            statusRaw: 0,
            proposedOutcome: null,
            proposer: '',
            proposerBond: 0,
            proposerBondFormatted: '0 SUI',
            proposalTime: null,
            disputeDeadline: null,
            disputer: '',
            disputerBond: 0,
            disputerBondFormatted: '0 SUI',
            finalOutcome: null,
            resolvedTime: null,
            isDisputable: false,
            canFinalize: false,
          });
        }
      }

      return requests;
    } catch (error) {
      console.error('Failed to fetch resolution requests:', error);
      return [];
    }
  }

  // ===========================================================================
  // ADMIN WRITES (require OracleAdminCap)
  // ===========================================================================

  private checkRequirements(): TransactionResult | null {
    if (!this.txService) {
      return { success: false, error: { code: 'NO_SIGNER', message: 'Wallet not connected' } };
    }
    if (!this.oracleAdminCapId) {
      return { success: false, error: { code: 'NO_ORACLE_ADMIN_CAP', message: 'OracleAdminCap not found' } };
    }
    return null;
  }

  /**
   * Register a new oracle provider
   */
  async registerProvider(params: RegisterProviderParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::oracle_entries::register_provider`,
      arguments: [
        tx.object(ORACLE_REGISTRY),
        tx.object(this.oracleAdminCapId!),
        tx.pure.string(params.name),
        tx.pure.u8(params.providerType),
        tx.pure.u64(params.minBond),
        tx.pure.u64(params.disputeWindow),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Update an existing provider
   */
  async updateProvider(params: UpdateProviderParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::oracle_entries::update_provider`,
      arguments: [
        tx.object(ORACLE_REGISTRY),
        tx.object(this.oracleAdminCapId!),
        tx.pure.string(params.name),
        tx.pure.u64(params.minBond),
        tx.pure.u64(params.disputeWindow),
        tx.pure.bool(params.isActive),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Deactivate a provider
   */
  async deactivateProvider(params: DeactivateProviderParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::oracle_entries::deactivate_provider`,
      arguments: [
        tx.object(ORACLE_REGISTRY),
        tx.object(this.oracleAdminCapId!),
        tx.pure.string(params.name),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Set default bond amount
   */
  async setDefaultBond(params: SetDefaultBondParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    if (params.newBond < ORACLE_CONSTANTS.MIN_BOND) {
      return {
        success: false,
        error: { code: 'INVALID_BOND', message: `Bond must be at least ${ORACLE_CONSTANTS.MIN_BOND / 1_000_000} MIST` }
      };
    }

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::oracle_entries::set_default_bond`,
      arguments: [
        tx.object(ORACLE_REGISTRY),
        tx.object(this.oracleAdminCapId!),
        tx.pure.u64(params.newBond),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Set default dispute window
   */
  async setDefaultDisputeWindow(params: SetDefaultDisputeWindowParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    if (params.newWindow > ORACLE_CONSTANTS.MAX_DISPUTE_WINDOW) {
      return {
        success: false,
        error: { code: 'INVALID_WINDOW', message: 'Dispute window cannot exceed 24 hours' }
      };
    }

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::oracle_entries::set_default_dispute_window`,
      arguments: [
        tx.object(ORACLE_REGISTRY),
        tx.object(this.oracleAdminCapId!),
        tx.pure.u64(params.newWindow),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Finalize a disputed resolution (admin decides outcome)
   */
  async finalizeDisputed(params: FinalizeDisputedParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const outcomeValue = params.finalOutcome === 'yes' ? OUTCOME.YES : OUTCOME.NO;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::oracle_entries::finalize_disputed`,
      arguments: [
        tx.object(ORACLE_REGISTRY),
        tx.object(params.requestId),
        tx.object(params.marketId),
        tx.object(this.oracleAdminCapId!),
        tx.pure.u8(outcomeValue),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Resolve market using price feed data
   */
  async resolvePriceFeed(params: ResolvePriceFeedParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::oracle_entries::resolve_by_price_feed`,
      arguments: [
        tx.object(ORACLE_REGISTRY),
        tx.object(params.marketId),
        tx.object(this.oracleAdminCapId!),
        tx.pure.u64(params.price),
        tx.pure.u64(params.threshold),
        tx.pure.u8(params.comparison),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Emergency override for stuck requests
   */
  async emergencyOverride(params: EmergencyOverrideParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const outcomeValue = params.finalOutcome === 'yes' ? OUTCOME.YES : OUTCOME.NO;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::oracle_entries::emergency_override`,
      arguments: [
        tx.object(ORACLE_REGISTRY),
        tx.object(params.requestId),
        tx.object(params.marketId),
        tx.object(this.oracleAdminCapId!),
        tx.pure.u8(outcomeValue),
        tx.pure.vector('u8', Array.from(new TextEncoder().encode(params.reason))),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Emergency void market through oracle
   */
  async emergencyVoid(params: EmergencyVoidParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::oracle_entries::emergency_void`,
      arguments: [
        tx.object(ORACLE_REGISTRY),
        tx.object(params.requestId),
        tx.object(params.marketId),
        tx.object(this.oracleAdminCapId!),
        tx.pure.vector('u8', Array.from(new TextEncoder().encode(params.reason))),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }
}

// =============================================================================
// FACTORY
// =============================================================================

export function createAdminOracleService(client: SuiClient, oracleAdminCapId?: string): AdminOracleService {
  return new AdminOracleService(client, oracleAdminCapId);
}
