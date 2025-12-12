'use client';

import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FEE_CONSTANTS } from '@/lib/config';

interface EditBaseFeeModalProps {
  currentFeeBps: number;
  isOpen: boolean;
  onClose: () => void;
  onSave: (newFeeBps: number) => Promise<void>;
  isLoading: boolean;
}

export function EditBaseFeeModal({
  currentFeeBps,
  isOpen,
  onClose,
  onSave,
  isLoading,
}: EditBaseFeeModalProps) {
  const [feePercent, setFeePercent] = useState((currentFeeBps / 100).toString());
  const [error, setError] = useState('');

  const handleSave = async () => {
    const percent = parseFloat(feePercent);
    if (isNaN(percent) || percent < 0) {
      setError('Please enter a valid percentage');
      return;
    }

    const bps = Math.round(percent * 100);
    if (bps > FEE_CONSTANTS.MAX_FEE_BPS) {
      setError(`Fee cannot exceed ${FEE_CONSTANTS.MAX_FEE_BPS / 100}%`);
      return;
    }

    setError('');
    await onSave(bps);
  };

  const handleClose = () => {
    setFeePercent((currentFeeBps / 100).toString());
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="sm">
      <ModalHeader onClose={handleClose}>Edit Base Fee</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <Input
            label="Base Trading Fee (%)"
            type="number"
            step="0.01"
            min="0"
            max={FEE_CONSTANTS.MAX_FEE_BPS / 100}
            value={feePercent}
            onChange={(e) => setFeePercent(e.target.value)}
            error={error}
            hint={`Current: ${currentFeeBps / 100}% | Max: ${FEE_CONSTANTS.MAX_FEE_BPS / 100}%`}
          />

          <div className="p-3 bg-[var(--gray-50)] rounded-lg">
            <p className="text-xs text-[var(--gray-500)]">
              The base fee is charged on all trades. Volume-based tier discounts are applied on top of this rate.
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
