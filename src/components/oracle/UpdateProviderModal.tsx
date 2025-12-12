'use client';

import { useState, useEffect } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ORACLE_CONSTANTS } from '@/lib/config';
import type { OracleProvider } from '@/types/oracle';

interface UpdateProviderModalProps {
  provider: OracleProvider | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (params: {
    name: string;
    minBond: number;
    disputeWindow: number;
    isActive: boolean;
  }) => Promise<void>;
  isLoading: boolean;
}

export function UpdateProviderModal({
  provider,
  isOpen,
  onClose,
  onSave,
  isLoading,
}: UpdateProviderModalProps) {
  const [minBondSui, setMinBondSui] = useState('0.01');
  const [disputeHours, setDisputeHours] = useState('2');
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (provider) {
      setMinBondSui((provider.minBond / 1_000_000_000).toString());
      setDisputeHours((provider.disputeWindow / 3_600_000).toString());
      setIsActive(provider.isActive);
    }
  }, [provider]);

  const handleSave = async () => {
    if (!provider) return;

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
      name: provider.name,
      minBond: bondMist,
      disputeWindow: windowMs,
      isActive,
    });
  };

  const handleClose = () => {
    setError('');
    onClose();
  };

  if (!provider) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalHeader onClose={handleClose}>Update Provider: {provider.name}</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <div className="p-3 bg-[var(--gray-50)] rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-[var(--gray-500)]">Provider Type:</span>
              <span className="font-medium capitalize">{provider.providerType.replace('_', ' ')}</span>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <span className="text-[var(--gray-500)]">Total Resolutions:</span>
              <span className="font-medium">{provider.totalResolutions}</span>
            </div>
          </div>

          <Input
            label="Minimum Bond (SUI)"
            type="number"
            step="0.001"
            min={ORACLE_CONSTANTS.MIN_BOND / 1_000_000_000}
            value={minBondSui}
            onChange={(e) => setMinBondSui(e.target.value)}
            hint={`Current: ${provider.minBondFormatted}`}
          />

          <Input
            label="Dispute Window (hours)"
            type="number"
            step="0.5"
            min="0.5"
            max={ORACLE_CONSTANTS.MAX_DISPUTE_WINDOW / 3_600_000}
            value={disputeHours}
            onChange={(e) => setDisputeHours(e.target.value)}
            hint={`Current: ${provider.disputeWindowFormatted}`}
          />

          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 rounded border-[var(--gray-300)] text-[var(--primary)] focus:ring-[var(--primary)]"
              />
              <span className="text-sm font-medium text-[var(--gray-700)]">
                Provider Active
              </span>
            </label>
            <p className="mt-1 ml-7 text-xs text-[var(--gray-500)]">
              Inactive providers cannot be used for new resolutions
            </p>
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleSave} isLoading={isLoading}>
          Update Provider
        </Button>
      </ModalFooter>
    </Modal>
  );
}
