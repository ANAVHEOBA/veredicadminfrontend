'use client';

import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FEE_CONSTANTS } from '@/lib/config';

interface EditMakerRebateModalProps {
  currentRebateBps: number;
  isOpen: boolean;
  onClose: () => void;
  onSave: (newRebateBps: number) => Promise<void>;
  isLoading: boolean;
}

export function EditMakerRebateModal({
  currentRebateBps,
  isOpen,
  onClose,
  onSave,
  isLoading,
}: EditMakerRebateModalProps) {
  const [rebatePercent, setRebatePercent] = useState((currentRebateBps / 100).toString());
  const [error, setError] = useState('');

  const handleSave = async () => {
    const percent = parseFloat(rebatePercent);
    if (isNaN(percent) || percent < 0) {
      setError('Please enter a valid percentage');
      return;
    }

    const bps = Math.round(percent * 100);
    if (bps > FEE_CONSTANTS.MAX_MAKER_REBATE_BPS) {
      setError(`Rebate cannot exceed ${FEE_CONSTANTS.MAX_MAKER_REBATE_BPS / 100}%`);
      return;
    }

    setError('');
    await onSave(bps);
  };

  const handleClose = () => {
    setRebatePercent((currentRebateBps / 100).toString());
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="sm">
      <ModalHeader onClose={handleClose}>Edit Maker Rebate</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <Input
            label="Maker Rebate (%)"
            type="number"
            step="0.01"
            min="0"
            max={FEE_CONSTANTS.MAX_MAKER_REBATE_BPS / 100}
            value={rebatePercent}
            onChange={(e) => setRebatePercent(e.target.value)}
            error={error}
            hint={`Current: ${currentRebateBps / 100}% | Max: ${FEE_CONSTANTS.MAX_MAKER_REBATE_BPS / 100}%`}
          />

          <div className="p-3 bg-[var(--gray-50)] rounded-lg">
            <p className="text-xs text-[var(--gray-500)]">
              Maker rebate incentivizes liquidity providers by returning a portion of fees to users who place limit orders.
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
