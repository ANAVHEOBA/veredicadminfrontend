'use client';

import { useState } from 'react';
import { useAdminAuth } from '@/providers/AdminAuthProvider';
import { useFeeRegistry, useAdminFeeActions } from '@/lib/hooks/useAdminFee';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from '@/components/ui/Table';
import { EditBaseFeeModal } from '@/components/fee/EditBaseFeeModal';
import { EditSharesModal } from '@/components/fee/EditSharesModal';
import { EditMakerRebateModal } from '@/components/fee/EditMakerRebateModal';
import { EditTreasuryModal } from '@/components/fee/EditTreasuryModal';
import { FeeTierModal } from '@/components/fee/FeeTierModal';
import { RemoveFeeTierModal } from '@/components/fee/RemoveFeeTierModal';
import { FeeExemptionModal } from '@/components/fee/FeeExemptionModal';
import type { FeeTier } from '@/types/fee';

// =============================================================================
// FEE STATUS CARD
// =============================================================================

function FeeStatusCard() {
  const { data: registry, isLoading } = useFeeRegistry();
  const { pauseFees, unpauseFees, isPausingFees, isUnpausingFees } = useAdminFeeActions();

  const handleTogglePause = async () => {
    if (registry?.isPaused) {
      await unpauseFees();
    } else {
      await pauseFees();
    }
  };

  if (isLoading) {
    return (
      <Card padding="md">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-[var(--gray-200)] rounded w-1/4" />
          <div className="h-8 bg-[var(--gray-200)] rounded w-1/2" />
        </div>
      </Card>
    );
  }

  if (!registry) {
    return (
      <Card padding="md">
        <div className="text-center py-4">
          <p className="text-[var(--gray-500)]">Fee registry not found. Initialize the fee system first.</p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        action={
          <Button
            variant={registry.isPaused ? 'success' : 'danger'}
            size="sm"
            onClick={handleTogglePause}
            isLoading={isPausingFees || isUnpausingFees}
          >
            {registry.isPaused ? 'Unpause Fees' : 'Pause Fees'}
          </Button>
        }
      >
        <CardTitle>Fee System Status</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Status</p>
            <div className="mt-1">
              <Badge variant={registry.isPaused ? 'danger' : 'success'} dot>
                {registry.isPaused ? 'Paused' : 'Active'}
              </Badge>
            </div>
          </div>
          <div>
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Total Collected</p>
            <p className="text-xl font-bold mt-1">{registry.totalFeesCollectedFormatted}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Base Fee</p>
            <p className="text-xl font-bold mt-1">{registry.baseFeePercent}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--gray-500)] uppercase tracking-wide">Fee Tiers</p>
            <p className="text-xl font-bold mt-1">{registry.tiers.length}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// =============================================================================
// FEE SETTINGS CARD
// =============================================================================

function FeeSettingsCard() {
  const { data: registry } = useFeeRegistry();
  const {
    setBaseFee,
    setProtocolShare,
    setCreatorShare,
    setReferralShare,
    setMakerRebate,
    setTreasury,
    isSettingBaseFee,
    isSettingProtocolShare,
    isSettingCreatorShare,
    isSettingReferralShare,
    isSettingMakerRebate,
    isSettingTreasury,
  } = useAdminFeeActions();

  const [modal, setModal] = useState<'baseFee' | 'shares' | 'rebate' | 'treasury' | null>(null);

  if (!registry) return null;

  const handleSaveBaseFee = async (newFeeBps: number) => {
    const result = await setBaseFee({ newFeeBps });
    if (result.success) {
      setModal(null);
    }
  };

  const handleSaveShares = async (shares: { protocol: number; creator: number; referral: number }) => {
    // Update each share sequentially
    await setProtocolShare({ newShareBps: shares.protocol });
    await setCreatorShare({ newShareBps: shares.creator });
    const result = await setReferralShare({ newShareBps: shares.referral });
    if (result.success) {
      setModal(null);
    }
  };

  const handleSaveMakerRebate = async (newRebateBps: number) => {
    const result = await setMakerRebate({ newRebateBps });
    if (result.success) {
      setModal(null);
    }
  };

  const handleSaveTreasury = async (newTreasury: string) => {
    const result = await setTreasury({ newTreasury });
    if (result.success) {
      setModal(null);
    }
  };

  const truncateAddress = (addr: string) => `${addr.slice(0, 10)}...${addr.slice(-8)}`;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Fee Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Base Fee */}
            <div className="flex items-center justify-between p-4 bg-[var(--gray-50)] rounded-lg">
              <div>
                <p className="font-medium">Base Trading Fee</p>
                <p className="text-sm text-[var(--gray-500)]">Default fee charged on all trades</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xl font-bold">{registry.baseFeePercent}</span>
                <Button size="sm" variant="outline" onClick={() => setModal('baseFee')}>
                  Edit
                </Button>
              </div>
            </div>

            {/* Fee Distribution */}
            <div className="p-4 bg-[var(--gray-50)] rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-medium">Fee Distribution</p>
                  <p className="text-sm text-[var(--gray-500)]">How fees are split between parties</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => setModal('shares')}>
                  Edit
                </Button>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-white rounded-lg">
                  <p className="text-2xl font-bold text-[var(--primary)]">{registry.protocolSharePercent}</p>
                  <p className="text-xs text-[var(--gray-500)]">Protocol</p>
                </div>
                <div className="text-center p-3 bg-white rounded-lg">
                  <p className="text-2xl font-bold text-[var(--yes-green)]">{registry.creatorSharePercent}</p>
                  <p className="text-xs text-[var(--gray-500)]">Creator</p>
                </div>
                <div className="text-center p-3 bg-white rounded-lg">
                  <p className="text-2xl font-bold text-purple-600">{registry.referralSharePercent}</p>
                  <p className="text-xs text-[var(--gray-500)]">Referral</p>
                </div>
              </div>
            </div>

            {/* Maker Rebate */}
            <div className="flex items-center justify-between p-4 bg-[var(--gray-50)] rounded-lg">
              <div>
                <p className="font-medium">Maker Rebate</p>
                <p className="text-sm text-[var(--gray-500)]">Rebate for limit order makers</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xl font-bold">{registry.makerRebatePercent}</span>
                <Button size="sm" variant="outline" onClick={() => setModal('rebate')}>
                  Edit
                </Button>
              </div>
            </div>

            {/* Treasury */}
            <div className="flex items-center justify-between p-4 bg-[var(--gray-50)] rounded-lg">
              <div>
                <p className="font-medium">Protocol Treasury</p>
                <p className="text-sm text-[var(--gray-500)] font-mono">{truncateAddress(registry.protocolTreasury)}</p>
              </div>
              <Button size="sm" variant="outline" onClick={() => setModal('treasury')}>
                Edit
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <EditBaseFeeModal
        currentFeeBps={registry.baseFeeBps}
        isOpen={modal === 'baseFee'}
        onClose={() => setModal(null)}
        onSave={handleSaveBaseFee}
        isLoading={isSettingBaseFee}
      />

      <EditSharesModal
        protocolShareBps={registry.protocolShareBps}
        creatorShareBps={registry.creatorShareBps}
        referralShareBps={registry.referralShareBps}
        isOpen={modal === 'shares'}
        onClose={() => setModal(null)}
        onSave={handleSaveShares}
        isLoading={isSettingProtocolShare || isSettingCreatorShare || isSettingReferralShare}
      />

      <EditMakerRebateModal
        currentRebateBps={registry.makerRebateBps}
        isOpen={modal === 'rebate'}
        onClose={() => setModal(null)}
        onSave={handleSaveMakerRebate}
        isLoading={isSettingMakerRebate}
      />

      <EditTreasuryModal
        currentTreasury={registry.protocolTreasury}
        isOpen={modal === 'treasury'}
        onClose={() => setModal(null)}
        onSave={handleSaveTreasury}
        isLoading={isSettingTreasury}
      />
    </>
  );
}

// =============================================================================
// FEE TIERS CARD
// =============================================================================

function FeeTiersCard() {
  const { data: registry } = useFeeRegistry();
  const { addFeeTier, updateFeeTier, removeFeeTier, isAddingTier, isUpdatingTier, isRemovingTier } = useAdminFeeActions();

  const [editTier, setEditTier] = useState<(FeeTier & { index: number }) | null>(null);
  const [removeTier, setRemoveTier] = useState<(FeeTier & { index: number }) | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  if (!registry) return null;

  const handleSaveTier = async (data: { name: string; minVolume: number; feeBps: number; makerRebateBps: number }) => {
    if (editTier) {
      const result = await updateFeeTier({
        tierIndex: editTier.index,
        ...data,
      });
      if (result.success) {
        setEditTier(null);
      }
    } else {
      const result = await addFeeTier(data);
      if (result.success) {
        setShowAddModal(false);
      }
    }
  };

  const handleRemoveTier = async () => {
    if (!removeTier) return;
    const result = await removeFeeTier({ tierIndex: removeTier.index });
    if (result.success) {
      setRemoveTier(null);
    }
  };

  return (
    <>
      <Card>
        <CardHeader
          action={
            <Button size="sm" onClick={() => setShowAddModal(true)}>
              Add Tier
            </Button>
          }
        >
          <CardTitle>Volume-Based Fee Tiers</CardTitle>
        </CardHeader>

        <Table>
          <TableHeader>
            <TableRow hoverable={false}>
              <TableHead>Tier</TableHead>
              <TableHead>Min Volume (30d)</TableHead>
              <TableHead>Fee Rate</TableHead>
              <TableHead>Maker Rebate</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {registry.tiers.length === 0 ? (
              <TableEmpty message="No fee tiers configured" />
            ) : (
              registry.tiers.map((tier, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <span className="font-medium">{tier.name}</span>
                  </TableCell>
                  <TableCell>{tier.minVolumeFormatted}</TableCell>
                  <TableCell>{(tier.feeBps / 100).toFixed(2)}%</TableCell>
                  <TableCell>{(tier.makerRebateBps / 100).toFixed(2)}%</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditTier({ ...tier, index })}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setRemoveTier({ ...tier, index })}
                      >
                        Remove
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Add/Edit Modal */}
      <FeeTierModal
        tier={editTier || undefined}
        isOpen={showAddModal || !!editTier}
        onClose={() => {
          setShowAddModal(false);
          setEditTier(null);
        }}
        onSave={handleSaveTier}
        isLoading={isAddingTier || isUpdatingTier}
      />

      {/* Remove Modal */}
      <RemoveFeeTierModal
        tier={removeTier}
        isOpen={!!removeTier}
        onClose={() => setRemoveTier(null)}
        onConfirm={handleRemoveTier}
        isLoading={isRemovingTier}
      />
    </>
  );
}

// =============================================================================
// FEE EXEMPTIONS CARD
// =============================================================================

function FeeExemptionsCard() {
  const { addFeeExemption, removeFeeExemption, isAddingExemption, isRemovingExemption } = useAdminFeeActions();
  const [showAddModal, setShowAddModal] = useState(false);

  const handleAddExemption = async (address: string, reason: string) => {
    const result = await addFeeExemption({ address, reason });
    if (result.success) {
      setShowAddModal(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader
          action={
            <Button size="sm" onClick={() => setShowAddModal(true)}>
              Add Exemption
            </Button>
          }
        >
          <CardTitle>Fee Exemptions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-[var(--gray-50)] rounded-lg text-center">
            <p className="text-sm text-[var(--gray-500)]">
              Fee exemptions are stored on-chain. Query the contract to view all exempted addresses.
            </p>
            <p className="text-xs text-[var(--gray-400)] mt-2">
              Use the &quot;Add Exemption&quot; button to exempt a new address from trading fees.
            </p>
          </div>
        </CardContent>
      </Card>

      <FeeExemptionModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={handleAddExemption}
        isLoading={isAddingExemption}
      />
    </>
  );
}

// =============================================================================
// MAIN PAGE
// =============================================================================

export default function FeesPage() {
  const { isFeeAdmin, isLoading: authLoading } = useAdminAuth();

  // Loading state
  if (authLoading) {
    return (
      <main className="max-w-[1600px] mx-auto px-3 md:px-4 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-[var(--gray-200)] rounded w-48" />
          <div className="h-32 bg-[var(--gray-200)] rounded-xl" />
          <div className="h-64 bg-[var(--gray-200)] rounded-xl" />
        </div>
      </main>
    );
  }

  // Not fee admin
  if (!isFeeAdmin) {
    return (
      <main className="max-w-[1600px] mx-auto px-3 md:px-4 py-6">
        <Card padding="lg">
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[var(--no-red-bg)] flex items-center justify-center">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--no-red)" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p className="text-[var(--gray-600)]">
              Connect with a wallet that owns FeeAdminCap to access this page.
            </p>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="max-w-[1600px] mx-auto px-3 md:px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Fee Management</h1>

      <div className="space-y-6">
        {/* Fee Status */}
        <FeeStatusCard />

        {/* Fee Settings */}
        <FeeSettingsCard />

        {/* Fee Tiers */}
        <FeeTiersCard />

        {/* Fee Exemptions */}
        <FeeExemptionsCard />
      </div>
    </main>
  );
}
