'use client';

import { useState } from 'react';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';

interface FeeExemptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (address: string, reason: string) => Promise<void>;
  isLoading: boolean;
}

export function FeeExemptionModal({
  isOpen,
  onClose,
  onSave,
  isLoading,
}: FeeExemptionModalProps) {
  const [address, setAddress] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSave = async () => {
    const trimmedAddress = address.trim();
    const trimmedReason = reason.trim();

    if (!trimmedAddress) {
      setError('Address is required');
      return;
    }

    if (!trimmedAddress.startsWith('0x') || trimmedAddress.length !== 66) {
      setError('Invalid Sui address format');
      return;
    }

    if (!trimmedReason) {
      setError('Reason is required');
      return;
    }

    setError('');
    await onSave(trimmedAddress, trimmedReason);
  };

  const handleClose = () => {
    setAddress('');
    setReason('');
    setError('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalHeader onClose={handleClose}>Add Fee Exemption</ModalHeader>

      <ModalBody>
        <div className="space-y-4">
          <Input
            label="Wallet Address"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="0x..."
            hint="Address to exempt from trading fees"
          />

          <Textarea
            label="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., Partnership agreement, Market maker, etc."
            rows={3}
            hint="Document why this address is being exempted"
          />

          {error && (
            <p className="text-sm text-[var(--no-red)]">{error}</p>
          )}

          <div className="p-3 bg-[var(--gray-50)] rounded-lg">
            <p className="text-xs text-[var(--gray-500)]">
              Exempted addresses will not pay any trading fees. Use this for strategic partnerships, market makers, or promotional campaigns.
            </p>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
          Cancel
        </Button>
        <Button onClick={handleSave} isLoading={isLoading}>
          Add Exemption
        </Button>
      </ModalFooter>
    </Modal>
  );
}
