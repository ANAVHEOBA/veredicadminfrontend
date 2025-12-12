'use client';

import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ORACLE_CONSTANTS } from '@/lib/config';

interface RegisterProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (params: {
    name: string;
    providerType: number;
    minBond: number;
    disputeWindow: number;
  }) => Promise<void>;
  isLoading: boolean;
}

export function RegisterProviderModal({
  isOpen,
  onClose,
  onSave,
  isLoading,
}: RegisterProviderModalProps) {
  const [name, setName] = useState('');
  const [providerType, setProviderType] = useState<number>(ORACLE_CONSTANTS.PROVIDER_OPTIMISTIC);
  const [minBondSui, setMinBondSui] = useState('0.01');
  const [disputeHours, setDisputeHours] = useState('2');
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!name.trim()) {
      setError('Provider name is required');
      return;
    }

    const bondMist = Math.round(parseFloat(minBondSui) * 1_000_000_000);
    if (isNaN(bondMist) || bondMist < ORACLE_CONSTANTS.MIN_BOND) {
      setError(`Minimum bond is ${ORACLE_CONSTANTS.MIN_BOND / 1_000_000_000} SUI`);
      return;
    }

    const windowMs = Math.round(parseFloat(disputeHours) * 3_600_000);
    if (isNaN(windowMs) || windowMs > ORACLE_CONSTANTS.MAX_DISPUTE_WINDOW) {
      setError('Dispute window cannot exceed 24 hours');
      return;
    }

    setError('');
    await onSave({
      name: name.trim(),
      providerType,
      minBond: bondMist,
      disputeWindow: windowMs,
    });
  };

  const handleClose = () => {
    setName('');
    setProviderType(ORACLE_CONSTANTS.PROVIDER_OPTIMISTIC);
    setMinBondSui('0.01');
    setDisputeHours('2');
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalHeader onClose={handleClose}>Register Oracle Provider</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <Input
            label="Provider Name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., pyth, switchboard, manual"
            error={error && !name.trim() ? error : undefined}
          />

          <div>
            <label className="block text-sm font-medium text-[var(--gray-700)] mb-2">
              Provider Type
            </label>
            <select
              value={providerType}
              onChange={(e) => setProviderType(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-[var(--gray-300)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] bg-white"
            >
              <option value={ORACLE_CONSTANTS.PROVIDER_OPTIMISTIC}>Optimistic Oracle</option>
              <option value={ORACLE_CONSTANTS.PROVIDER_PRICE_FEED}>Price Feed</option>
              <option value={ORACLE_CONSTANTS.PROVIDER_API}>API Oracle</option>
            </select>
            <p className="mt-1 text-xs text-[var(--gray-500)]">
              Optimistic: Community-driven with disputes. Price Feed: Automated price resolution. API: External data source.
            </p>
          </div>

          <Input
            label="Minimum Bond (SUI)"
            type="number"
            step="0.001"
            min={ORACLE_CONSTANTS.MIN_BOND / 1_000_000_000}
            value={minBondSui}
            onChange={(e) => setMinBondSui(e.target.value)}
            hint={`Minimum: ${ORACLE_CONSTANTS.MIN_BOND / 1_000_000_000} SUI`}
          />

          <Input
            label="Dispute Window (hours)"
            type="number"
            step="0.5"
            min="0.5"
            max={ORACLE_CONSTANTS.MAX_DISPUTE_WINDOW / 3_600_000}
            value={disputeHours}
            onChange={(e) => setDisputeHours(e.target.value)}
            hint={`Maximum: ${ORACLE_CONSTANTS.MAX_DISPUTE_WINDOW / 3_600_000} hours`}
          />

          {error && name.trim() && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <div className="p-3 bg-[var(--gray-50)] rounded-lg">
            <p className="text-xs text-[var(--gray-500)]">
              Providers handle market resolution. The bond is required from proposers and can be slashed if disputed successfully.
            </p>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleSave} isLoading={isLoading}>
          Register Provider
        </Button>
      </ModalFooter>
    </Modal>
  );
}
