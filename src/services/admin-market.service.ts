import { Transaction } from '@mysten/sui/transactions';
import { SuiClient } from '@mysten/sui/client';
import { CONTRACT_CONFIG, MARKET_STATUS, OUTCOME, RESOLUTION_TYPE } from '@/lib/config';
import {
  TransactionService,
  TransactionResult,
  SignAndExecuteFn,
} from './transaction.service';
import type {
  Market,
  MarketOnChain,
  MarketRegistry,
  MarketRegistryOnChain,
  MarketStatus,
  ResolutionType,
  MarketOutcome,
  MarketFilters,
  MarketSortBy,
  ResolveMarketParams,
  VoidMarketParams,
  SetCreationFeeParams,
  SetTreasuryParams,
} from '@/types/market';

const { PACKAGE_ID, MARKET_REGISTRY, ADMIN_CAP } = CONTRACT_CONFIG;
const CLOCK_ID = '0x6';

// =============================================================================
// TRANSFORMS
// =============================================================================

function parseResolutionType(type: number): ResolutionType {
  const map: Record<number, ResolutionType> = {
    [RESOLUTION_TYPE.ADMIN]: 'admin',
    [RESOLUTION_TYPE.ORACLE]: 'oracle',
  };
  return map[type] || 'admin';
}

function parseMarketStatus(status: number): MarketStatus {
  const map: Record<number, MarketStatus> = {
    [MARKET_STATUS.OPEN]: 'open',
    [MARKET_STATUS.TRADING_ENDED]: 'trading_ended',
    [MARKET_STATUS.RESOLVED]: 'resolved',
    [MARKET_STATUS.VOIDED]: 'voided',
  };
  return map[status] || 'open';
}

function parseWinningOutcome(outcome: number): MarketOutcome {
  if (outcome === OUTCOME.YES) return 'yes';
  if (outcome === OUTCOME.NO) return 'no';
  return null;
}

function formatVolume(volumeInMist: number): string {
  const sui = volumeInMist / 1_000_000_000;
  if (sui >= 1_000_000) return `${(sui / 1_000_000).toFixed(1)}M SUI`;
  if (sui >= 1_000) return `${(sui / 1_000).toFixed(1)}K SUI`;
  if (sui >= 1) return `${sui.toFixed(2)} SUI`;
  return `${sui.toFixed(4)} SUI`;
}

function formatSUI(mist: number): string {
  const sui = mist / 1_000_000_000;
  return `${sui.toFixed(4)} SUI`;
}

function extractMarketFields(data: any): MarketOnChain | null {
  const fields = data?.content?.fields;
  if (!fields) return null;

  return {
    id: data.objectId || fields.id?.id,
    market_id: Number(fields.market_id || 0),
    question: fields.question,
    description: fields.description,
    image_url: fields.image_url || '',
    category: fields.category || '',
    tags: fields.tags || [],
    outcome_yes_label: fields.outcome_yes_label || 'Yes',
    outcome_no_label: fields.outcome_no_label || 'No',
    created_at: Number(fields.created_at || 0),
    end_time: Number(fields.end_time),
    resolution_time: Number(fields.resolution_time || 0),
    timeframe: fields.timeframe || '',
    resolution_type: Number(fields.resolution_type),
    resolution_source: fields.resolution_source || '',
    winning_outcome: Number(fields.winning_outcome ?? 255),
    resolved_at: Number(fields.resolved_at || 0),
    resolver: fields.resolver || '',
    total_volume: Number(fields.total_volume || 0),
    total_collateral: Number(fields.total_collateral || 0),
    fee_bps: Number(fields.fee_bps || 0),
    status: Number(fields.status),
    creator: fields.creator,
  };
}

function transformMarket(raw: MarketOnChain): Market {
  return {
    id: raw.id,
    marketId: raw.market_id,
    title: raw.question,
    description: raw.description,
    creator: raw.creator,
    resolutionType: parseResolutionType(raw.resolution_type),
    status: parseMarketStatus(raw.status),
    outcome: parseWinningOutcome(raw.winning_outcome),
    endTime: new Date(raw.end_time),
    resolvedAt: raw.resolved_at ? new Date(raw.resolved_at) : null,
    createdAt: new Date(raw.created_at),
    volume: formatVolume(raw.total_volume),
    volumeRaw: raw.total_volume,
    category: raw.category,
    image: raw.image_url,
    outcomeYesLabel: raw.outcome_yes_label,
    outcomeNoLabel: raw.outcome_no_label,
    totalCollateral: raw.total_collateral,
    feeBps: raw.fee_bps,
  };
}

function transformRegistry(id: string, raw: MarketRegistryOnChain): MarketRegistry {
  return {
    id,
    marketCount: raw.market_count,
    totalVolume: raw.total_volume,
    totalVolumeFormatted: formatVolume(raw.total_volume),
    totalCollateral: raw.total_collateral,
    creationFee: raw.creation_fee,
    creationFeeFormatted: formatSUI(raw.creation_fee),
    treasury: raw.treasury,
    isPaused: raw.paused,
  };
}

// =============================================================================
// ADMIN MARKET SERVICE
// =============================================================================

export class AdminMarketService {
  private txService: TransactionService | null = null;

  constructor(private client: SuiClient) {}

  /**
   * Initialize with transaction capabilities (call when wallet connected)
   */
  withSigner(signAndExecute: SignAndExecuteFn): this {
    this.txService = new TransactionService(this.client, signAndExecute);
    return this;
  }

  // ===========================================================================
  // READS
  // ===========================================================================

  /**
   * Get the market registry
   */
  async getRegistry(): Promise<MarketRegistry | null> {
    try {
      const response = await this.client.getObject({
        id: MARKET_REGISTRY,
        options: { showContent: true },
      });

      const content = response.data?.content;
      if (!content || content.dataType !== 'moveObject') return null;

      const fields = content.fields as any;
      if (!fields) return null;

      const raw: MarketRegistryOnChain = {
        id: MARKET_REGISTRY,
        market_count: Number(fields.market_count || 0),
        total_volume: Number(fields.total_volume || 0),
        total_collateral: Number(fields.total_collateral || 0),
        creation_fee: Number(fields.creation_fee || 0),
        treasury: fields.treasury || '',
        paused: Boolean(fields.paused),
      };

      return transformRegistry(MARKET_REGISTRY, raw);
    } catch (error) {
      console.error('Failed to fetch registry:', error);
      return null;
    }
  }

  /**
   * Get a single market by object ID
   */
  async getMarket(marketId: string): Promise<Market | null> {
    try {
      const response = await this.client.getObject({
        id: marketId,
        options: { showContent: true },
      });

      const raw = extractMarketFields(response.data);
      if (!raw) return null;

      return transformMarket(raw);
    } catch (error) {
      console.error('Failed to fetch market:', error);
      return null;
    }
  }

  /**
   * Get all market object IDs from events
   */
  async getMarketObjects(): Promise<string[]> {
    try {
      const marketType = `${PACKAGE_ID}::market_types::Market`;
      const result = await this.client.queryEvents({
        query: {
          MoveEventType: `${PACKAGE_ID}::market_events::MarketCreated`,
        },
        limit: 100,
        order: 'descending',
      });

      const txDigests = result.data.map(e => e.id.txDigest);
      const uniqueTxDigests = [...new Set(txDigests)];

      if (uniqueTxDigests.length === 0) return [];

      const marketIds: string[] = [];
      for (const digest of uniqueTxDigests) {
        try {
          const txBlock = await this.client.getTransactionBlock({
            digest,
            options: { showObjectChanges: true },
          });

          const changes = txBlock.objectChanges || [];
          for (const change of changes) {
            if (
              change.type === 'created' &&
              change.objectType === marketType
            ) {
              marketIds.push(change.objectId);
            }
          }
        } catch (err) {
          console.warn('Failed to get tx block:', digest, err);
        }
      }

      return marketIds;
    } catch (error) {
      console.error('Failed to fetch market objects:', error);
      return [];
    }
  }

  /**
   * Get all markets
   */
  async getMarkets(options?: {
    filters?: MarketFilters;
    sortBy?: MarketSortBy;
    limit?: number;
  }): Promise<Market[]> {
    try {
      const marketIds = await this.getMarketObjects();
      if (marketIds.length === 0) return [];

      const responses = await this.client.multiGetObjects({
        ids: marketIds,
        options: { showContent: true },
      });

      let markets: Market[] = [];

      for (let i = 0; i < responses.length; i++) {
        const raw = extractMarketFields(responses[i].data);
        if (raw) {
          raw.id = marketIds[i];
          markets.push(transformMarket(raw));
        }
      }

      // Apply filters
      if (options?.filters) {
        markets = this.applyFilters(markets, options.filters);
      }

      // Apply sorting
      if (options?.sortBy) {
        markets = this.applySorting(markets, options.sortBy);
      }

      // Apply limit
      if (options?.limit) {
        markets = markets.slice(0, options.limit);
      }

      return markets;
    } catch (error) {
      console.error('Failed to fetch markets:', error);
      return [];
    }
  }

  // ===========================================================================
  // ADMIN WRITES (require AdminCap)
  // ===========================================================================

  /**
   * Resolve market with YES/NO outcome (Admin only)
   */
  async resolveMarket(params: ResolveMarketParams): Promise<TransactionResult> {
    if (!this.txService) {
      return { success: false, error: { code: 'NO_SIGNER', message: 'Wallet not connected' } };
    }

    const tx = new Transaction();
    const outcomeValue = params.outcome === 'yes' ? OUTCOME.YES : OUTCOME.NO;

    tx.moveCall({
      target: `${PACKAGE_ID}::market_entries::resolve_by_admin`,
      arguments: [
        tx.object(params.marketId),
        tx.object(ADMIN_CAP),
        tx.pure.u8(outcomeValue),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService.execute(tx);
  }

  /**
   * Void any market (Admin only)
   */
  async voidMarket(params: VoidMarketParams): Promise<TransactionResult> {
    if (!this.txService) {
      return { success: false, error: { code: 'NO_SIGNER', message: 'Wallet not connected' } };
    }

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::market_entries::void_by_admin`,
      arguments: [
        tx.object(params.marketId),
        tx.object(ADMIN_CAP),
        tx.pure.vector('u8', Array.from(new TextEncoder().encode(params.reason))),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService.execute(tx);
  }

  /**
   * Set market creation fee (Admin only)
   */
  async setCreationFee(params: SetCreationFeeParams): Promise<TransactionResult> {
    if (!this.txService) {
      return { success: false, error: { code: 'NO_SIGNER', message: 'Wallet not connected' } };
    }

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::market_entries::set_creation_fee`,
      arguments: [
        tx.object(MARKET_REGISTRY),
        tx.object(ADMIN_CAP),
        tx.pure.u64(params.newFee),
      ],
    });

    return this.txService.execute(tx);
  }

  /**
   * Set treasury address (Admin only)
   */
  async setTreasury(params: SetTreasuryParams): Promise<TransactionResult> {
    if (!this.txService) {
      return { success: false, error: { code: 'NO_SIGNER', message: 'Wallet not connected' } };
    }

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::market_entries::set_treasury`,
      arguments: [
        tx.object(MARKET_REGISTRY),
        tx.object(ADMIN_CAP),
        tx.pure.address(params.newTreasury),
      ],
    });

    return this.txService.execute(tx);
  }

  /**
   * Pause platform (Admin only)
   */
  async pause(): Promise<TransactionResult> {
    if (!this.txService) {
      return { success: false, error: { code: 'NO_SIGNER', message: 'Wallet not connected' } };
    }

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::market_entries::pause`,
      arguments: [
        tx.object(MARKET_REGISTRY),
        tx.object(ADMIN_CAP),
      ],
    });

    return this.txService.execute(tx);
  }

  /**
   * Unpause platform (Admin only)
   */
  async unpause(): Promise<TransactionResult> {
    if (!this.txService) {
      return { success: false, error: { code: 'NO_SIGNER', message: 'Wallet not connected' } };
    }

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::market_entries::unpause`,
      arguments: [
        tx.object(MARKET_REGISTRY),
        tx.object(ADMIN_CAP),
      ],
    });

    return this.txService.execute(tx);
  }

  // ===========================================================================
  // PRIVATE HELPERS
  // ===========================================================================

  private applyFilters(markets: Market[], filters: MarketFilters): Market[] {
    let result = markets;

    if (filters.status) {
      const statuses = Array.isArray(filters.status) ? filters.status : [filters.status];
      result = result.filter((m) => m.status && statuses.includes(m.status));
    }

    if (filters.creator) {
      result = result.filter((m) => m.creator === filters.creator);
    }

    if (filters.resolutionType) {
      result = result.filter((m) => m.resolutionType === filters.resolutionType);
    }

    if (filters.category) {
      const categoryLower = filters.category.toLowerCase();
      result = result.filter((m) => m.category?.toLowerCase() === categoryLower);
    }

    if (filters.search) {
      const search = filters.search.toLowerCase();
      result = result.filter(
        (m) =>
          m.title.toLowerCase().includes(search) ||
          (m.description?.toLowerCase().includes(search) ?? false)
      );
    }

    return result;
  }

  private applySorting(markets: Market[], sortBy: MarketSortBy): Market[] {
    const sorted = [...markets];

    switch (sortBy) {
      case 'newest':
        return sorted.sort(
          (a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)
        );
      case 'ending_soon':
        return sorted.sort(
          (a, b) => (a.endTime?.getTime() ?? Infinity) - (b.endTime?.getTime() ?? Infinity)
        );
      case 'volume':
      case 'trending':
        return sorted.sort((a, b) => (b.volumeRaw ?? 0) - (a.volumeRaw ?? 0));
      default:
        return sorted;
    }
  }
}

// =============================================================================
// FACTORY
// =============================================================================

export function createAdminMarketService(client: SuiClient): AdminMarketService {
  return new AdminMarketService(client);
}
