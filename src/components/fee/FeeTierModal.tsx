'use client';

import { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FEE_CONSTANTS } from '@/lib/config';
import type { FeeTier } from '@/types/fee';

interface FeeTierModalProps {
  tier?: FeeTier & { index: number };
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { name: string; minVolume: number; feeBps: number; makerRebateBps: number }) => Promise<void>;
  isLoading: boolean;
}

export function FeeTierModal({
  tier,
  isOpen,
  onClose,
  onSave,
  isLoading,
}: FeeTierModalProps) {
  const isEdit = !!tier;

  const [name, setName] = useState('');
  const [minVolumeSui, setMinVolumeSui] = useState('');
  const [feePercent, setFeePercent] = useState('');
  const [rebatePercent, setRebatePercent] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && tier) {
      setName(tier.name);
      setMinVolumeSui((tier.minVolume / 1_000_000_000).toString());
      setFeePercent((tier.feeBps / 100).toString());
      setRebatePercent((tier.makerRebateBps / 100).toString());
    } else if (isOpen && !tier) {
      setName('');
      setMinVolumeSui('');
      setFeePercent('');
      setRebatePercent('');
    }
  }, [isOpen, tier]);

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Tier name is required');
      return;
    }

    const minVolume = parseFloat(minVolumeSui);
    const fee = parseFloat(feePercent);
    const rebate = parseFloat(rebatePercent);

    if (isNaN(minVolume) || minVolume < 0) {
      setError('Please enter a valid minimum volume');
      return;
    }

    if (isNaN(fee) || fee < 0) {
      setError('Please enter a valid fee percentage');
      return;
    }

    if (fee * 100 > FEE_CONSTANTS.MAX_FEE_BPS) {
      setError(`Fee cannot exceed ${FEE_CONSTANTS.MAX_FEE_BPS / 100}%`);
      return;
    }

    if (isNaN(rebate) || rebate < 0) {
      setError('Please enter a valid rebate percentage');
      return;
    }

    if (rebate * 100 > FEE_CONSTANTS.MAX_MAKER_REBATE_BPS) {
      setError(`Rebate cannot exceed ${FEE_CONSTANTS.MAX_MAKER_REBATE_BPS / 100}%`);
      return;
    }

    setError('');
    await onSave({
      name: name.trim(),
      minVolume: Math.round(minVolume * 1_000_000_000),
      feeBps: Math.round(fee * 100),
      makerRebateBps: Math.round(rebate * 100),
    });
  };

  const handleClose = () => {
    setName('');
    setMinVolumeSui('');
    setFeePercent('');
    setRebatePercent('');
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalHeader onClose={handleClose}>
        {isEdit ? 'Edit Fee Tier' : 'Add Fee Tier'}
      </ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <Input
            label="Tier Name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Gold, Platinum"
          />

          <Input
            label="Minimum Volume (SUI)"
            type="number"
            step="1"
            min="0"
            value={minVolumeSui}
            onChange={(e) => setMinVolumeSui(e.target.value)}
            hint="30-day rolling volume required to qualify"
          />

          <Input
            label="Fee Rate (%)"
            type="number"
            step="0.01"
            min="0"
            max={FEE_CONSTANTS.MAX_FEE_BPS / 100}
            value={feePercent}
            onChange={(e) => setFeePercent(e.target.value)}
            hint={`Max: ${FEE_CONSTANTS.MAX_FEE_BPS / 100}%`}
          />

          <Input
            label="Maker Rebate (%)"
            type="number"
            step="0.01"
            min="0"
            max={FEE_CONSTANTS.MAX_MAKER_REBATE_BPS / 100}
            value={rebatePercent}
            onChange={(e) => setRebatePercent(e.target.value)}
            hint={`Max: ${FEE_CONSTANTS.MAX_MAKER_REBATE_BPS / 100}%`}
          />

          {error && (
            <p className="text-sm text-[var(--no-red)]">{error}</p>
          )}
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleSave} isLoading={isLoading}>
          {isEdit ? 'Save Changes' : 'Add Tier'}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
