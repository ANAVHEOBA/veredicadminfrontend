import { Transaction } from '@mysten/sui/transactions';
import { SuiClient } from '@mysten/sui/client';
import { CONTRACT_CONFIG, FEE_CONSTANTS } from '@/lib/config';
import {
  TransactionService,
  TransactionResult,
  SignAndExecuteFn,
} from './transaction.service';
import type {
  FeeRegistry,
  FeeRegistryOnChain,
  FeeTier,
  FeeTierOnChain,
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

const { PACKAGE_ID, FEE_REGISTRY } = CONTRACT_CONFIG;
const CLOCK_ID = '0x6';

// =============================================================================
// TRANSFORMS
// =============================================================================

function formatVolume(volumeInMist: number): string {
  const sui = volumeInMist / 1_000_000_000;
  if (sui >= 1_000_000) return `${(sui / 1_000_000).toFixed(1)}M SUI`;
  if (sui >= 1_000) return `${(sui / 1_000).toFixed(1)}K SUI`;
  if (sui >= 1) return `${sui.toFixed(2)} SUI`;
  return `${sui.toFixed(4)} SUI`;
}

function bpsToPercent(bps: number): string {
  return `${(bps / 100).toFixed(2)}%`;
}

function transformFeeTier(raw: FeeTierOnChain): FeeTier {
  const minVolume = Number(raw.min_volume);
  return {
    name: raw.name,
    minVolume,
    minVolumeFormatted: formatVolume(minVolume),
    feeBps: raw.fee_bps,
    makerRebateBps: raw.maker_rebate_bps,
  };
}

function transformFeeRegistry(id: string, raw: FeeRegistryOnChain): FeeRegistry {
  const totalFeesCollected = Number(raw.total_fees_collected);
  return {
    id,
    admin: raw.admin,
    protocolTreasury: raw.protocol_treasury,
    // Fee rates
    baseFeeBps: raw.base_fee_bps,
    baseFeePercent: bpsToPercent(raw.base_fee_bps),
    protocolShareBps: raw.protocol_share_bps,
    protocolSharePercent: bpsToPercent(raw.protocol_share_bps),
    creatorShareBps: raw.creator_share_bps,
    creatorSharePercent: bpsToPercent(raw.creator_share_bps),
    referralShareBps: raw.referral_share_bps,
    referralSharePercent: bpsToPercent(raw.referral_share_bps),
    makerRebateBps: raw.maker_rebate_bps,
    makerRebatePercent: bpsToPercent(raw.maker_rebate_bps),
    // Tiers
    tiers: (raw.tiers || []).map(transformFeeTier),
    // Stats
    totalFeesCollected,
    totalFeesCollectedFormatted: formatVolume(totalFeesCollected),
    // Status
    isPaused: raw.paused,
  };
}

// =============================================================================
// ADMIN FEE SERVICE
// =============================================================================

export class AdminFeeService {
  private txService: TransactionService | null = null;

  constructor(
    private client: SuiClient,
    private feeAdminCapId?: string
  ) {}

  /**
   * Initialize with transaction capabilities (call when wallet connected)
   */
  withSigner(signAndExecute: SignAndExecuteFn): this {
    this.txService = new TransactionService(this.client, signAndExecute);
    return this;
  }

  /**
   * Set the FeeAdminCap ID for transactions
   */
  withFeeAdminCap(capId: string): this {
    this.feeAdminCapId = capId;
    return this;
  }

  // ===========================================================================
  // READS
  // ===========================================================================

  /**
   * Get the fee registry
   */
  async getFeeRegistry(): Promise<FeeRegistry | null> {
    try {
      const response = await this.client.getObject({
        id: FEE_REGISTRY,
        options: { showContent: true },
      });

      const content = response.data?.content;
      if (!content || content.dataType !== 'moveObject') return null;

      const fields = content.fields as any;
      if (!fields) return null;

      const raw: FeeRegistryOnChain = {
        id: FEE_REGISTRY,
        admin: fields.admin || '',
        protocol_treasury: fields.protocol_treasury || '',
        base_fee_bps: Number(fields.base_fee_bps || 0),
        protocol_share_bps: Number(fields.protocol_share_bps || 0),
        creator_share_bps: Number(fields.creator_share_bps || 0),
        referral_share_bps: Number(fields.referral_share_bps || 0),
        maker_rebate_bps: Number(fields.maker_rebate_bps || 0),
        tiers: this.parseTiers(fields.tiers),
        total_fees_collected: fields.total_fees_collected || '0',
        paused: Boolean(fields.paused),
      };

      return transformFeeRegistry(FEE_REGISTRY, raw);
    } catch (error) {
      console.error('Failed to fetch fee registry:', error);
      return null;
    }
  }

  private parseTiers(tiersData: any): FeeTierOnChain[] {
    if (!tiersData || !Array.isArray(tiersData)) return [];
    return tiersData.map((tier: any) => ({
      name: tier.name || tier.fields?.name || '',
      min_volume: tier.min_volume || tier.fields?.min_volume || '0',
      fee_bps: Number(tier.fee_bps || tier.fields?.fee_bps || 0),
      maker_rebate_bps: Number(tier.maker_rebate_bps || tier.fields?.maker_rebate_bps || 0),
    }));
  }

  // ===========================================================================
  // ADMIN WRITES (require FeeAdminCap)
  // ===========================================================================

  private checkRequirements(): TransactionResult | null {
    if (!this.txService) {
      return { success: false, error: { code: 'NO_SIGNER', message: 'Wallet not connected' } };
    }
    if (!this.feeAdminCapId) {
      return { success: false, error: { code: 'NO_FEE_ADMIN_CAP', message: 'FeeAdminCap not found' } };
    }
    return null;
  }

  /**
   * Set base trading fee (FeeAdmin only)
   */
  async setBaseFee(params: SetBaseFeeParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    if (params.newFeeBps > FEE_CONSTANTS.MAX_FEE_BPS) {
      return { success: false, error: { code: 'INVALID_FEE', message: `Fee cannot exceed ${FEE_CONSTANTS.MAX_FEE_BPS / 100}%` } };
    }

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::set_base_fee`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.pure.u16(params.newFeeBps),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Set protocol's share of fees (FeeAdmin only)
   */
  async setProtocolShare(params: SetProtocolShareParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::set_protocol_share`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.pure.u16(params.newShareBps),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Set creator's share of fees (FeeAdmin only)
   */
  async setCreatorShare(params: SetCreatorShareParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::set_creator_share`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.pure.u16(params.newShareBps),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Set referral share of fees (FeeAdmin only)
   */
  async setReferralShare(params: SetReferralShareParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::set_referral_share`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.pure.u16(params.newShareBps),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Set maker rebate (FeeAdmin only)
   */
  async setMakerRebate(params: SetMakerRebateParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    if (params.newRebateBps > FEE_CONSTANTS.MAX_MAKER_REBATE_BPS) {
      return { success: false, error: { code: 'INVALID_REBATE', message: `Rebate cannot exceed ${FEE_CONSTANTS.MAX_MAKER_REBATE_BPS / 100}%` } };
    }

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::set_maker_rebate`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.pure.u16(params.newRebateBps),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Set fee treasury address (FeeAdmin only)
   */
  async setTreasury(params: SetFeeTreasuryParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::set_treasury`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.pure.address(params.newTreasury),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Add a new fee tier (FeeAdmin only)
   */
  async addFeeTier(params: AddFeeTierParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::add_fee_tier`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.pure.vector('u8', Array.from(new TextEncoder().encode(params.name))),
        tx.pure.u64(params.minVolume),
        tx.pure.u16(params.feeBps),
        tx.pure.u16(params.makerRebateBps),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Update an existing fee tier (FeeAdmin only)
   */
  async updateFeeTier(params: UpdateFeeTierParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::update_fee_tier`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.pure.u64(params.tierIndex),
        tx.pure.vector('u8', Array.from(new TextEncoder().encode(params.name))),
        tx.pure.u64(params.minVolume),
        tx.pure.u16(params.feeBps),
        tx.pure.u16(params.makerRebateBps),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Remove a fee tier (FeeAdmin only)
   */
  async removeFeeTier(params: RemoveFeeTierParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::remove_fee_tier`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.pure.u64(params.tierIndex),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Add fee exemption for an address (FeeAdmin only)
   */
  async addFeeExemption(params: AddFeeExemptionParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::add_fee_exemption`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.pure.address(params.address),
        tx.pure.vector('u8', Array.from(new TextEncoder().encode(params.reason))),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Remove fee exemption for an address (FeeAdmin only)
   */
  async removeFeeExemption(params: RemoveFeeExemptionParams): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::remove_fee_exemption`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.pure.address(params.address),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Pause fee collection (FeeAdmin only)
   */
  async pauseFees(): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::pause_fees`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }

  /**
   * Unpause fee collection (FeeAdmin only)
   */
  async unpauseFees(): Promise<TransactionResult> {
    const error = this.checkRequirements();
    if (error) return error;

    const tx = new Transaction();

    tx.moveCall({
      target: `${PACKAGE_ID}::fee_entries::unpause_fees`,
      arguments: [
        tx.object(FEE_REGISTRY),
        tx.object(this.feeAdminCapId!),
        tx.object(CLOCK_ID),
      ],
    });

    return this.txService!.execute(tx);
  }
}

// =============================================================================
// FACTORY
// =============================================================================

export function createAdminFeeService(client: SuiClient, feeAdminCapId?: string): AdminFeeService {
  return new AdminFeeService(client, feeAdminCapId);
}
