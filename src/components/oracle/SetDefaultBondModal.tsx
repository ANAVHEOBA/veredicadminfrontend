'use client';

import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ORACLE_CONSTANTS } from '@/lib/config';

interface SetDefaultBondModalProps {
  currentBond: number;
  currentBondFormatted: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (newBond: number) => Promise<void>;
  isLoading: boolean;
}

export function SetDefaultBondModal({
  currentBond,
  currentBondFormatted,
  isOpen,
  onClose,
  onSave,
  isLoading,
}: SetDefaultBondModalProps) {
  const [bondSui, setBondSui] = useState((currentBond / 1_000_000_000).toString());
  const [error, setError] = useState('');

  const handleSave = async () => {
    const bondMist = Math.round(parseFloat(bondSui) * 1_000_000_000);

    if (isNaN(bondMist) || bondMist < ORACLE_CONSTANTS.MIN_BOND) {
      setError(`Minimum bond is ${ORACLE_CONSTANTS.MIN_BOND / 1_000_000_000} SUI`);
      return;
    }

    setError('');
    await onSave(bondMist);
  };

  const handleClose = () => {
    setBondSui((currentBond / 1_000_000_000).toString());
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="sm">
      <ModalHeader onClose={handleClose}>Set Default Bond</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <Input
            label="Default Bond Amount (SUI)"
            type="number"
            step="0.001"
            min={ORACLE_CONSTANTS.MIN_BOND / 1_000_000_000}
            value={bondSui}
            onChange={(e) => setBondSui(e.target.value)}
            error={error}
            hint={`Current: ${currentBondFormatted} | Min: ${ORACLE_CONSTANTS.MIN_BOND / 1_000_000_000} SUI`}
          />

          <div className="p-3 bg-[var(--gray-50)] rounded-lg">
            <p className="text-xs text-[var(--gray-500)]">
              The default bond is required from proposers when submitting an oracle resolution.
              It can be slashed if the proposal is successfully disputed.
            </p>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleSave} isLoading={isLoading}>
          Save Changes
        </Button>
      </ModalFooter>
    </Modal>
  );
}
