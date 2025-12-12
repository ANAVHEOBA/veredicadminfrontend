'use client';

import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface EditTreasuryModalProps {
  currentTreasury: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (newTreasury: string) => Promise<void>;
  isLoading: boolean;
}

export function EditTreasuryModal({
  currentTreasury,
  isOpen,
  onClose,
  onSave,
  isLoading,
}: EditTreasuryModalProps) {
  const [treasury, setTreasury] = useState(currentTreasury);
  const [error, setError] = useState('');

  const handleSave = async () => {
    const trimmed = treasury.trim();

    if (!trimmed) {
      setError('Treasury address is required');
      return;
    }

    if (!trimmed.startsWith('0x') || trimmed.length !== 66) {
      setError('Invalid Sui address format');
      return;
    }

    setError('');
    await onSave(trimmed);
  };

  const handleClose = () => {
    setTreasury(currentTreasury);
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalHeader onClose={handleClose}>Edit Fee Treasury</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <Input
            label="Treasury Address"
            type="text"
            value={treasury}
            onChange={(e) => setTreasury(e.target.value)}
            error={error}
            placeholder="0x..."
            hint="Protocol fees will be sent to this address"
          />

          <div className="p-3 bg-[var(--gray-50)] rounded-lg">
            <p className="text-xs text-[var(--gray-500)] mb-2">Current Treasury:</p>
            <p className="text-xs font-mono break-all text-[var(--gray-700)]">
              {currentTreasury}
            </p>
          </div>

          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs text-yellow-800">
              Warning: Changing the treasury address will redirect all future protocol fees to the new address. Double-check the address before saving.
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
